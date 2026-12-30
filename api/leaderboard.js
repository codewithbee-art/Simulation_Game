'use strict';

/**
 * /api/leaderboard — zero-dependency global leaderboard for Dr. Bishnu's Clinic.
 * Vercel Node.js function (Node 18+) using built-in fetch against Upstash Redis
 * REST via STORAGE_KV_REST_API_URL/TOKEN, KV_REST_API_URL/TOKEN or
 * UPSTASH_REDIS_REST_URL/TOKEN. Without env vars an in-memory store keeps the
 * endpoint usable locally and responses set persistent:false so the browser
 * falls back to localStorage.
 *
 * GET  ?playerId=<uuid> -> Top 25 + requesting player's global rank/entry
 * GET  ?code=DR-XXXX    -> saved profile for cross-device restore
 * POST                  -> validate, rate-limit, cap deltas, save + return Top 25
 */

const KV_URL = String(
  process.env.STORAGE_KV_REST_API_URL || process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || ''
).trim().replace(/\/+$/, '');
const KV_TOKEN = String(
  process.env.STORAGE_KV_REST_API_TOKEN || process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || ''
).trim();
const HAS_KV = Boolean(KV_URL && KV_TOKEN);

const KEY_PREFIX = 'drbishnu:clinic:v1:';
const LEADERBOARD_KEY = `${KEY_PREFIX}leaderboard`;
const playerKey = (id) => `${KEY_PREFIX}player:${id}`;
const codeKey = (code) => `${KEY_PREFIX}code:${code}`;

const TOP_LIMIT = 25;
const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_POSTS = 30;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CODE_RE = /^DR-[A-Z0-9]{4}$/;
const MAX_DELTAS = { totalCured: 25, totalCases: 50, correctDiagnoses: 50, shiftsCompleted: 5 };
const MAX_TOTAL = { totalCured: 1000000, totalCases: 2000000, correctDiagnoses: 2000000, shiftsCompleted: 100000 };

/* In-memory fallback (warm instance only) */
const memory = { values: new Map(), scores: new Map() };

function memoryPipeline(commands) {
  return commands.map((cmd) => {
    const op = String(cmd[0] || '').toUpperCase();
    const key = String(cmd[1] || '');
    if (op === 'GET') return memory.values.has(key) ? memory.values.get(key) : null;
    if (op === 'SET') { memory.values.set(key, String(cmd[2])); return 'OK'; }
    if (op === 'MGET') return cmd.slice(1).map((k) => (memory.values.has(k) ? memory.values.get(k) : null));
    if (op === 'ZADD') {
      const map = memory.scores.get(key) || new Map();
      map.set(String(cmd[3]), Number(cmd[2]) || 0);
      memory.scores.set(key, map);
      return 1;
    }
    if (op === 'ZREVRANGE') {
      const map = memory.scores.get(key) || new Map();
      const sorted = [...map.entries()].sort((a, b) => (b[1] - a[1]) || b[0].localeCompare(a[0]));
      const start = Number(cmd[2]) || 0;
      const stop = Number(cmd[3]);
      return sorted.slice(start, stop === -1 ? undefined : stop + 1).map(([m]) => m);
    }
    if (op === 'ZREVRANK') {
      const map = memory.scores.get(key) || new Map();
      const sorted = [...map.entries()].sort((a, b) => (b[1] - a[1]) || b[0].localeCompare(a[0]));
      const idx = sorted.findIndex(([m]) => m === String(cmd[2]));
      return idx === -1 ? null : idx;
    }
    if (op === 'ZSCORE') {
      const map = memory.scores.get(key) || new Map();
      return map.has(String(cmd[2])) ? String(map.get(String(cmd[2]))) : null;
    }
    if (op === 'ZCARD') {
      const map = memory.scores.get(key) || new Map();
      return map.size;
    }
    return null;
  });
}

async function kvCommand(command, args = []) {
  // Upstash Redis REST single-command format: POST [command, ...stringArgs] to the base URL.
  const body = [String(command), ...args.map((arg) => String(arg))];
  const options = {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  };
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    options.signal = AbortSignal.timeout(12000);
  }
  const response = await fetch(KV_URL, options);
  const responseText = await response.text();
  let data = null;
  try { data = responseText ? JSON.parse(responseText) : null; } catch { data = null; }
  if (!response.ok || (data && data.error)) {
    const detail = `[leaderboard] Redis request failed (${body[0]}): HTTP ${response.status} ${responseText}`;
    console.error(detail);
    throw new Error(detail);
  }
  if (!data || typeof data !== 'object') {
    throw new Error(`Unexpected KV response (HTTP ${response.status}): ${responseText}`);
  }
  return Object.prototype.hasOwnProperty.call(data, 'result') ? data.result : null;
}

async function kvPipeline(commands) {
  if (!HAS_KV) return memoryPipeline(commands);
  const results = [];
  for (const entry of commands) {
    if (!Array.isArray(entry) || !entry.length) { results.push(null); continue; }
    const [command, ...args] = entry;
    results.push(await kvCommand(command, args));
  }
  return results;
}

/* Helpers */
function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function parseJson(value) {
  if (!value) return null;
  try { return JSON.parse(String(value)); } catch { return null; }
}

function cleanText(value, max = 40) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function clampInt(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function scoreFor(profile) {
  const cured = clampInt(profile.totalCured, 0, MAX_TOTAL.totalCured);
  const rep = clampInt(profile.bestReputation, 0, 100);
  return cured * 1000 + rep;
}

function sanitizeProfile(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const playerId = String(raw.playerId || '').trim().toLowerCase();
  const recoveryCode = String(raw.recoveryCode || '').trim().toUpperCase();
  if (!UUID_RE.test(playerId) || !CODE_RE.test(recoveryCode)) return null;
  const totalCured = clampInt(raw.totalCured, 0, MAX_TOTAL.totalCured);
  const totalCases = Math.max(totalCured, clampInt(raw.totalCases, 0, MAX_TOTAL.totalCases));
  const correctDiagnoses = Math.min(clampInt(raw.correctDiagnoses, 0, MAX_TOTAL.correctDiagnoses), totalCases);
  const bestReputation = clampInt(raw.bestReputation, 0, 100);
  const lastReputation = clampInt(raw.lastReputation, 0, 100);
  return {
    playerId,
    doctorName: cleanText(raw.doctorName, 40) || 'Doctor',
    recoveryCode,
    totalCured,
    totalCases,
    correctDiagnoses,
    shiftsCompleted: clampInt(raw.shiftsCompleted, 0, MAX_TOTAL.shiftsCompleted),
    bestReputation: Math.max(bestReputation, lastReputation),
    lastReputation,
    createdAt: Number(raw.createdAt) || Date.now(),
    updatedAt: Number(raw.updatedAt) || Date.now()
  };
}

function publicEntry(profile, rank) {
  return {
    playerId: profile.playerId,
    doctorName: cleanText(profile.doctorName, 40) || 'Doctor',
    totalCured: clampInt(profile.totalCured, 0, MAX_TOTAL.totalCured),
    totalCases: clampInt(profile.totalCases, 0, MAX_TOTAL.totalCases),
    correctDiagnoses: clampInt(profile.correctDiagnoses, 0, MAX_TOTAL.correctDiagnoses),
    shiftsCompleted: clampInt(profile.shiftsCompleted, 0, MAX_TOTAL.shiftsCompleted),
    bestReputation: clampInt(profile.bestReputation, 0, 100),
    lastReputation: clampInt(profile.lastReputation, 0, 100),
    rank: rank === null || rank === undefined ? null : rank
  };
}

async function getProfile(playerId) {
  const res = await kvPipeline([['GET', playerKey(playerId)]]);
  return sanitizeProfile(parseJson(res[0]));
}

async function getCodeOwner(code) {
  const res = await kvPipeline([['GET', codeKey(code)]]);
  return res[0] ? String(res[0]) : null;
}

async function buildLeaderboard(playerId) {
  const commands = [['ZREVRANGE', LEADERBOARD_KEY, 0, TOP_LIMIT - 1]];
  if (playerId) commands.push(['ZREVRANK', LEADERBOARD_KEY, playerId]);
  const result = await kvPipeline(commands);
  const ids = Array.isArray(result[0]) ? result[0].map(String) : [];
  let rank0 = playerId && result[1] !== null && result[1] !== undefined ? Number(result[1]) : null;

  const byId = new Map();
  if (ids.length) {
    const rows = await kvPipeline([['MGET', ...ids.map(playerKey)]]);
    const values = Array.isArray(rows[0]) ? rows[0] : [];
    ids.forEach((id, i) => {
      const p = sanitizeProfile(parseJson(values[i]));
      if (p) byId.set(id, p);
    });
  }

  let entry = null;
  let rank = null;
  if (playerId) {
    let profile = byId.get(playerId) || await getProfile(playerId);
    if (profile) {
      if (rank0 === null) {
        await kvPipeline([['ZADD', LEADERBOARD_KEY, String(scoreFor(profile)), playerId]]);
        const again = await kvPipeline([['ZREVRANK', LEADERBOARD_KEY, playerId]]);
        rank0 = again[0] !== null && again[0] !== undefined ? Number(again[0]) : null;
      }
      rank = rank0 === null ? null : rank0 + 1;
      entry = publicEntry(profile, rank);
    }
  }

  const top = [];
  ids.forEach((id) => {
    const p = byId.get(id);
    if (p) top.push(publicEntry(p, top.length + 1));
  });

  const totalCmd = await kvPipeline([['ZCARD', LEADERBOARD_KEY]]);
  const total = Number(totalCmd[0]) || top.length;

  return { ok: true, top, rank, entry, total };
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    if (Buffer.isBuffer(req.body)) { resolve(JSON.parse(req.body.toString('utf8') || '{}')); return; }
    if (typeof req.body === 'string') { resolve(JSON.parse(req.body || '{}')); return; }
    if (req.body && typeof req.body === 'object') { resolve(req.body); return; }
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
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(new Error('Invalid JSON body')); }
    });
    req.on('error', reject);
  });
}

const rateBuckets = new Map();
function allowPost(ip) {
  const now = Date.now();
  if (rateBuckets.size > 1000) {
    for (const [key, bucket] of rateBuckets) {
      if (now - bucket.start > RATE_WINDOW_MS) rateBuckets.delete(key);
    }
  }
  const bucket = rateBuckets.get(ip);
  if (!bucket || now - bucket.start > RATE_WINDOW_MS) {
    rateBuckets.set(ip, { start: now, count: 1 });
    return true;
  }
  if (bucket.count >= RATE_MAX_POSTS) return false;
  bucket.count += 1;
  return true;
}

function queryValue(req, name) {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const value = url.searchParams.get(name);
    if (value !== null) return value;
  } catch { /* ignore */ }
  if (req.query && typeof req.query === 'object') {
    const value = req.query[name];
    return Array.isArray(value) ? value[0] : value;
  }
  return null;
}

/* Handler */
module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.LEADERBOARD_ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');

  if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return; }
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    sendJson(res, 405, { ok: false, code: 'METHOD_NOT_ALLOWED', error: 'Method not allowed. Use GET or POST.' });
    return;
  }

  const meta = { persistent: HAS_KV, storage: HAS_KV ? 'kv' : 'memory' };

  try {
    if (req.method === 'GET') {
      const codeParam = queryValue(req, 'code');
      if (codeParam !== null && String(codeParam).trim() !== '') {
        const code = cleanText(codeParam, 16).toUpperCase();
        if (!CODE_RE.test(code)) {
          sendJson(res, 400, { ...meta, ok: false, code: 'INVALID_CODE', error: 'Recovery code must look like DR-XXXX.' });
          return;
        }
        const owner = await getCodeOwner(code);
        if (!owner) {
          sendJson(res, 404, { ...meta, ok: false, code: 'NOT_FOUND', error: 'No saved profile found for that recovery code.' });
          return;
        }
        const profile = await getProfile(owner);
        if (!profile) {
          sendJson(res, 404, { ...meta, ok: false, code: 'NOT_FOUND', error: 'No saved profile found for that recovery code.' });
          return;
        }
        sendJson(res, 200, { ...meta, ok: true, profile });
        return;
      }

      const rawPlayerId = queryValue(req, 'playerId');
      let playerId = null;
      if (rawPlayerId !== null && String(rawPlayerId).trim() !== '') {
        playerId = String(rawPlayerId).trim().toLowerCase();
        if (!UUID_RE.test(playerId)) {
          sendJson(res, 400, { ...meta, ok: false, code: 'INVALID_PLAYER_ID', error: 'playerId must be a UUID.' });
          return;
        }
      }
      const leaderboard = await buildLeaderboard(playerId);
      sendJson(res, 200, { ...meta, ...leaderboard });
      return;
    }

    /* POST */
    const ip = String(
      (req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip']))
      || (req.socket && req.socket.remoteAddress)
      || 'unknown'
    ).split(',')[0].trim();
    if (!allowPost(ip)) {
      sendJson(res, 429, { ...meta, ok: false, code: 'RATE_LIMITED', error: 'Too many submissions. Please wait a moment and try again.' });
      return;
    }

    let body;
    try { body = await parseBody(req); }
    catch (err) {
      if (err && err.statusCode === 413) {
        sendJson(res, 413, { ...meta, ok: false, code: 'PAYLOAD_TOO_LARGE', error: 'Payload too large.' });
        return;
      }
      sendJson(res, 400, { ...meta, ok: false, code: 'BAD_REQUEST', error: 'Invalid JSON body.' });
      return;
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      sendJson(res, 400, { ...meta, ok: false, code: 'BAD_REQUEST', error: 'Invalid request body.' });
      return;
    }

    const playerId = String(body.playerId || '').trim().toLowerCase();
    if (!UUID_RE.test(playerId)) {
      sendJson(res, 400, { ...meta, ok: false, code: 'INVALID_PLAYER_ID', error: 'playerId must be a UUID.' });
      return;
    }
    const recoveryCode = cleanText(body.recoveryCode, 16).toUpperCase();
    if (!CODE_RE.test(recoveryCode)) {
      sendJson(res, 400, { ...meta, ok: false, code: 'INVALID_CODE', error: 'Recovery code must look like DR-XXXX.' });
      return;
    }
    const doctorName = cleanText(body.doctorName, 40);
    if (!doctorName) {
      sendJson(res, 400, { ...meta, ok: false, code: 'INVALID_NAME', error: 'Doctor name is required.' });
      return;
    }

    const incoming = sanitizeProfile({
      playerId,
      doctorName,
      recoveryCode,
      totalCured: body.totalCured,
      totalCases: body.totalCases,
      correctDiagnoses: body.correctDiagnoses,
      shiftsCompleted: body.shiftsCompleted,
      bestReputation: body.bestReputation,
      lastReputation: body.lastReputation
    });
    if (!incoming) {
      sendJson(res, 400, { ...meta, ok: false, code: 'BAD_REQUEST', error: 'Invalid profile payload.' });
      return;
    }

    const existing = await getProfile(playerId);
    if (existing) {
      if (existing.recoveryCode !== recoveryCode) {
        sendJson(res, 403, { ...meta, ok: false, code: 'INVALID_CODE', error: 'Recovery code does not match this player profile.' });
        return;
      }
      // Cap how far a single submission may advance each stat. Excess progress from a
      // long offline session is clamped (not rejected) and catches up on later syncs.
      incoming.totalCured = Math.max(existing.totalCured, Math.min(incoming.totalCured, existing.totalCured + MAX_DELTAS.totalCured));
      incoming.totalCases = Math.max(existing.totalCases, Math.min(incoming.totalCases, existing.totalCases + MAX_DELTAS.totalCases), incoming.totalCured);
      incoming.correctDiagnoses = Math.max(existing.correctDiagnoses, Math.min(incoming.correctDiagnoses, existing.correctDiagnoses + MAX_DELTAS.correctDiagnoses));
      incoming.correctDiagnoses = Math.min(incoming.correctDiagnoses, incoming.totalCases);
      incoming.shiftsCompleted = Math.max(existing.shiftsCompleted, Math.min(incoming.shiftsCompleted, existing.shiftsCompleted + MAX_DELTAS.shiftsCompleted));
      incoming.bestReputation = Math.max(existing.bestReputation, incoming.bestReputation);
      incoming.createdAt = existing.createdAt;
      incoming.updatedAt = Date.now();
    } else {
      // First submission for a player: cap initial values to the same anti-abuse bounds.
      incoming.totalCured = Math.min(incoming.totalCured, MAX_DELTAS.totalCured);
      incoming.totalCases = Math.max(incoming.totalCured, Math.min(incoming.totalCases, MAX_DELTAS.totalCases));
      incoming.correctDiagnoses = Math.min(incoming.correctDiagnoses, incoming.totalCases, MAX_DELTAS.correctDiagnoses);
      incoming.shiftsCompleted = Math.min(incoming.shiftsCompleted, MAX_DELTAS.shiftsCompleted);
      const owner = await getCodeOwner(recoveryCode);
      if (owner && owner !== playerId) {
        sendJson(res, 409, { ...meta, ok: false, code: 'CODE_TAKEN', error: 'That recovery code is already in use.' });
        return;
      }
      incoming.createdAt = Date.now();
      incoming.updatedAt = incoming.createdAt;
    }

    await kvPipeline([
      ['SET', playerKey(playerId), JSON.stringify(incoming)],
      ['SET', codeKey(recoveryCode), playerId],
      ['ZADD', LEADERBOARD_KEY, String(scoreFor(incoming)), playerId]
    ]);

    const leaderboard = await buildLeaderboard(playerId);
    sendJson(res, 200, { ...meta, ...leaderboard, profile: incoming });
  } catch (err) {
    console.error('[leaderboard] error:', err && err.message ? err.message : err);
    sendJson(res, 502, { ...meta, ok: false, code: 'STORAGE_ERROR', error: 'Leaderboard storage is temporarily unavailable.' });
  }
};
