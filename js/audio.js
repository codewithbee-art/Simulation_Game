// Pre-generated MP3 patient voiceovers (assets/audio/{en|ne}/{caseId}.mp3)
// with automatic Web Speech API fallback + subtle WebAudio UI chimes.

const FEMALE_HINTS = /(female|woman|zira|samantha|victoria|karen|moira|tessa|fiona|susan|hazel|serena|kate|libby|jenny|aria|emma|ava|allison|salli|joanna|kendra|kimberly|ivy|ruth|danielle|michelle|sonia|priya|neerja|heera|veena|swara|kalpana|ananya|natasha|clara|google\s+us\s+english|google\s+uk\s+english)/i;
const MALE_HINTS = /(male|man|david|mark|george|daniel|alex|fred|thomas|oliver|arthur|guy|ryan|aaron|tom|brian|matthew|joey|justin|rishi|prabhat|hemant|madhur|ravi|eddy|reed|rocko|grandpa|google\s+uk\s+english\s+male)/i;

const NEPALI_LANG_RE = /^ne([-_]|$)/i;
const HINDI_LANG_RE = /^hi([-_]|$)/i;
const ENGLISH_LANG_RE = /^en([-_]|$)/i;
// Languages written in Devanagari, plus South Asian locales (a practical stand-in when ne/hi is absent).
const DEVANAGARI_LANG_RE = /^(?:sa|mr|kok|mai|doi|bho|raj|hne|mag|new|kfy)([-_]|$)/i;
const SOUTH_ASIAN_LANG_RE = /^(?:en|bn|gu|kn|ml|pa|ta|te|ur|as|or|sd|si|ks|brx|man|sat)[-_](?:IN|LK|PK|BD|NP)$/i;
const SOUTH_ASIAN_NAME_RE = /(hindi|india|indian|nepal|nepali|devanagari|south asian|swara|madhur|kalpana|hemant|prabhat|rishi|neerja|veena|heera)/i;
// Modern neural / natural English voices first: Edge online natural voices, Google voices, Jenny/Aria/Guy/Samantha, etc.
const NATURAL_VOICE_RE = /(natural|online|google|jenny|aria|guy|samantha)/i;

export class ClinicAudio {
  constructor() {
    this.muted = false;
    this.synth = window.speechSynthesis || null;
    this.voices = [];
    this.currentUtterance = null;
    this.audioEl = null;
    this._activeFinish = null;
    this.speakToken = 0;
    this.audioCtx = null;
    this._loadVoices();
    if (this.synth) {
      // Voices load asynchronously in Chrome/Edge; listen for both the event and property forms
      // so the list is populated reliably before the first click / utterance.
      this._onVoicesChanged = () => this._loadVoices();
      if (typeof this.synth.addEventListener === 'function') {
        this.synth.addEventListener('voiceschanged', this._onVoicesChanged);
      }
      this.synth.onvoiceschanged = this._onVoicesChanged;
    }
  }

  _loadVoices() {
    if (!this.synth) return this.voices;
    try {
      const list = this.synth.getVoices();
      if (list && list.length) this.voices = Array.from(list);
    } catch {
      /* keep the last known voice list */
    }
    return this.voices;
  }

  get supported() {
    return Boolean(this.synth && typeof SpeechSynthesisUtterance !== 'undefined');
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) this.cancelSpeech();
  }

  _stopAudioElement(el) {
    if (!el) return;
    el.onended = null;
    el.onerror = null;
    el.onplaying = null;
    el.onloadedmetadata = null;
    try { if (!el.paused) el.pause(); } catch { /* ignore */ }
    try { el.removeAttribute('src'); el.load(); } catch { /* ignore */ }
  }

  cancelSpeech() {
    this.speakToken++;
    const el = this.audioEl;
    this.audioEl = null;
    this._stopAudioElement(el);
    if (this.synth) {
      try { this.synth.cancel(); } catch { /* ignore */ }
      // Chromium can leave the synthesis engine paused after cancel(); resume it so the
      // next utterance is not silently ignored.
      try { this.synth.resume?.(); } catch { /* ignore */ }
    }
    this.currentUtterance = null;
    if (window._activeUtterance) window._activeUtterance = null;
    const finish = this._activeFinish;
    this._activeFinish = null;
    if (typeof finish === 'function') finish();
  }

  /** Resolve the MP3 URL relative to this module so it works at any host path (localhost:8000, /clinic-game/, etc.). */
  _mp3Url(folder, caseId) {
    const relative = `../assets/audio/${folder}/${encodeURIComponent(caseId)}.mp3`;
    try {
      return new URL(relative, import.meta.url).href;
    } catch {
      return `assets/audio/${folder}/${encodeURIComponent(caseId)}.mp3`;
    }
  }

  _voiceGender(name = '') {
    const hasFemaleWord = /\bfemale\b/i.test(name);
    const hasMaleWord = /\bmale\b/i.test(name);
    if (hasFemaleWord && !hasMaleWord) return 'female';
    if (hasMaleWord && !hasFemaleWord) return 'male';
    const f = FEMALE_HINTS.test(name);
    const m = MALE_HINTS.test(name);
    if (f && !m) return 'female';
    if (m && !f) return 'male';
    return 'neutral';
  }

  _genderPreferred(pool, sex = 'Male') {
    if (!pool.length) return null;
    const want = sex === 'Female' ? 'female' : 'male';
    return pool.find((v) => this._voiceGender(v.name || '') === want) || null;
  }

  _naturalScore(v, sex = 'Male') {
    const name = v.name || '';
    const want = sex === 'Female' ? 'female' : 'male';
    const gender = this._voiceGender(name);
    let score = 0;
    if (/\bnatural\b/i.test(name)) score += 8;
    if (/\bonline\b/i.test(name)) score += 4;
    if (/google/i.test(name)) score += 3;
    if (/(jenny|aria|guy|samantha)/i.test(name)) score += 2;
    if (gender === want) score += 12;
    else if (gender !== 'neutral') score -= 4;
    if (ENGLISH_LANG_RE.test(v.lang || '')) score += 2;
    if (/^en[-_](US|GB|IN|AU)$/i.test(v.lang || '')) score += 1;
    return score;
  }

  _bestNaturalVoice(pool, sex = 'Male') {
    if (!pool.length) return null;
    return pool.slice().sort((a, b) => this._naturalScore(b, sex) - this._naturalScore(a, sex))[0] || null;
  }

  _pickEnglishVoice(sex = 'Male') {
    if (!this.voices.length) this._loadVoices();
    if (!this.voices.length) return null;
    const english = this.voices.filter((v) => ENGLISH_LANG_RE.test(v.lang || ''));
    const pool = english.length ? english : this.voices;

    // 1) Modern neural / natural English voices (gender-matched where possible).
    const naturalVoices = pool.filter((v) => NATURAL_VOICE_RE.test(v.name || ''));
    if (naturalVoices.length) return this._bestNaturalVoice(naturalVoices, sex);

    // 2) Any installed English voice, still trying to match the patient's gender.
    const gendered = this._genderPreferred(pool, sex);
    if (gendered) return gendered;
    const preferredLocale = pool.find((v) => /^en[-_](US|GB|IN|AU)$/i.test(v.lang || ''));
    return preferredLocale || pool[0] || null;
  }

  _pickNaturalVoice(sex = 'Male') {
    if (!this.voices.length) this._loadVoices();
    if (!this.voices.length) return null;
    const english = this.voices.filter((v) => ENGLISH_LANG_RE.test(v.lang || ''));
    const englishNatural = english.filter((v) => NATURAL_VOICE_RE.test(v.name || ''));
    if (englishNatural.length) return this._bestNaturalVoice(englishNatural, sex);
    const anyNatural = this.voices.filter((v) => NATURAL_VOICE_RE.test(v.name || ''));
    if (anyNatural.length) return this._bestNaturalVoice(anyNatural, sex);
    return this._pickEnglishVoice(sex) || this._genderPreferred(this.voices, sex) || this.voices[0] || null;
  }

  _bestInPool(pool, sex = 'Female', exactLang = null) {
    return this._genderPreferred(pool, sex)
      || (exactLang ? pool.find((v) => exactLang.test(v.lang || '')) : null)
      || pool[0]
      || null;
  }

  /**
   * Resolve the voice route for a language.
   * Nepali priority: ne* voice -> hi* voice (reads Devanagari naturally) ->
   * other Devanagari / South Asian voice -> best available natural voice.
   * English priority: natural/neural voices, gender-matched where possible.
   */
  voiceRoute(lang = 'en', sex = 'Female', ageGroup = 'adult') {
    const code = String(lang || 'en').toLowerCase();
    const wantsNepali = code.startsWith('ne');
    if (!this.supported) {
      return { voice: null, lang: wantsNepali ? 'ne-NP' : 'en-US', fallback: wantsNepali ? 'unsupported' : null };
    }
    if (!this.voices.length) this._loadVoices();

    if (wantsNepali) {
      // 1) Any voice with lang starting with "ne".
      const nepali = this.voices.filter((v) => NEPALI_LANG_RE.test(v.lang || ''));
      if (nepali.length) {
        const voice = this._bestInPool(nepali, sex, /^ne[-_]NP$/i);
        return { voice, lang: voice.lang || 'ne-NP', fallback: null };
      }

      // 2) Any voice with lang starting with "hi" — Hindi voices read Devanagari (incl. Nepali) clearly.
      const hindi = this.voices.filter((v) => HINDI_LANG_RE.test(v.lang || ''));
      if (hindi.length) {
        const voice = this._bestInPool(hindi, sex, /^hi[-_]IN$/i);
        return { voice, lang: voice.lang || 'hi-IN', fallback: 'hi-IN' };
      }

      // 3) Any voice supporting Devanagari / South Asian locales.
      const southAsian = this.voices.filter((v) => {
        const voiceLang = v.lang || '';
        return DEVANAGARI_LANG_RE.test(voiceLang) || SOUTH_ASIAN_LANG_RE.test(voiceLang) || SOUTH_ASIAN_NAME_RE.test(v.name || '');
      });
      if (southAsian.length) {
        const devanagari = southAsian.filter((v) => DEVANAGARI_LANG_RE.test(v.lang || ''));
        const pool = devanagari.length ? devanagari : southAsian;
        const voice = this._bestInPool(pool, sex, null);
        return { voice, lang: voice.lang || 'hi-IN', fallback: 'south-asian' };
      }

      // 4) Finally, the best available natural voice.
      const natural = this._pickNaturalVoice(sex);
      return { voice: natural, lang: natural?.lang || 'en-US', fallback: 'default' };
    }

    const voice = this._pickEnglishVoice(sex);
    return { voice, lang: voice?.lang || 'en-US', fallback: null };
  }

  _pickVoice(sex = 'Male', ageGroup = 'adult', lang = 'en') {
    return this.voiceRoute(lang, sex, ageGroup).voice;
  }

  /**
   * Speak patient dialogue. Plays the pre-generated MP3 for the case/language when available,
   * falling back to window.speechSynthesis on any playback/load error.
   * Resolves when playback ends, errors, is muted, is cancelled, or after a safety timeout.
   * @param {string} text
   * @param {{caseId?:string, pitch?:number, rate?:number, sex?:string, ageGroup?:string, lang?:string}} options
   */
  speak(text, options = {}) {
    const { caseId = null, pitch = 1, rate = 1, sex = 'Male', ageGroup = 'adult', lang = 'en' } = options;
    const wantsNepali = NEPALI_LANG_RE.test(String(lang || ''));
    this.cancelSpeech();
    const token = this.speakToken;
    const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
    const audioFolder = wantsNepali ? 'ne' : 'en';
    const cleanCaseId = caseId === null || caseId === undefined ? '' : String(caseId).trim();
    const mp3Url = cleanCaseId ? this._mp3Url(audioFolder, cleanCaseId) : null;

    return new Promise((resolve) => {
      let settled = false;
      let hardTimeout = null;
      let audioEl = null;

      const releaseAudio = () => {
        if (!audioEl) return;
        const el = audioEl;
        audioEl = null;
        if (this.audioEl === el) this.audioEl = null;
        this._stopAudioElement(el);
      };

      const finish = () => {
        if (settled) return;
        settled = true;
        if (hardTimeout) { clearTimeout(hardTimeout); hardTimeout = null; }
        releaseAudio();
        if (this._activeFinish === finish) this._activeFinish = null;
        resolve();
      };
      this._activeFinish = finish;

      if (this.muted || (!this.supported && !mp3Url)) {
        const wait = this.muted ? Math.min(1400, 450 + words * 18) : Math.min(2600, 700 + words * 26);
        setTimeout(finish, wait);
        return;
      }

      const startSynthesis = () => {
        if (settled) return;
        if (token !== this.speakToken || this.muted || !this.supported) { finish(); return; }
        if (hardTimeout) { clearTimeout(hardTimeout); hardTimeout = null; }

        // Pick up voices that finished loading asynchronously before the first click.
        this._loadVoices();

        const utter = new SpeechSynthesisUtterance(String(text || ''));
        const route = this.voiceRoute(wantsNepali ? 'ne' : 'en', sex, ageGroup);
        const voice = route.voice;
        if (voice) {
          // Chromium silently drops utterances when utterance.lang conflicts with voice.lang.
          utter.voice = voice;
          utter.lang = voice.lang || route.lang;
        } else {
          // No installed voice matched: leave voice null and let the OS default engine speak.
          utter.voice = null;
          utter.lang = 'en-US';
        }

        // Patient pitch/rate from the case, with small age adjustments.
        let finalPitch = Number.isFinite(pitch) ? pitch : 1;
        let finalRate = Number.isFinite(rate) ? rate : 1;
        if (ageGroup === 'child') finalPitch = Math.min(2, finalPitch + 0.1);
        if (ageGroup === 'senior') finalRate = Math.max(0.6, finalRate - 0.06);

        if (wantsNepali) {
          utter.pitch = Math.max(0.1, Math.min(2, finalPitch));
          utter.rate = Math.max(0.5, Math.min(2, finalRate));
        } else {
          // English: natural neural voices sound best at a stable 1.0 rate and tightly bounded pitch.
          utter.pitch = Math.max(0.96, Math.min(1.07, finalPitch));
          utter.rate = 1;
        }
        utter.volume = 1;

        const done = () => {
          if (this.speakToken === token) this.currentUtterance = null;
          if (window._activeUtterance === utter) window._activeUtterance = null;
          finish();
        };
        utter.onend = done;
        utter.onerror = (event) => {
          console.warn('[TTS] error', {
            error: event?.error || 'unknown',
            lang: utter.lang,
            voice: utter.voice?.name || null
          });
          done();
        };
        this.currentUtterance = utter;
        // Keep a global reference so Chromium's garbage collector cannot cut off speech mid-sentence.
        window._activeUtterance = utter;
        console.log('[TTS]', { text, lang: utter.lang, voice: voice?.name || null });

        const startSpeech = () => {
          if (settled) return;
          if (this.speakToken !== token || this.muted) { done(); return; }
          try {
            // Belt-and-braces: resume in case the engine is still paused from the earlier cancel().
            this.synth.resume?.();
            this.synth.speak(utter);
          } catch (err) {
            console.warn('[TTS] speak failed', err);
            done();
          }
        };
        // Chrome sometimes drops speak() if called in the same tick as cancel().
        setTimeout(startSpeech, 60);
        // Safety net: some browsers never fire onend for long utterances or when tab is backgrounded.
        // If Nepali was requested but no Devanagari-capable voice is installed, cap the wait so the
        // consultation falls back to subtitles + pad unlock quickly instead of stalling.
        const voiceReadsDevanagari = /^(?:ne|hi|sa|mr|kok|mai|doi|bho|raj|hne|mag|new|kfy)([-_]|$)/i.test(route.lang || '');
        const fallbackToDefault = wantsNepali && !voiceReadsDevanagari;
        const maxMs = fallbackToDefault
          ? Math.min(4500, 1800 + words * 45)
          : Math.min(45000, 5000 + words * 420 / Math.max(0.6, finalRate));
        hardTimeout = setTimeout(() => {
          if (!settled && this.speakToken === token) {
            try { this.synth.cancel(); } catch { /* ignore */ }
            try { this.synth.resume?.(); } catch { /* ignore */ }
          }
          done();
        }, maxMs);
      };

      if (mp3Url) {
        try {
          const el = new Audio();
          audioEl = el;
          this.audioEl = el;
          el.preload = 'auto';
          el.src = mp3Url;

          const failPlayback = (reason) => {
            if (settled || audioEl !== el) return;
            releaseAudio();
            if (token !== this.speakToken || this.muted) { finish(); return; }
            console.warn('[Audio] MP3 unavailable; falling back to speechSynthesis.', {
              url: mp3Url,
              folder: audioFolder,
              caseId: cleanCaseId,
              reason
            });
            startSynthesis();
          };

          el.onended = () => {
            if (settled || audioEl !== el) return;
            console.log('[Audio] MP3 ended', { url: mp3Url, folder: audioFolder, caseId: cleanCaseId });
            finish();
          };
          el.onerror = () => {
            const code = el.error?.code;
            failPlayback(`media error${code ? ` ${code}` : ''}`);
          };
          el.onloadedmetadata = () => {
            if (settled || audioEl !== el) return;
            if (hardTimeout) { clearTimeout(hardTimeout); hardTimeout = null; }
            const maxMs = Number.isFinite(el.duration) && el.duration > 0
              ? Math.min(90000, el.duration * 1000 + 4000)
              : 60000;
            hardTimeout = setTimeout(() => failPlayback('playback timeout'), maxMs);
          };

          // Generous timeout for loading metadata; if the request hangs, fall back to TTS.
          hardTimeout = setTimeout(() => failPlayback('load timeout'), 8000);

          console.log('[Audio] playing MP3', { url: mp3Url, folder: audioFolder, caseId: cleanCaseId });
          const playPromise = el.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch((err) => {
              const name = err?.name || err?.message || 'play() rejected';
              if (name === 'AbortError' && (settled || audioEl !== el)) return;
              failPlayback(name);
            });
          }
          return;
        } catch (err) {
          releaseAudio();
          console.warn('[Audio] could not start MP3 playback; falling back to speechSynthesis.', err);
        }
      }

      startSynthesis();
    });
  }

  /* ----------------------- subtle UI chimes ----------------------- */

  _ctx() {
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      this.audioCtx = new Ctx();
    }
    if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {});
    return this.audioCtx;
  }

  _tone(freq, start, duration, type = 'sine', gain = 0.045, endFreq = null) {
    const ctx = this._ctx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const t0 = ctx.currentTime + start;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  chime(name = 'click') {
    if (this.muted) return;
    switch (name) {
      case 'click': this._tone(620, 0, 0.06, 'triangle', 0.03, 480); break;
      case 'start':
        this._tone(523.25, 0, 0.14, 'sine', 0.05);
        this._tone(659.25, 0.1, 0.14, 'sine', 0.05);
        this._tone(783.99, 0.2, 0.24, 'sine', 0.055);
        break;
      case 'correct':
        this._tone(523.25, 0, 0.16, 'sine', 0.05);
        this._tone(659.25, 0.09, 0.16, 'sine', 0.05);
        this._tone(783.99, 0.18, 0.16, 'sine', 0.05);
        this._tone(1046.5, 0.27, 0.3, 'sine', 0.05);
        break;
      case 'warning':
        this._tone(440, 0, 0.16, 'triangle', 0.05);
        this._tone(349.23, 0.17, 0.24, 'triangle', 0.05);
        break;
      case 'danger':
        this._tone(196, 0, 0.28, 'sawtooth', 0.035, 130);
        this._tone(146.83, 0.22, 0.4, 'sawtooth', 0.035, 92);
        break;
      case 'tick': this._tone(880, 0, 0.035, 'square', 0.012); break;
      case 'unlock':
        this._tone(659.25, 0, 0.1, 'sine', 0.04);
        this._tone(880, 0.08, 0.18, 'sine', 0.04);
        break;
      case 'gameover':
        this._tone(392, 0, 0.28, 'sine', 0.06);
        this._tone(329.63, 0.25, 0.3, 'sine', 0.06);
        this._tone(261.63, 0.52, 0.32, 'sine', 0.06);
        this._tone(196, 0.82, 0.7, 'sine', 0.065);
        break;
      default: break;
    }
  }
}
