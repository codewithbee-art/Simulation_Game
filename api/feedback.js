'use strict';

/**
 * POST /api/feedback — free serverless endpoint for the in-app feedback widget.
 *
 * Runtime: Vercel Node.js function (Node 18+). CommonJS + built-in fetch, so the
 * default Resend path needs zero npm dependencies.
 *
 * Provider 1 (recommended, free tier 3,000 emails/month):
 *   RESEND_API_KEY        required to enable Resend
 *   Sender (fixed):       "Clinic Simulator <feedback@mail.drbishnuacharya.com>"
 *                         → the mail.drbishnuacharya.com domain must be verified in
 *                           Resend (Domains → Add Domain → add the DNS records).
 *   FEEDBACK_TO           optional recipient override; defaults to DEFAULT_TO.
 *
 * Provider 2 (optional fallback / alternative, free with any Gmail account):
 *   GMAIL_USER            full Gmail address
 *   GMAIL_APP_PASSWORD    16-character Google App Password (requires 2-Step Verification)
 *                         (uses Nodemailer from package.json)
 *
 * Shared:
 *   FEEDBACK_ALLOWED_ORIGIN  optional CORS origin (default: "*")
 *
 * Request JSON:
 *   { category, message, context: { caseId, specialty, language, phase, pageUrl, ... },
 *     screenshot: "data:image/jpeg;base64,..." | null }
 *
 * Responses:
 *   Success: { ok: true, provider, id }
 *   Failure: { ok: false, code, error, detail?, providerErrors? } — `error` contains
 *            the provider's own rejection message so the widget can show it.
 */

// All bug reports and translation feedback go to the developer inbox (not the doctor).
// NOTE: "YOUR_EMAIL@gmail.com" in the task brief was a placeholder; the repo owner's
// Gmail (from git config) is used below. Change this constant or set FEEDBACK_TO
// in the hosting environment to route reports to a different inbox.
const DEFAULT_TO = 'bishwashacharya.uk@gmail.com';
// Fixed Resend sender. Requires feedback@mail.drbishnuacharya.com (domain mail.drbishnuacharya.com)
// to be verified in the Resend dashboard.
const RESEND_FROM = 'Clinic Simulator <feedback@mail.drbishnuacharya.com>';
const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const CATEGORY_LABELS = {
  'Medical/Translation Typo': 'Medical / Translation typo',
  'Audio Issue': 'Audio issue',
  'UI/Bug': 'UI / Bug',
  'Suggestion': 'Suggestion'
};
const MAX_BODY_BYTES = 4_200_000; // Vercel caps request bodies at 4.5 MB
const MAX_SHOT_BYTES = 3_000_000;
const MAX_MESSAGE_CHARS = 4000;
const RATE_WINDOW_MS = 8_000;
const recentByIp = new Map();

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function escapeHtml(value) {
  return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function cleanText(value, max = 240) {
  if (value === null || value === undefined) return null;
  const text = String(value).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();
  return text ? text.slice(0, max) : null;
}

function sanitizeContext(input) {
  const src = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const numericPhase = Number(src.phase);
  const phase = src.phase !== null && src.phase !== '' && Number.isFinite(numericPhase) ? numericPhase : null;
  return {
    caseId: cleanText(src.caseId, 80),
    lastCaseId: cleanText(src.lastCaseId, 80),
    specialty: cleanText(src.specialty, 80),
    filterSpecialty: cleanText(src.filterSpecialty, 80),
    language: cleanText(src.language, 16),
    phase,
    screen: cleanText(src.screen, 40),
    doctor: cleanText(src.doctor, 120),
    pageUrl: cleanText(src.pageUrl, 500),
    viewport: cleanText(src.viewport, 40),
    userAgent: cleanText(src.userAgent, 400),
    receivedAt: new Date().toISOString()
  };
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        const err = new Error('Payload too large');
        err.statusCode = 413;
        reject(err);
        try { req.destroy(); } catch { /* ignore */ }
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function fileStamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

/**
 * Validate the widget's `data:image/jpeg;base64,...` screenshot and convert it into
 * the plain base64 string that Resend expects in `attachments[].content`.
 */
function parseScreenshot(value) {
  const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/=\s]+)$/.exec(String(value));
  if (!match) {
    return { error: 'Screenshot must be a base64 JPEG data URL (data:image/jpeg;base64,...).' };
  }
  const base64 = match[1].replace(/\s+/g, '');
  if (!base64 || base64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    return { error: 'Screenshot base64 data is malformed.' };
  }
  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length < 3 || buffer[0] !== 0xFF || buffer[1] !== 0xD8 || buffer[2] !== 0xFF) {
    return { error: 'Screenshot data is not a valid JPEG image.' };
  }
  if (buffer.length > MAX_SHOT_BYTES) {
    return {
      tooLarge: true,
      error: `Screenshot is too large (${Math.round(buffer.length / 1024)} KB; limit ${Math.round(MAX_SHOT_BYTES / 1024)} KB).`
    };
  }
  return { base64, bytes: buffer.length };
}

function buildEmail({ message, category, ctx }) {
  const rows = [
    ['Category', category],
    ['Case ID', ctx.caseId || '— (no active case)'],
    ['Last case ID', ctx.lastCaseId || '—'],
    ['Specialty', ctx.specialty || '—'],
    ['Specialty filter', ctx.filterSpecialty || '—'],
    ['Language', ctx.language || '—'],
    ['Phase', ctx.phase !== null ? String(ctx.phase) : '—'],
    ['Screen', ctx.screen || '—'],
    ['Doctor', ctx.doctor || '—'],
    ['Page URL', ctx.pageUrl || '—'],
    ['Viewport', ctx.viewport || '—'],
    ['User agent', ctx.userAgent || '—'],
    ['Received at', ctx.receivedAt]
  ];

  const text = [
    "New feedback from Dr. Bishnu's Clinic simulator",
    '',
    `Category: ${category}`,
    '',
    'Message:',
    message,
    '',
    '---- Attached context ----',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    'A compressed JPEG screenshot of the screen is attached when available.'
  ].join('\n');

  const rowsHtml = rows.map(([label, value]) => `
          <tr>
            <td style="padding:7px 12px 7px 0;vertical-align:top;white-space:nowrap;font-size:12px;font-weight:700;color:#0f766e;text-transform:uppercase;letter-spacing:.05em;">${escapeHtml(label)}</td>
            <td style="padding:7px 0;vertical-align:top;font-size:13px;color:#0f2e33;word-break:break-word;">${escapeHtml(value)}</td>
          </tr>`).join('');

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:20px;background:#f7f4ed;font-family:'Segoe UI',Arial,sans-serif;color:#0f2e33;">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #d9e8e4;border-radius:18px;overflow:hidden;">
      <div style="padding:18px 22px;background:linear-gradient(135deg,#0f766e,#082f33);color:#ffffff;">
        <div style="font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#5eead4;">Dr. Bishnu's Clinic · Simulator feedback</div>
        <div style="margin-top:4px;font-size:19px;font-weight:800;">${escapeHtml(category)}</div>
      </div>
      <div style="padding:18px 22px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#628087;margin-bottom:6px;">Message</div>
        <div style="padding:12px 14px;border-radius:12px;background:#f6fbfa;border:1px solid #e1efec;font-size:14px;line-height:1.6;white-space:pre-wrap;word-break:break-word;">${escapeHtml(message)}</div>

        <div style="margin-top:20px;font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#628087;margin-bottom:6px;">Attached context (captured automatically)</div>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;border-top:1px solid #e1efec;">${rowsHtml}
        </table>
        <p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:#628087;">A compressed JPEG screenshot of the screen is attached when available.</p>
      </div>
    </div>
  </body>
</html>`;

  return { text, html };
}

/* ------------------------------------------------------------------ */
/*  Email providers                                                    */
/* ------------------------------------------------------------------ */

function resendError(message, { status = null, name = null } = {}) {
  const err = new Error(message);
  err.provider = 'resend';
  err.providerStatus = status;
  err.providerName = name;
  return err;
}

function readResendError(data, rawText, status) {
  // Resend REST errors look like { statusCode, message, name } (or { error: {...} }).
  const errObj = data && typeof data === 'object'
    ? (data.error && typeof data.error === 'object' ? data.error : data)
    : {};
  const nested = errObj.error && typeof errObj.error === 'object' ? errObj.error : null;
  let message = errObj.message
    || (typeof errObj.error === 'string' ? errObj.error : '')
    || (nested && (nested.message || (typeof nested.error === 'string' ? nested.error : '')))
    || '';
  if (!message && rawText) message = rawText.replace(/\s+/g, ' ').trim().slice(0, 300);
  if (!message) message = `Request failed with HTTP ${status}`;
  return { message: String(message), name: errObj.name ? String(errObj.name) : (nested && nested.name ? String(nested.name) : null) };
}

async function sendViaResend({ to, subject, text, html, attachment }) {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) throw resendError('RESEND_API_KEY is not set on the server.');

  // Resend REST payload: `from` is the fixed verified sender, `to` is a string array,
  // and attachments carry base64 content (data-URL prefix already stripped).
  const payload = {
    from: RESEND_FROM,
    to: [to],
    subject,
    text,
    html
  };
  if (attachment) {
    payload.attachments = [{
      filename: attachment.filename,
      content: attachment.base64,
      content_type: 'image/jpeg'
    }];
  }

  const options = {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json; charset=utf-8'
    },
    body: JSON.stringify(payload)
  };
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    options.signal = AbortSignal.timeout(20000);
  }

  let response;
  try {
    response = await fetch(RESEND_ENDPOINT, options);
  } catch (err) {
    const timedOut = err && (err.name === 'TimeoutError' || err.name === 'AbortError');
    throw resendError(
      timedOut ? 'Request to Resend timed out after 20 seconds.' : `Could not reach Resend: ${(err && err.message) || err}`
    );
  }

  const rawText = await response.text().catch(() => '');
  let data = null;
  try { data = rawText ? JSON.parse(rawText) : null; } catch { data = null; }

  if (!response.ok) {
    const info = readResendError(data, rawText, response.status);
    throw resendError(info.message, { status: response.status, name: info.name });
  }
  return (data && (data.id || data.data?.id)) || null;
}

async function sendViaGmail({ to, subject, text, html, attachment }) {
  let nodemailer;
  try {
    const mod = await import('nodemailer');
    nodemailer = mod.default || mod;
  } catch {
    throw new Error('Nodemailer is not installed. Run `npm install` (package.json lists it).');
  }

  const user = process.env.GMAIL_USER;
  // Gmail only lets the authenticated account (or a verified alias) be the sender.
  const from = `Clinic Simulator <${user}>`;
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass: process.env.GMAIL_APP_PASSWORD }
  });

  const info = await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
    attachments: attachment
      ? [{ filename: attachment.filename, content: attachment.base64, encoding: 'base64' }]
      : []
  });
  return info.messageId || null;
}

/* ------------------------------------------------------------------ */
/*  Handler                                                            */
/* ------------------------------------------------------------------ */

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.FEEDBACK_ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed. Use POST.' });
    return;
  }

  /* ---- Parse body (Vercel pre-parses JSON; raw Node streams are also supported) ---- */
  let body;
  try {
    if (Buffer.isBuffer(req.body)) {
      body = JSON.parse(req.body.toString('utf8') || '{}');
    } else if (typeof req.body === 'string') {
      body = JSON.parse(req.body || '{}');
    } else if (req.body && typeof req.body === 'object') {
      body = req.body;
    } else {
      const raw = await readRawBody(req);
      body = raw ? JSON.parse(raw) : {};
    }
  } catch (err) {
    if (err && err.statusCode === 413) {
      sendJson(res, 413, { ok: false, code: 'PAYLOAD_TOO_LARGE', error: 'Payload too large.' });
      return;
    }
    sendJson(res, 400, { ok: false, code: 'BAD_REQUEST', error: 'Invalid JSON body.' });
    return;
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    sendJson(res, 400, { ok: false, code: 'BAD_REQUEST', error: 'Invalid request body.' });
    return;
  }

  /* ---- Validate ---- */
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (message.length < 2) {
    sendJson(res, 400, { ok: false, code: 'BAD_REQUEST', error: 'Message is required.' });
    return;
  }
  if (message.length > MAX_MESSAGE_CHARS) {
    sendJson(res, 400, { ok: false, code: 'BAD_REQUEST', error: `Message must be ${MAX_MESSAGE_CHARS} characters or fewer.` });
    return;
  }

  const rawCategory = typeof body.category === 'string' ? body.category.trim() : '';
  const category = CATEGORY_LABELS[rawCategory] ? rawCategory : '';

  let screenshotBase64 = null;
  if (body.screenshot !== null && body.screenshot !== undefined && body.screenshot !== '') {
    const parsed = parseScreenshot(body.screenshot);
    if (parsed.error) {
      sendJson(res, parsed.tooLarge ? 413 : 400, {
        ok: false,
        code: parsed.tooLarge ? 'PAYLOAD_TOO_LARGE' : 'BAD_SCREENSHOT',
        error: parsed.error
      });
      return;
    }
    screenshotBase64 = parsed.base64;
  }

  const ctx = sanitizeContext(body.context);
  const categoryLabel = category ? CATEGORY_LABELS[category] : 'Uncategorised';
  const subject = `[Clinic Simulator Feedback] ${categoryLabel}${ctx.caseId ? ` · ${ctx.caseId}` : ''}`
    .replace(/[\r\n]+/g, ' ')
    .slice(0, 180);
  const { text, html } = buildEmail({ message, category: categoryLabel, ctx });
  const attachment = screenshotBase64
    ? { filename: `clinic-screenshot-${fileStamp()}.jpg`, base64: screenshotBase64 }
    : null;

  /* ---- Provider configuration ---- */
  // Recipient: FEEDBACK_TO override, otherwise the developer inbox (DEFAULT_TO).
  const to = (process.env.FEEDBACK_TO || DEFAULT_TO).trim();
  const hasResend = Boolean((process.env.RESEND_API_KEY || '').trim());
  const hasGmail = Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

  if (!hasResend && !hasGmail) {
    console.error('[feedback] No email provider configured. Set RESEND_API_KEY (recommended) or GMAIL_USER + GMAIL_APP_PASSWORD.');
    sendJson(res, 503, {
      ok: false,
      code: 'NOT_CONFIGURED',
      error: 'Feedback service is not configured: RESEND_API_KEY is missing on the server.',
      detail: 'Add RESEND_API_KEY to the hosting environment variables and redeploy.'
    });
    return;
  }

  /* ---- Best-effort per-IP rate limit (warm instance only) ---- */
  const ip = String(
    (req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip']))
    || (req.socket && req.socket.remoteAddress)
    || 'unknown'
  ).split(',')[0].trim();
  const now = Date.now();
  if (recentByIp.size > 500) {
    for (const [key, time] of recentByIp) {
      if (now - time > RATE_WINDOW_MS) recentByIp.delete(key);
    }
  }
  if (now - (recentByIp.get(ip) || 0) < RATE_WINDOW_MS) {
    sendJson(res, 429, {
      ok: false,
      code: 'RATE_LIMITED',
      error: 'Please wait a few seconds before sending another report.'
    });
    return;
  }
  recentByIp.set(ip, now);

  /* ---- Send (Resend first, optional Gmail SMTP fallback) ---- */
  const failures = [];
  const addFailure = (provider, err) => {
    failures.push({
      provider,
      status: err && err.providerStatus !== undefined ? err.providerStatus : null,
      name: err && err.providerName ? err.providerName : null,
      message: (err && err.message) || String(err)
    });
  };

  if (hasResend) {
    try {
      const id = await sendViaResend({ to, subject, text, html, attachment });
      sendJson(res, 200, { ok: true, provider: 'resend', id });
      return;
    } catch (err) {
      addFailure('resend', err);
      console.error('[feedback] Resend failed:', err.message);
    }
  }

  if (hasGmail) {
    try {
      const id = await sendViaGmail({ to, subject, text, html, attachment });
      sendJson(res, 200, { ok: true, provider: 'gmail', id });
      return;
    } catch (err) {
      addFailure('gmail', err);
      console.error('[feedback] Gmail SMTP failed:', err.message);
    }
  }

  const resendFailure = failures.find((f) => f.provider === 'resend');
  const firstFailure = failures[0];
  let code = 'SEND_FAILED';
  let error = 'Could not deliver the report.';
  if (resendFailure && !hasGmail) {
    code = 'RESEND_REJECTED';
    const statusPart = resendFailure.status ? ` (HTTP ${resendFailure.status})` : '';
    error = `Resend rejected the email${statusPart}: ${resendFailure.message}`;
  } else if (resendFailure) {
    code = 'RESEND_REJECTED';
    const statusPart = resendFailure.status ? ` (HTTP ${resendFailure.status})` : '';
    error = `All email providers failed. Resend${statusPart}: ${resendFailure.message}`;
  } else if (firstFailure) {
    error = `Email delivery failed: ${firstFailure.message}`;
  }

  sendJson(res, 502, {
    ok: false,
    code,
    error,
    providerErrors: failures
  });
};
