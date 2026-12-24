// Dr. Bishnu's Clinic — floating "Report Issue / Feedback" widget.
//
// Self-contained ES module (no build step, no framework, no monthly cost).
//  • Clicking the floating button lazily loads html2canvas (vendored in
//    js/vendor/ with CDN fallbacks) and captures the active screen as a
//    compressed JPEG (max 1280×1800, quality stepped down until small).
//  • A modal previews the screenshot, lets the user choose an optional
//    category and write a message, and silently attaches the active case
//    context (caseId, specialty, language, phase, page URL, screen).
//  • Submissions are POSTed to the free serverless endpoint in
//    api/feedback.js (Resend free tier or Gmail SMTP via Nodemailer).
//
// If the endpoint is unreachable (e.g. plain `python -m http.server`),
// the modal offers a pre-filled mailto: fallback so the report is never lost.

(() => {
  'use strict';

  const ENDPOINT = (typeof window !== 'undefined' && window.CLINIC_FEEDBACK_ENDPOINT) || 'api/feedback';
  // Fallback mailto: recipient — must match DEFAULT_TO in api/feedback.js
  // (developer inbox; "YOUR_EMAIL@gmail.com" in the brief was a placeholder).
  const MAIL_TO = 'bishwashacharya.uk@gmail.com';
  const MAX_SHOT_WIDTH = 1280;
  const MAX_SHOT_HEIGHT = 1800;
  const MAX_PAYLOAD_BYTES = 3_000_000; // comfortably below Vercel's 4.5 MB request cap
  const JPEG_QUALITIES = [0.62, 0.5, 0.4, 0.32];
  const REQUEST_TIMEOUT_MS = 30000;
  const MAX_MESSAGE_CHARS = 4000;
  const HTML2CANVAS_SOURCES = [
    new URL('./vendor/html2canvas.min.js', import.meta.url).href,
    'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'
  ];

  const CATEGORY_VALUES = [
    'Medical/Translation Typo',
    'Audio Issue',
    'UI/Bug',
    'Suggestion'
  ];

  const STRINGS = {
    en: {
      fab: 'Report Issue',
      fabBusy: 'Capturing…',
      fabAria: 'Report an issue or send feedback',
      kicker: 'Help us improve',
      title: 'Report Issue / Feedback',
      subtitle: 'Spotted a medical typo, an audio glitch or a bug? Send it our way — a screenshot of this screen is attached automatically.',
      shotAria: 'Screenshot preview',
      shotAlt: 'Preview of the captured screen',
      capturing: 'Capturing screenshot…',
      shotUnavailable: 'Screenshot could not be captured. You can still send your message.',
      shotMeta: (w, h, kb) => `${w} × ${h} px · ${kb} KB JPEG`,
      retake: 'Retake',
      categoryLabel: 'Category (optional)',
      categoryPlaceholder: 'Choose a category…',
      cat: {
        'Medical/Translation Typo': 'Medical / Translation typo',
        'Audio Issue': 'Audio issue',
        'UI/Bug': 'UI / Bug',
        'Suggestion': 'Suggestion'
      },
      messageLabel: 'Message',
      messagePlaceholder: 'Tell us what went wrong or what could be better…',
      messageRequired: 'Please write a short message before sending.',
      contextLabel: 'Sent automatically with your report',
      case: 'Case',
      specialty: 'Specialty',
      language: 'Language',
      phase: 'Phase',
      screen: 'Screen',
      noActiveCase: 'No active case',
      langName: { en: 'English', ne: 'Nepali' },
      screenName: { start: 'Start screen', clinic: 'Clinic consultation', review: 'Shift review' },
      send: 'Send Feedback',
      sending: 'Sending…',
      close: 'Close',
      done: 'Done',
      successTitle: 'Thank you for your feedback!',
      successBody: 'Your report has been sent to Dr. Bishnu. Every note helps make the clinic simulator better.',
      errorTitle: 'Could not send your report',
      errorBody: 'The feedback service did not respond. Please check your connection and try again — or send the details by email instead.',
      notConfigured: 'The feedback service has not been configured yet. Please use the email option instead.',
      endpointMissing: 'The feedback API route was not found on this server (HTTP 404). Make sure the /api/feedback function is deployed with the simulator.',
      tooBig: 'The screenshot is too large to send. Please retake it.',
      mailto: 'Open email draft instead',
      tipAttach: '(Email drafts cannot include the screenshot — please attach the image manually if helpful.)'
    },
    ne: {
      fab: 'समस्या रिपोर्ट',
      fabBusy: 'स्क्रिनसट लिँदै…',
      fabAria: 'समस्या रिपोर्ट गर्नुहोस् वा प्रतिक्रिया पठाउनुहोस्',
      kicker: 'सुधारमा सहयोग गर्नुहोस्',
      title: 'समस्या रिपोर्ट / प्रतिक्रिया',
      subtitle: 'चिकित्सकीय वा अनुवाद त्रुटि, अडियो समस्या वा बग भेट्नुभयो? हामीलाई बताउनुहोस् — यो स्क्रिनको स्क्रिनसट स्वतः संलग्न हुन्छ।',
      shotAria: 'स्क्रिनसट पूर्वावलोकन',
      shotAlt: 'खिचिएको स्क्रिनको पूर्वावलोकन',
      capturing: 'स्क्रिनसट खिच्दै…',
      shotUnavailable: 'स्क्रिनसट खिच्न सकिएन। तपाईंले सन्देश भने पठाउन सक्नुहुन्छ।',
      shotMeta: (w, h, kb) => `${w} × ${h} px · ${kb} KB JPEG`,
      retake: 'पुनः खिच्नुहोस्',
      categoryLabel: 'श्रेणी (वैकल्पिक)',
      categoryPlaceholder: 'श्रेणी छान्नुहोस्…',
      cat: {
        'Medical/Translation Typo': 'चिकित्सकीय / अनुवाद त्रुटि',
        'Audio Issue': 'अडियो समस्या',
        'UI/Bug': 'युआई / बग',
        'Suggestion': 'सुझाव'
      },
      messageLabel: 'सन्देश',
      messagePlaceholder: 'के गलत भयो वा के राम्रो हुन सक्छ, लेख्नुहोस्…',
      messageRequired: 'पठाउनुअघि छोटो सन्देश लेख्नुहोस्।',
      contextLabel: 'रिपोर्टसँग स्वतः पठाइने विवरण',
      case: 'केस',
      specialty: 'विशेषज्ञता',
      language: 'भाषा',
      phase: 'चरण',
      screen: 'स्क्रिन',
      noActiveCase: 'सक्रिय केस छैन',
      langName: { en: 'अंग्रेजी', ne: 'नेपाली' },
      screenName: { start: 'सुरुवात स्क्रिन', clinic: 'क्लिनिक परामर्श', review: 'सिफ्ट समीक्षा' },
      send: 'प्रतिक्रिया पठाउनुहोस्',
      sending: 'पठाउँदै…',
      close: 'बन्द गर्नुहोस्',
      done: 'भयो',
      successTitle: 'प्रतिक्रियाका लागि धन्यवाद!',
      successBody: 'तपाईंको रिपोर्ट डा. विष्णुसमक्ष पठाइएको छ। हरेक सुझावले क्लिनिक सिमुलेटरलाई अझ राम्रो बनाउँछ।',
      errorTitle: 'रिपोर्ट पठाउन सकिएन',
      errorBody: 'प्रतिक्रिया सेवाले जवाफ दिएन। कृपया इन्टरनेट जाँचेर फेरि प्रयास गर्नुहोस् — वा विवरण इमेलमार्फत पठाउनुहोस्।',
      notConfigured: 'प्रतिक्रिया सेवा अझै सेटअप भएको छैन। कृपया इमेल विकल्प प्रयोग गर्नुहोस्।',
      endpointMissing: 'यो सर्भरमा प्रतिक्रिया एपीआई मार्ग (api/feedback) भेटिएन (HTTP 404)। सिमुलेटरसँगै /api/feedback फङ्सन डिप्लोय भएको निश्चित गर्नुहोस्।',
      tooBig: 'स्क्रिनसट पठाउनका लागि धेरै ठूलो भयो। कृपया पुनः खिच्नुहोस्।',
      mailto: 'इमेल मस्यौदा खोल्नुहोस्',
      tipAttach: '(इमेल मस्यौदामा स्क्रिनसट संलग्न हुँदैन — आवश्यक भएमा तस्बिर स्वयं संलग्न गर्नुहोस्।)'
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Small helpers                                                      */
  /* ------------------------------------------------------------------ */

  const $ = (id) => document.getElementById(id);
  let uid = 0;
  const nextId = (prefix) => `${prefix}-${++uid}`;

  function currentLang() {
    let lang = null;
    try {
      if (typeof window.__clinicState === 'function') lang = window.__clinicState().language;
    } catch { /* ignore */ }
    if (lang !== 'ne' && lang !== 'en') {
      lang = (document.documentElement.lang || document.body.dataset.lang || 'en').toLowerCase().startsWith('ne') ? 'ne' : 'en';
    }
    return lang;
  }

  function t() {
    return STRINGS[currentLang()] || STRINGS.en;
  }

  function readContext() {
    let snap = {};
    try {
      if (typeof window.__clinicState === 'function') snap = window.__clinicState() || {};
    } catch { snap = {}; }
    const lang = snap.language === 'ne' || snap.language === 'en'
      ? snap.language
      : ((document.documentElement.lang || 'en').toLowerCase().startsWith('ne') ? 'ne' : 'en');
    const phase = typeof snap.phase === 'number' && Number.isFinite(snap.phase) ? snap.phase : null;
    return {
      caseId: snap.caseId || null,
      lastCaseId: snap.lastCaseId || null,
      specialty: snap.specialty || null,
      filterSpecialty: snap.filterSpecialty || null,
      language: lang,
      phase,
      screen: snap.screen || document.body.dataset.screen || null,
      doctor: snap.doctor || null,
      pageUrl: window.location.href,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      userAgent: navigator.userAgent
    };
  }

  /* ------------------------------------------------------------------ */
  /*  Screenshot capture (html2canvas -> compressed JPEG)                */
  /* ------------------------------------------------------------------ */

  let html2canvasPromise = null;

  function loadHtml2Canvas() {
    if (typeof window.html2canvas === 'function') return Promise.resolve(window.html2canvas);
    if (html2canvasPromise) return html2canvasPromise;

    html2canvasPromise = new Promise((resolve, reject) => {
      let index = 0;
      const tryNext = () => {
        if (index >= HTML2CANVAS_SOURCES.length) {
          html2canvasPromise = null;
          reject(new Error('html2canvas could not be loaded'));
          return;
        }
        const src = HTML2CANVAS_SOURCES[index++];
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => {
          if (typeof window.html2canvas === 'function') resolve(window.html2canvas);
          else { script.remove(); tryNext(); }
        };
        script.onerror = () => { script.remove(); tryNext(); };
        document.head.appendChild(script);
      };
      tryNext();
    });

    return html2canvasPromise;
  }

  function activeScreenElement() {
    const screen = document.body.dataset.screen;
    const byName = screen ? document.getElementById(`screen-${screen}`) : null;
    if (byName && !byName.hidden) return byName;
    const anyVisible = Array.from(document.querySelectorAll('.screen')).find((node) => !node.hidden);
    return anyVisible || document.body;
  }

  function compressCanvas(source) {
    const ratio = Math.min(1, MAX_SHOT_WIDTH / source.width, MAX_SHOT_HEIGHT / source.height);
    const width = Math.max(1, Math.round(source.width * ratio));
    const height = Math.max(1, Math.round(source.height * ratio));

    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#f7f4ed';
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, width, height);

    let dataUrl = '';
    let bytes = 0;
    for (const quality of JPEG_QUALITIES) {
      dataUrl = out.toDataURL('image/jpeg', quality);
      bytes = Math.round(dataUrl.length * 0.75); // base64 overhead
      if (bytes <= MAX_PAYLOAD_BYTES) break;
    }
    if (bytes > MAX_PAYLOAD_BYTES) throw new Error('Screenshot exceeds the payload budget');
    return { dataUrl, width, height, bytes };
  }

  async function captureScreenshot() {
    const html2canvas = await loadHtml2Canvas();
    const target = activeScreenElement();
    const cssWidth = Math.max(target.scrollWidth || 0, target.clientWidth || 0, window.innerWidth || 1);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Render no wider than needed so even 3x-DPR phones stay around 1280px.
    const scale = Math.max(0.5, Math.min(dpr, MAX_SHOT_WIDTH / cssWidth));

    const canvas = await html2canvas(target, {
      backgroundColor: '#f7f4ed',
      scale,
      logging: false,
      useCORS: true,
      allowTaint: false,
      removeContainer: true,
      imageTimeout: 8000,
      ignoreElements: (node) => node.id === 'feedbackFab'
        || node.id === 'feedbackModal'
        || node.id === 'toast'
        || (node.classList && node.classList.contains('feedback-ui'))
    });

    if (!canvas || !canvas.width || !canvas.height) throw new Error('Empty screenshot canvas');
    return compressCanvas(canvas);
  }

  /* ------------------------------------------------------------------ */
  /*  Widget state + DOM                                                 */
  /* ------------------------------------------------------------------ */

  const el = {};
  const draft = { category: '', message: '' };
  let shot = null;
  let capturedContext = null;
  let isOpen = false;
  let capturing = false;
  let sending = false;
  let shotToken = 0;
  let lastFocus = null;

  function buildWidget() {
    const fab = document.createElement('button');
    fab.id = 'feedbackFab';
    fab.type = 'button';
    fab.className = 'feedback-fab';
    fab.innerHTML = `
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-2.9-.4-4.1-1L3.5 20.5l1.4-4.4A8.5 8.5 0 1 1 21 11.5Z"/>
        <path d="M12 7.6v4.6"/>
        <circle cx="12" cy="15.4" r="0.7" fill="currentColor" stroke="none"/>
      </svg>
      <span class="feedback-fab-label"></span>`;
    document.body.appendChild(fab);
    el.fab = fab;
    el.fabLabel = fab.querySelector('.feedback-fab-label');

    const modal = document.createElement('div');
    modal.id = 'feedbackModal';
    modal.className = 'feedback-backdrop feedback-ui';
    modal.hidden = true;
    modal.innerHTML = `
      <div class="feedback-modal" role="dialog" aria-modal="true" aria-labelledby="feedbackTitle" aria-describedby="feedbackSubtitle">
        <button type="button" class="icon-btn icon-btn-sm feedback-close" id="feedbackClose">×</button>
        <header class="feedback-head">
          <p class="feedback-kicker" id="feedbackKicker"></p>
          <h2 id="feedbackTitle"></h2>
          <p class="feedback-sub" id="feedbackSubtitle"></p>
        </header>

        <section class="feedback-shot" id="feedbackShot" aria-labelledby="feedbackShotAria">
          <span id="feedbackShotAria" class="sr-only"></span>
          <div class="feedback-shot-frame">
            <img id="feedbackShotImg" alt="" hidden />
            <div class="feedback-shot-state" id="feedbackShotState">
              <span class="feedback-spinner" id="feedbackSpinner" aria-hidden="true"></span>
              <span id="feedbackShotStateText"></span>
            </div>
          </div>
          <div class="feedback-shot-bar">
            <span class="feedback-shot-meta" id="feedbackShotMeta"></span>
            <button type="button" class="btn btn-soft btn-sm" id="feedbackRetake"></button>
          </div>
        </section>

        <form id="feedbackForm" class="feedback-form" novalidate>
          <div class="feedback-field">
            <label for="feedbackCategory" id="feedbackCategoryLabel"></label>
            <div class="select-wrap">
              <select id="feedbackCategory"></select>
            </div>
          </div>
          <div class="feedback-field">
            <label for="feedbackMessage" id="feedbackMessageLabel"></label>
            <textarea id="feedbackMessage" rows="4" maxlength="${MAX_MESSAGE_CHARS}" autocomplete="off" spellcheck="true"></textarea>
          </div>
          <div class="feedback-context">
            <span class="feedback-context-title" id="feedbackContextTitle"></span>
            <div class="feedback-chips" id="feedbackContextChips"></div>
          </div>
          <div class="feedback-error" id="feedbackError" role="alert" hidden>
            <strong id="feedbackErrorTitle"></strong>
            <span id="feedbackErrorBody"></span>
            <span class="feedback-error-detail" id="feedbackErrorDetail" hidden></span>
          </div>
          <div class="feedback-actions">
            <a class="btn btn-soft" id="feedbackMailto" href="#" hidden></a>
            <button type="submit" class="btn btn-primary" id="feedbackSubmit"></button>
          </div>
        </form>

        <div class="feedback-success" id="feedbackSuccess" hidden>
          <div class="feedback-success-icon" aria-hidden="true">✓</div>
          <h3 id="feedbackSuccessTitle"></h3>
          <p id="feedbackSuccessBody"></p>
          <div class="feedback-actions feedback-actions--center">
            <button type="button" class="btn btn-primary" id="feedbackDone"></button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modal);

    el.modal = modal;
    el.dialog = modal.querySelector('.feedback-modal');
    el.close = $('feedbackClose');
    el.kicker = $('feedbackKicker');
    el.title = $('feedbackTitle');
    el.subtitle = $('feedbackSubtitle');
    el.shot = $('feedbackShot');
    el.shotAria = $('feedbackShotAria');
    el.thumb = $('feedbackShotImg');
    el.shotState = $('feedbackShotState');
    el.spinner = $('feedbackSpinner');
    el.shotStateText = $('feedbackShotStateText');
    el.shotMeta = $('feedbackShotMeta');
    el.retake = $('feedbackRetake');
    el.form = $('feedbackForm');
    el.categoryLabel = $('feedbackCategoryLabel');
    el.category = $('feedbackCategory');
    el.messageLabel = $('feedbackMessageLabel');
    el.message = $('feedbackMessage');
    el.contextTitle = $('feedbackContextTitle');
    el.chips = $('feedbackContextChips');
    el.error = $('feedbackError');
    el.errorTitle = $('feedbackErrorTitle');
    el.errorBody = $('feedbackErrorBody');
    el.errorDetail = $('feedbackErrorDetail');
    el.mailto = $('feedbackMailto');
    el.submit = $('feedbackSubmit');
    el.success = $('feedbackSuccess');
    el.successTitle = $('feedbackSuccessTitle');
    el.successBody = $('feedbackSuccessBody');
    el.done = $('feedbackDone');
  }

  /* ------------------------------------------------------------------ */
  /*  Language sync for the floating button                              */
  /* ------------------------------------------------------------------ */

  function applyFabLanguage() {
    if (!el.fab) return;
    const s = t();
    el.fabLabel.textContent = el.fab.getAttribute('aria-busy') === 'true' ? s.fabBusy : s.fab;
    el.fab.setAttribute('aria-label', el.fab.getAttribute('aria-busy') === 'true' ? s.fabBusy : s.fabAria);
    el.fab.title = s.fabAria;
  }

  function setFabBusy(busy) {
    el.fab.classList.toggle('is-busy', busy);
    el.fab.setAttribute('aria-busy', busy ? 'true' : 'false');
    applyFabLanguage();
  }

  function applyModalLanguage() {
    const s = t();
    const selected = el.category.value || draft.category || '';
    el.close.setAttribute('aria-label', s.close);
    el.close.title = s.close;
    el.kicker.textContent = s.kicker;
    el.title.textContent = s.title;
    el.subtitle.textContent = s.subtitle;
    el.shotAria.textContent = s.shotAria;
    el.thumb.alt = s.shotAlt;
    el.retake.textContent = s.retake;
    el.categoryLabel.textContent = s.categoryLabel;
    el.messageLabel.textContent = s.messageLabel;
    el.message.placeholder = s.messagePlaceholder;
    el.contextTitle.textContent = s.contextLabel;
    el.mailto.textContent = s.mailto;
    el.done.textContent = s.done;
    el.successTitle.textContent = s.successTitle;
    el.successBody.textContent = s.successBody;
    if (!sending) el.submit.textContent = s.send;

    el.category.innerHTML = '';
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = s.categoryPlaceholder;
    el.category.appendChild(placeholder);
    CATEGORY_VALUES.forEach((value) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = s.cat[value] || value;
      el.category.appendChild(option);
    });
    el.category.value = CATEGORY_VALUES.includes(selected) ? selected : '';
  }

  /* ------------------------------------------------------------------ */
  /*  Context chips                                                      */
  /* ------------------------------------------------------------------ */

  function renderContextChips(ctx) {
    const s = t();
    const chips = [];
    const push = (label, value) => {
      if (value !== null && value !== undefined && value !== '') chips.push([label, String(value)]);
    };
    push(s.case, ctx.caseId);
    push(s.specialty, ctx.specialty);
    push(s.language, s.langName[ctx.language] || ctx.language);
    if (ctx.phase !== null && ctx.phase !== undefined) {
      push(s.phase, currentLang() === 'ne' ? `चरण ${ctx.phase}` : `Phase ${ctx.phase}`);
    }
    push(s.screen, s.screenName[ctx.screen] || ctx.screen);
    if (!chips.length) chips.push([s.case, s.noActiveCase]);

    el.chips.innerHTML = '';
    chips.forEach(([label, value]) => {
      const chip = document.createElement('span');
      chip.className = 'feedback-chip';
      const strong = document.createElement('b');
      strong.textContent = `${label}:`;
      chip.appendChild(strong);
      chip.appendChild(document.createTextNode(value));
      el.chips.appendChild(chip);
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Screenshot preview states                                          */
  /* ------------------------------------------------------------------ */

  function showCapturing() {
    const s = t();
    el.thumb.hidden = true;
    el.thumb.removeAttribute('src');
    el.shotState.hidden = false;
    el.spinner.hidden = false;
    el.shotStateText.textContent = s.capturing;
    el.shotMeta.textContent = '';
    el.retake.hidden = false;
    el.retake.disabled = true;
    el.retake.textContent = s.retake;
    el.shot.setAttribute('aria-busy', 'true');
  }

  function showShot(data) {
    const s = t();
    el.shot.setAttribute('aria-busy', 'false');
    el.shotState.hidden = true;
    el.thumb.alt = s.shotAlt;
    el.thumb.src = data.dataUrl;
    el.thumb.hidden = false;
    el.shotMeta.textContent = s.shotMeta(data.width, data.height, Math.max(1, Math.round(data.bytes / 1024)));
    el.retake.hidden = false;
    el.retake.disabled = sending;
    el.retake.textContent = s.retake;
  }

  function showShotUnavailable() {
    const s = t();
    el.shot.setAttribute('aria-busy', 'false');
    el.thumb.hidden = true;
    el.thumb.removeAttribute('src');
    el.spinner.hidden = true;
    el.shotState.hidden = false;
    el.shotStateText.textContent = s.shotUnavailable;
    el.shotMeta.textContent = '';
    el.retake.hidden = false;
    el.retake.disabled = sending;
    el.retake.textContent = s.retake;
  }

  function startCapture() {
    if (capturing) return;
    capturing = true;
    const token = ++shotToken;
    showCapturing();
    captureScreenshot()
      .then((result) => {
        capturing = false;
        if (token !== shotToken || !isOpen) return;
        shot = result;
        showShot(result);
      })
      .catch((err) => {
        capturing = false;
        if (token !== shotToken || !isOpen) return;
        shot = null;
        showShotUnavailable();
        console.warn('[feedback] screenshot capture failed:', err);
      });
  }

  /* ------------------------------------------------------------------ */
  /*  Modal open / close                                                 */
  /* ------------------------------------------------------------------ */

  function clearError() {
    el.error.hidden = true;
    el.errorDetail.hidden = true;
    el.errorDetail.textContent = '';
    el.mailto.hidden = true;
    el.message.removeAttribute('aria-invalid');
  }

  // Technical detail shown under the friendly error (HTTP status, code and the
  // server/provider message, e.g. Resend's "domain is not verified").
  function formatServerDetail(status, data) {
    const bits = [];
    if (status) bits.push(`HTTP ${status}`);
    if (data && data.code) bits.push(data.code);
    const head = bits.join(' ');
    const message = data && (data.error || data.message);
    if (message) return `${head ? `${head} — ` : ''}${message}`;
    return head;
  }

  function showError(title, body, { showMailto = false, detail = '' } = {}) {
    el.errorTitle.textContent = title;
    el.errorBody.textContent = body || '';
    el.errorBody.hidden = !body;
    el.errorDetail.textContent = detail || '';
    el.errorDetail.hidden = !detail;
    if (showMailto) {
      el.mailto.href = buildMailto(capturedContext || readContext(), el.category.value, el.message.value.trim());
      el.mailto.hidden = false;
    }
    el.error.hidden = false;
    try { el.error.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch { /* ignore */ }
  }

  function openModal({ captureFailed = false } = {}) {
    if (isOpen) return;
    isOpen = true;
    lastFocus = document.activeElement;
    capturedContext = readContext();

    clearError();
    el.form.hidden = false;
    el.success.hidden = true;
    applyModalLanguage();
    el.category.value = draft.category || '';
    el.message.value = draft.message || '';
    renderContextChips(capturedContext);

    el.modal.hidden = false;
    document.body.classList.add('feedback-open');

    if (shot) showShot(shot);
    else if (captureFailed) showShotUnavailable();
    else startCapture();

    window.setTimeout(() => {
      if (isOpen) el.message.focus({ preventScroll: true });
    }, 40);
  }

  function closeModal() {
    if (!isOpen || sending) return;
    isOpen = false;
    shotToken++;
    el.modal.hidden = true;
    document.body.classList.remove('feedback-open');
    if (lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus({ preventScroll: true }); } catch { /* ignore */ }
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Submit                                                             */
  /* ------------------------------------------------------------------ */

  function buildMailto(ctx, category, message) {
    const s = t();
    const subject = `[Clinic Simulator Feedback] ${category || 'General'}${ctx.caseId ? ` — ${ctx.caseId}` : ''}`;
    const lines = [
      message,
      '',
      '---- Context ----',
      `Case: ${ctx.caseId || '—'}`,
      `Specialty: ${ctx.specialty || '—'}`,
      `Language: ${ctx.language || '—'}`,
      `Phase: ${ctx.phase !== null && ctx.phase !== undefined ? ctx.phase : '—'}`,
      `Screen: ${ctx.screen || '—'}`,
      `Page URL: ${ctx.pageUrl || '—'}`,
      '',
      s.tipAttach
    ];
    return `mailto:${MAIL_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  }

  function setSendingState(value) {
    sending = value;
    const s = t();
    el.submit.disabled = value;
    el.submit.textContent = value ? s.sending : s.send;
    el.category.disabled = value;
    el.message.disabled = value;
    el.retake.disabled = value || capturing;
    el.close.disabled = value;
    el.done.disabled = value;
    el.dialog.setAttribute('aria-busy', value ? 'true' : 'false');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending) return;

    const message = el.message.value.trim().slice(0, MAX_MESSAGE_CHARS);
    if (message.length < 2) {
      el.message.setAttribute('aria-invalid', 'true');
      showError(t().messageRequired, '');
      el.message.focus();
      return;
    }
    draft.message = message;
    draft.category = el.category.value || '';

    if (shot && shot.bytes > MAX_PAYLOAD_BYTES) {
      showError(t().errorTitle, t().tooBig);
      return;
    }

    clearError();
    setSendingState(true);

    const context = Object.assign({}, capturedContext || readContext(), { pageUrl: window.location.href });
    const payload = {
      category: draft.category || '',
      message,
      context,
      screenshot: shot && shot.dataUrl ? shot.dataUrl : null
    };

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;

    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      });
      let data = null;
      try { data = await response.json(); } catch { data = null; }

      if (response.ok && data && data.ok) {
        onSuccess();
        return;
      }
      const detail = formatServerDetail(response.status, data);
      if (data && data.code === 'NOT_CONFIGURED') {
        showError(t().errorTitle, t().notConfigured, { showMailto: true, detail });
      } else if (response.status === 404 || response.status === 405) {
        showError(t().errorTitle, t().endpointMissing, { showMailto: true, detail });
      } else {
        showError(t().errorTitle, t().errorBody, { showMailto: true, detail });
      }
      if (data) console.warn('[feedback] server said:', data.code || '', data.error || '', data.providerErrors || '');
    } catch (err) {
      console.warn('[feedback] send failed:', err);
      const detail = err && err.name === 'AbortError'
        ? `Request timed out after ${Math.round(REQUEST_TIMEOUT_MS / 1000)} seconds.`
        : ((err && err.message) || String(err));
      showError(t().errorTitle, t().errorBody, { showMailto: true, detail });
    } finally {
      if (timer) window.clearTimeout(timer);
      setSendingState(false);
    }
  }

  function onSuccess() {
    const s = t();
    el.form.hidden = true;
    el.success.hidden = false;
    el.successTitle.textContent = s.successTitle;
    el.successBody.textContent = s.successBody;
    el.done.textContent = s.done;
    el.dialog.setAttribute('aria-busy', 'false');
    // A sent report starts a fresh draft for the next one.
    draft.category = '';
    draft.message = '';
    shot = null;
    el.category.value = '';
    el.message.value = '';
    el.done.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------ */
  /*  Events                                                             */
  /* ------------------------------------------------------------------ */

  async function handleFabClick() {
    if (capturing || isOpen) return;
    capturing = true;
    setFabBusy(true);

    // Capture BEFORE the modal opens so the dialog never appears in the shot.
    let result = null;
    let failed = false;
    try {
      result = await captureScreenshot();
    } catch (err) {
      failed = true;
      console.warn('[feedback] screenshot capture failed:', err);
    }

    capturing = false;
    setFabBusy(false);
    shot = result;
    openModal({ captureFailed: failed });
  }

  function trapFocus(event) {
    if (event.key !== 'Tab') return;
    const nodes = Array.from(el.dialog.querySelectorAll(
      'button:not([disabled]):not([hidden]), select:not([disabled]), textarea:not([disabled]), a[href]:not([hidden])'
    )).filter((node) => node.offsetParent !== null);
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function bindEvents() {
    el.fab.addEventListener('click', handleFabClick);
    el.close.addEventListener('click', closeModal);
    el.done.addEventListener('click', closeModal);
    el.retake.addEventListener('click', () => { if (!sending) startCapture(); });
    el.form.addEventListener('submit', handleSubmit);
    el.message.addEventListener('input', () => {
      draft.message = el.message.value;
      if (!el.error.hidden && el.message.value.trim().length >= 2) clearError();
      el.message.removeAttribute('aria-invalid');
    });
    el.category.addEventListener('change', () => { draft.category = el.category.value; });

    el.modal.addEventListener('mousedown', (event) => {
      if (event.target === el.modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
      if (!isOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
      } else {
        trapFocus(event);
      }
    });
  }

  function watchLanguage() {
    const sync = () => applyFabLanguage();
    try {
      new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['data-lang'] });
      new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    } catch { /* MutationObserver unavailable — label stays as first rendered */ }
    sync();
  }

  /* ------------------------------------------------------------------ */
  /*  Mount                                                              */
  /* ------------------------------------------------------------------ */

  function mount() {
    if (document.getElementById('feedbackFab')) return; // already mounted
    buildWidget();
    bindEvents();
    watchLanguage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
