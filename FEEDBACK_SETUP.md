# Floating "Report Issue / Feedback" Widget — Setup ($0/month)

The simulator now has a floating **Report Issue** button in the bottom-right corner.
Clicking it captures a compressed JPEG of the current screen (in the browser), opens a
small modal (screenshot preview, optional category, message box), silently attaches the
active case context (`caseId`, `specialty`, `language`, `phase`, screen, page URL) and
POSTs everything to the free serverless endpoint in `api/feedback.js`, which emails it to
**dr.bishnuacharya.np@gmail.com**.

## Files added / changed

| File | Purpose |
| --- | --- |
| `js/feedback.js` | Self-contained widget (UI, bilingual EN/NE, html2canvas capture, JPEG compression, submit + mailto fallback). |
| `js/vendor/html2canvas.min.js` | Vendored html2canvas 1.4.1 (loaded on first click; jsDelivr/cdnjs remain as fallbacks). |
| `api/feedback.js` | Free serverless endpoint (Vercel Node function, zero dependencies on the Resend path). |
| `package.json` | Declares `nodemailer` for the optional Gmail SMTP path (the frontend needs no build). |
| `js/app.js` | Adds a read-only `window.__clinicState()` snapshot (active case, language, phase, screen). |
| `css/styles.css` | Widget styles (`.feedback-*`). |
| `index.html` | Loads `js/feedback.js`. |

No case data, scoring, audio logic or Phase gating was modified.

## Deploy the endpoint (pick ONE free provider)

The static site is unchanged — upload/commit it as usual. The endpoint only needs a Node
serverless host. **Vercel Hobby** is the simplest ($0, no credit card, 100 GB bandwidth):

1. Push/import this folder into Vercel (Framework preset: **Other**, no build command, output = root).
   Static files (`index.html`, `js/`, `css/`, `assets/`, `data/`) are served as-is and
   `api/feedback.js` becomes `POST /api/feedback` automatically.
2. Choose an email provider below and add the environment variables in
   **Vercel → Project → Settings → Environment Variables**, then redeploy.

### Option A (recommended): Resend free tier

Free tier: **3,000 emails/month, 100/day**.

1. Create a free account at <https://resend.com> using **dr.bishnuacharya.np@gmail.com**
   (important: with the default sender `onboarding@resend.dev`, Resend only delivers to the
   Resend account owner's address — which is the default recipient here).
2. **API Keys → Create API Key** and copy it.
3. Add to Vercel:

   | Variable | Value |
   | --- | --- |
   | `RESEND_API_KEY` | `re_xxxxxxxx...` |
   | `FEEDBACK_FROM` *(optional)* | e.g. `Dr. Bishnu Clinic <feedback@your-verified-domain.com>` |
   | `FEEDBACK_TO` *(optional)* | defaults to `dr.bishnuacharya.np@gmail.com` |

4. Optional: verify a domain in Resend (Domains → Add Domain) if you want to send from your
   own address instead of `onboarding@resend.dev`.

### Option B: Gmail SMTP via Nodemailer

Free with any Gmail account (roughly 500 recipients/day).

| Variable | Value |
| --- | --- |
| `GMAIL_USER` | `dr.bishnuacharya.np@gmail.com` |
| `GMAIL_APP_PASSWORD` | 16-character Google **App Password** (Google Account → Security → 2-Step Verification → App passwords). Not the normal password. |
| `FEEDBACK_FROM` *(optional)* | defaults to `Dr. Bishnu Clinic Feedback <GMAIL_USER>` |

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
| `FEEDBACK_TO` | No | Default `dr.bishnuacharya.np@gmail.com` |
| `FEEDBACK_FROM` | No | Verified sender once a domain is verified in Resend |
| `FEEDBACK_ALLOWED_ORIGIN` | No | CORS origin, default `*` |
