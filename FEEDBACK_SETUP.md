# Floating "Report Issue / Feedback" Widget — Setup ($0/month)

The simulator now has a floating **Report Issue** button in the bottom-right corner.
Clicking it captures a compressed JPEG of the current screen (in the browser), opens a
small modal (screenshot preview, optional category, message box), silently attaches the
active case context (`caseId`, `specialty`, `language`, `phase`, screen, page URL) and
POSTs everything to the free serverless endpoint in `api/feedback.js`, which emails it from
**Clinic Simulator <feedback@mail.drbishnuacharya.com>** (via Resend) to the developer inbox
**bishwashacharya.uk@gmail.com** (override with `FEEDBACK_TO` — see below).

## Files added / changed

| File | Purpose |
| --- | --- |
| `js/feedback.js` | Self-contained widget (UI, bilingual EN/NE, html2canvas capture, JPEG compression, submit + mailto fallback). |
| `js/vendor/html2canvas.min.js` | Vendored html2canvas 1.4.1 (loaded on first click; jsDelivr/cdnjs remain as fallbacks). |
| `api/feedback.js` | Free serverless endpoint (Vercel Node function, zero dependencies on the Resend path; returns provider rejection details). |
| `package.json` | Declares `nodemailer` for the optional Gmail SMTP path and the `build` verification script (the frontend needs no bundler). |
| `scripts/verify_build.mjs` | `npm run build`: syntax-checks all scripts, validates JSON/SEO assets and smoke-tests the feedback handler. |
| `js/app.js` | Adds a read-only `window.__clinicState()` snapshot (active case, language, phase, screen). |
| `css/styles.css` | Widget styles (`.feedback-*`). |
| `index.html` | Loads `js/feedback.js`. |

No case data, scoring, audio logic or Phase gating was modified.

## Deploy the endpoint (pick ONE free provider)

The static site is unchanged — upload/commit it as usual. The endpoint only needs a Node
serverless host. **Vercel Hobby** is the simplest ($0, no credit card, 100 GB bandwidth):

1. Push/import this folder into Vercel (Framework preset: **Other**). The root `vercel.json`
   sets `"outputDirectory": "."` so the static files (`index.html`, `js/`, `css/`, `assets/`,
   `data/`) in the project root are served as-is (without it Vercel fails with
   `STATIC_BUILD_NO_OUT_DIR` looking for `public/`), and `api/feedback.js` becomes
   `POST /api/feedback` automatically as a Serverless Function. `npm run build` runs the
   local verification script.
2. Choose an email provider below and add the environment variables in
   **Vercel → Project → Settings → Environment Variables**, then redeploy.

### Option A (recommended): Resend free tier

Free tier: **3,000 emails/month, 100/day**.

1. Create a free account at <https://resend.com> using the inbox that should receive reports
   (default `bishwashacharya.uk@gmail.com`; change `DEFAULT_TO` in `api/feedback.js` and
   `MAIL_TO` in `js/feedback.js`, or just set `FEEDBACK_TO`, to use another address).
2. **Domains → Add Domain** → add `mail.drbishnuacharya.com` (the sending subdomain) and
   create the DNS records Resend shows (SPF/DKIM; DMARC recommended). Wait for the domain
   status to become **Verified**.
   The sender is fixed to `Clinic Simulator <feedback@mail.drbishnuacharya.com>`, so Resend
   will reject sends with HTTP 403/422 ("domain is not verified") until this step is done.
   The widget now displays that exact rejection message in the error box.
3. **API Keys → Create API Key** and copy it.
4. Add to Vercel:

   | Variable | Value |
   | --- | --- |
   | `RESEND_API_KEY` | `re_xxxxxxxx...` |
   | `FEEDBACK_TO` *(optional)* | defaults to `bishwashacharya.uk@gmail.com` |

### Option B: Gmail SMTP via Nodemailer

Free with any Gmail account (roughly 500 recipients/day).

| Variable | Value |
| --- | --- |
| `GMAIL_USER` | Gmail account that sends the mail (sender becomes `Clinic Simulator <GMAIL_USER>`) |
| `GMAIL_APP_PASSWORD` | 16-character Google **App Password** (Google Account → Security → 2-Step Verification → App passwords). Not the normal password. |

`package.json` already lists `nodemailer`; Vercel runs `npm install` automatically. If both
providers are configured, Resend is tried first and Gmail SMTP is the automatic fallback.

### If the simulator stays on Dr. Bishnu's existing website

If `index.html` is served from e.g. `https://drbishnuacharya.np/clinic-game/` (a static host
without Node), deploy the same folder to Vercel for the API and point the widget at it in
`index.html` **before** the `feedback.js` script tag:

```html
<script>
  window.CLINIC_FEEDBACK_ENDPOINT = "https://<your-project>.vercel.app/api/feedback";
</script>
<script type="module" src="js/feedback.js"></script>
```

CORS is open by default (`FEEDBACK_ALLOWED_ORIGIN=*`); set that variable to your site origin
to restrict it.

## Local testing

```bash
npm run build        # syntax-check JS, validate JSON/SEO assets, smoke-test the API handler
npm install          # only needed for the Gmail SMTP fallback
vercel dev           # serves index.html + /api/feedback locally ($0)
# or
python scripts/sync_cases.py --no-translate   # unchanged dataset/validation workflow
```

With plain `python -m http.server 8000` there is no `/api/feedback` route; the widget still
opens, captures the screenshot and previews it, and on send shows an error with an
**"Open email draft instead"** pre-filled `mailto:` fallback so nothing is lost.

## How it works

- **Capture:** on click, `html2canvas` renders the currently visible `.screen` element
  (modal/FAB/toast excluded). The canvas is downscaled to at most **1280×1800 px** and
  exported as JPEG at quality 0.62 → 0.32 until the payload is under 3 MB
  (typical: 60–100 KB, ~0.5–1 s).
- **Modal:** thumbnail preview + Retake, optional category
  (`Medical/Translation Typo`, `Audio Issue`, `UI/Bug`, `Suggestion`), message box (required),
  and read-only chips showing the context that will be attached. The UI follows the
  simulator's current language (English / नेपाली).
- **Auto-attached context:** `caseId`, `specialty`, `language`, `phase` (from the active
  case), `screen`, `pageUrl`, plus optional `doctor`, `viewport`, `userAgent`, `receivedAt`.
- **Endpoint safeguards:** POST only, JPEG data-URL only, 3 MB screenshot cap, 4,000-char
  message cap, category allowlist, HTML-escaped email body, best-effort per-IP 8-second
  rate limit, no secrets in the browser.

## Environment variables summary

| Variable | Required | Notes |
| --- | --- | --- |
| `RESEND_API_KEY` | Option A | Enables Resend |
| `GMAIL_USER` + `GMAIL_APP_PASSWORD` | Option B | Enables Gmail SMTP via Nodemailer |
| `FEEDBACK_TO` | No | Default `bishwashacharya.uk@gmail.com` |
| `FEEDBACK_ALLOWED_ORIGIN` | No | CORS origin, default `*` |

Resend sender is fixed to `Clinic Simulator <feedback@mail.drbishnuacharya.com>` (requires
`mail.drbishnuacharya.com` to be verified in Resend). Gmail SMTP sender is
`Clinic Simulator <GMAIL_USER>`.

When sending fails, the widget shows a short technical detail line under the friendly error
(HTTP status, error code and the provider's message, e.g. Resend's "domain is not verified"
or "API key is invalid"), alongside the `mailto:` fallback link.
