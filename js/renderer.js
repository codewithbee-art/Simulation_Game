// Layered SVG generator for the clinic scene, animated doctor, patients and avatars.
// Every function returns an SVG / markup string so app.js can compose the UI.

let uidCounter = 0;
const uid = (p = 'r') => `${p}${++uidCounter}`;

const escapeHTML = (value = '') =>
  String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

const hashString = (str = '') => {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
};

const SKINS = ['#f2c7a5', '#e0a983', '#c98e67', '#b07650', '#8d5a3b', '#d6a07a'];
const HAIRS = ['#1c1917', '#2b1c17', '#3f2d22', '#4a3728', '#111827', '#5b4636'];
const CLOTHES = ['#0e7490', '#7c3aed', '#be185d', '#15803d', '#b45309', '#1d4ed8', '#9f1239', '#0f766e'];
const BG_TINTS = ['#ccfbf1', '#dbeafe', '#fce7f3', '#ede9fe', '#dcfce7', '#fef3c7', '#ffe4e6', '#e0f2fe'];
const PANTS = ['#334155', '#3f3f46', '#1e3a5f', '#44403c', '#374151'];

/** Deterministic patient appearance from avatarSeed / sex / age. */
export function appearanceFromSeed(seed = 'adult_male_1', sex = 'Male', age = 30) {
  const h = hashString(seed || 'patient');
  const female = /female/i.test(seed) || sex === 'Female';
  const child = age < 13 || /child/i.test(seed);
  const senior = age >= 60 || /senior/i.test(seed);
  const skin = SKINS[h % SKINS.length];
  let hair = HAIRS[(h >>> 3) % HAIRS.length];
  if (senior) hair = (h >>> 5) % 3 === 0 ? '#9ca3af' : '#d1d5db';
  const cloth = CLOTHES[(h >>> 7) % CLOTHES.length];
  return {
    seed, female, child, senior,
    skin,
    skinShade: shade(skin, -18),
    hair,
    cloth,
    clothShade: shade(cloth, -22),
    shirt: shade(cloth, -30),
    pants: PANTS[(h >>> 11) % PANTS.length],
    bg: BG_TINTS[(h >>> 13) % BG_TINTS.length],
    glasses: senior || (h >>> 4) % 7 === 0,
    hairStyle: female ? (senior ? 'bun' : 'long') : 'short'
  };
}

function doctorAppearance(doctor) {
  return {
    seed: doctor.avatarSeed,
    female: doctor.gender === 'female',
    child: false,
    senior: doctor.ageGroup === 'senior',
    skin: doctor.palette.skin,
    skinShade: doctor.palette.skinShade,
    hair: doctor.palette.hair,
    cloth: doctor.palette.coat,
    clothShade: '#e2e8f0',
    shirt: doctor.palette.shirt,
    accent: doctor.palette.accent,
    pants: '#334155',
    bg: doctor.palette.bg,
    glasses: doctor.ageGroup === 'senior' && doctor.id !== 'bishnu',
    hairStyle: doctor.gender === 'female' ? (doctor.ageGroup === 'senior' ? 'bun' : 'long') : 'short'
  };
}

function shade(hex, percent) {
  const n = parseInt(hex.slice(1), 16);
  const amt = Math.round(2.55 * percent);
  const r = Math.min(255, Math.max(0, (n >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 0xff) + amt));
  const b = Math.min(255, Math.max(0, (n & 0xff) + amt));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/* ------------------------------------------------------------------ */
/*  PORTRAIT AVATARS                                                   */
/* ------------------------------------------------------------------ */

function bustMarkup(a) {
  const hairBack = a.female
    ? `<path d="M23 46 Q19 17 50 13 Q81 17 77 46 L84 84 L16 84 Z" fill="${a.hair}"/>`
    : '';
  const hairTop = a.female
    ? `<path d="M28 44 Q26 15 50 13 Q74 15 72 44 Q67 27 56 25 Q47 33 36 26 Q30 31 28 44 Z" fill="${a.hair}"/>`
    : `<path d="M28 42 Q25 16 50 14 Q75 16 72 42 Q68 28 55 26 Q45 31 35 27 Q30 32 28 42 Z" fill="${a.hair}"/>`;
  const bun = a.hairStyle === 'bun' ? `<circle cx="50" cy="12" r="11" fill="${a.hair}"/>` : '';
  const glasses = a.glasses
    ? `<g fill="none" stroke="#1f2937" stroke-width="1.8"><rect x="31" y="36" width="17" height="12" rx="3.5"/><rect x="52" y="36" width="17" height="12" rx="3.5"/><path d="M48 41 H52 M22 41 H31 M69 41 H78"/></g>`
    : '';
  const seniorMarks = a.senior
    ? `<path d="M33 52 Q36 54 39 52 M61 52 Q64 54 67 52" fill="none" stroke="${a.skinShade}" stroke-width="1.4" stroke-linecap="round"/>`
    : '';
  const blush = a.female ? `<circle cx="35" cy="48" r="3.5" fill="#f472b6" opacity=".28"/><circle cx="65" cy="48" r="3.5" fill="#f472b6" opacity=".28"/>` : '';
  return `
    <circle cx="50" cy="50" r="50" fill="${a.bg}"/>
    <circle cx="20" cy="22" r="26" fill="#ffffff" opacity=".28"/>
    ${bun}${hairBack}
    <path d="M8 104 Q11 75 35 69 L65 69 Q89 75 92 104 Z" fill="${a.cloth}"/>
    <path d="M35 69 L50 94 L65 69 Z" fill="${a.shirt || '#0f766e'}"/>
    <path d="M35 69 L31 82 L42 86 Z M65 69 L69 82 L58 86 Z" fill="${a.senior ? '#f1f5f9' : '#e2e8f0'}"/>
    <rect x="43" y="56" width="14" height="17" rx="5" fill="${a.skinShade}"/>
    <ellipse cx="50" cy="43" rx="21" ry="24" fill="${a.skin}"/>
    <circle cx="29" cy="44" r="4.5" fill="${a.skin}"/><circle cx="71" cy="44" r="4.5" fill="${a.skin}"/>
    ${hairTop}
    <path d="M37 42 Q41 39 45 42 M55 42 Q59 39 63 42" fill="none" stroke="${a.hair}" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>
    <ellipse cx="41" cy="43" rx="2.6" ry="3.2" fill="#1f2937"/><ellipse cx="59" cy="43" rx="2.6" ry="3.2" fill="#1f2937"/>
    <circle cx="41.8" cy="42" r=".8" fill="#fff"/><circle cx="59.8" cy="42" r=".8" fill="#fff"/>
    <path d="M50 46 Q48 50 51 50" fill="none" stroke="${a.skinShade}" stroke-width="1.6" stroke-linecap="round"/>
    ${blush}${seniorMarks}
    <path d="M43 54 Q50 59 57 54" fill="none" stroke="#9f4a3f" stroke-width="2" stroke-linecap="round"/>
    ${glasses}`;
}

/** Doctor avatar (uses customImage slot when available, SVG fallback underneath). */
export function renderDoctorAvatarSVG(doctor, options = {}) {
  const a = doctorAppearance(doctor);
  const clip = uid('avclip');
  const cls = options.className ? ` ${escapeHTML(options.className)}` : '';
  const size = options.size || 64;
  const custom = doctor.customImage
    ? `<image href="${escapeHTML(doctor.customImage)}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clip})" onerror="this.remove()"/>`
    : '';
  return `<svg class="avatar-svg${cls}" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="Portrait of ${escapeHTML(doctor.name)}">
    <defs><clipPath id="${clip}"><circle cx="50" cy="50" r="48"/></clipPath></defs>
    <g clip-path="url(#${clip})">${bustMarkup(a)}</g>
    ${custom}
    <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-width="2"/>
  </svg>`;
}

/** Patient portrait for the start screen / sidebar tracker. */
export function renderPatientAvatarSVG(caseData, options = {}) {
  const p = caseData.patient;
  const a = appearanceFromSeed(p.avatarSeed, p.sex, p.age);
  const clip = uid('avclip');
  const size = options.size || 48;
  const cls = options.className ? ` ${escapeHTML(options.className)}` : '';
  return `<svg class="avatar-svg${cls}" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${escapeHTML(p.name)}, ${p.age} years old">
    <defs><clipPath id="${clip}"><circle cx="50" cy="50" r="48"/></clipPath></defs>
    <g clip-path="url(#${clip})">${bustMarkup(a)}</g>
    <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-width="2"/>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/*  PATIENT FIGURE (seated, animated expressions)                      */
/* ------------------------------------------------------------------ */

export function expressionForCase(caseData) {
  const temp = parseFloat(caseData?.vitals?.temp);
  if (Number.isFinite(temp) && temp >= 38) return 'feverish';
  return 'distressed';
}

function expressionMarkup() {
  const eye = '#1f2937';
  return `
    <g class="expr expr-neutral">
      <path d="M-21 253 Q-15 250 -9 253 M9 253 Q15 250 21 253" fill="none" stroke="#3f2d22" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="-15" cy="260" rx="4" ry="4.8" fill="${eye}"/><ellipse cx="15" cy="260" rx="4" ry="4.8" fill="${eye}"/>
      <circle cx="-13.7" cy="258.4" r="1.2" fill="#fff"/><circle cx="16.3" cy="258.4" r="1.2" fill="#fff"/>
      <path d="M-9 283 Q0 286 9 283" fill="none" stroke="#9f4a3f" stroke-width="2.6" stroke-linecap="round"/>
    </g>
    <g class="expr expr-distressed">
      <path d="M-23 249 Q-16 249 -9 254 M23 249 Q16 249 9 254" fill="none" stroke="#3f2d22" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="-15" cy="261" rx="4.4" ry="5.2" fill="${eye}"/><ellipse cx="15" cy="261" rx="4.4" ry="5.2" fill="${eye}"/>
      <circle cx="-13.6" cy="259.2" r="1.3" fill="#fff"/><circle cx="16.4" cy="259.2" r="1.3" fill="#fff"/>
      <path d="M-11 287 Q0 279 11 287" fill="none" stroke="#9f4a3f" stroke-width="2.8" stroke-linecap="round"/>
      <path class="sweat-drop" d="M33 240 Q37 247 33 251 Q29 247 33 240 Z" fill="#38bdf8" opacity=".9"/>
    </g>
    <g class="expr expr-feverish">
      <path d="M-23 249 Q-16 249 -9 253 M23 249 Q16 249 9 253" fill="none" stroke="#3f2d22" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-20 261 Q-15 257 -10 261 M10 261 Q15 257 20 261" fill="none" stroke="${eye}" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="-24" cy="273" rx="7" ry="4.5" fill="#ef4444" opacity=".38"/><ellipse cx="24" cy="273" rx="7" ry="4.5" fill="#ef4444" opacity=".38"/>
      <ellipse cx="0" cy="285" rx="7" ry="5" fill="#9f4a3f"/><ellipse cx="0" cy="286" rx="4" ry="2.2" fill="#fca5a5"/>
      <path class="sweat-drop" d="M32 238 Q36 246 32 250 Q28 246 32 238 Z" fill="#38bdf8"/>
      <path class="sweat-drop drop-2" d="M-36 246 Q-32 253 -36 257 Q-40 253 -36 246 Z" fill="#38bdf8"/>
    </g>
    <g class="expr expr-relieved">
      <path d="M-22 247 Q-15 243 -8 247 M8 247 Q15 243 22 247" fill="none" stroke="#3f2d22" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M-22 262 Q-15 254 -8 262 M8 262 Q15 254 22 262" fill="none" stroke="${eye}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M-12 281 Q0 293 12 281" fill="none" stroke="#9f4a3f" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="-25" cy="273" r="5" fill="#f472b6" opacity=".35"/><circle cx="25" cy="273" r="5" fill="#f472b6" opacity=".35"/>
    </g>`;
}

/**
 * Seated patient figure, anchored at local origin around x=0 with feet at y=535.
 * Wrap is positioned by the scene at the patient chair.
 */
export function patientFigure(caseData) {
  const p = caseData.patient;
  const a = appearanceFromSeed(p.avatarSeed, p.sex, p.age);
  const expr = expressionForCase(caseData);
  const scale = a.child ? 0.74 : 1;
  const hairBack = a.female
    ? `<path d="M-42 266 Q-46 222 0 216 Q46 222 42 266 L48 318 Q20 332 0 326 Q-20 332 -48 318 Z" fill="${a.hair}"/>`
    : '';
  const hairTop = a.female
    ? `<path d="M-39 257 Q-40 218 0 214 Q40 218 39 257 Q30 233 12 230 Q-2 242 -20 232 Q-32 238 -39 257 Z" fill="${a.hair}"/>`
    : `<path d="M-39 256 Q-38 217 0 214 Q38 217 39 256 Q33 234 14 230 Q0 238 -16 231 Q-33 235 -39 256 Z" fill="${a.hair}"/>`;
  const bun = a.hairStyle === 'bun' ? `<circle cx="0" cy="209" r="15" fill="${a.hair}"/>` : '';
  const glasses = a.glasses
    ? `<g fill="none" stroke="#1f2937" stroke-width="2.6"><rect x="-29" y="250" width="25" height="19" rx="6"/><rect x="4" y="250" width="25" height="19" rx="6"/><path d="M-4 258 H4 M-29 258 H-40 M29 258 H40"/></g>`
    : '';
  return `
  <g transform="translate(862 535) scale(${scale}) translate(0 -535)">
    <g class="patient-figure entering" data-expr="${expr}" style="--cloth:${a.cloth};--cloth-shade:${a.clothShade};--skin:${a.skin};--skin-shade:${a.skinShade};--pants:${a.pants};--hair:${a.hair}">
      <ellipse cx="0" cy="537" rx="76" ry="9" fill="#0f172a" opacity=".12"/>
      <rect x="-36" y="428" width="30" height="94" rx="13" fill="var(--pants)"/>
      <rect x="6" y="428" width="30" height="94" rx="13" fill="var(--pants)"/>
      <path d="M-42 516 h34 q10 0 10 11 h-44 q-6 -8 0 -11 Z" fill="#1f2937"/>
      <path d="M8 516 h34 q10 0 10 11 h-44 q-6 -8 0 -11 Z" fill="#1f2937"/>
      ${bun}${hairBack}
      <path d="M-50 336 Q-49 304 -22 296 L22 296 Q49 304 50 336 L43 444 Q0 454 -43 444 Z" fill="var(--cloth)"/>
      <path d="M-17 296 L0 332 L17 296 Q0 306 -17 296 Z" fill="var(--cloth-shade)"/>
      <path d="M-47 324 Q-67 360 -50 412 Q-40 432 -24 430" fill="none" stroke="var(--cloth)" stroke-width="23" stroke-linecap="round"/>
      <path d="M47 324 Q67 360 50 412 Q40 432 24 430" fill="none" stroke="var(--cloth)" stroke-width="23" stroke-linecap="round"/>
      <circle cx="-21" cy="431" r="10" fill="var(--skin)"/><circle cx="21" cy="431" r="10" fill="var(--skin)"/>
      <rect x="-11" y="278" width="22" height="24" rx="8" fill="var(--skin-shade)"/>
      <ellipse cx="0" cy="260" rx="37" ry="39" fill="var(--skin)"/>
      <circle cx="-38" cy="262" r="8" fill="var(--skin)"/><circle cx="38" cy="262" r="8" fill="var(--skin)"/>
      ${hairTop}
      ${expressionMarkup()}
      ${glasses}
    </g>
  </g>`;
}

/* ------------------------------------------------------------------ */
/*  CLINIC SCENE                                                       */
/* ------------------------------------------------------------------ */

const KEY_ROWS = [
  { y: 372, keys: 9, x: 500 },
  { y: 384, keys: 8, x: 506 },
  { y: 396, keys: 7, x: 515 }
];

function keyboardMarkup() {
  let keys = '';
  let n = 0;
  for (const row of KEY_ROWS) {
    const w = 11;
    const gap = 3;
    for (let i = 0; i < row.keys; i++) {
      keys += `<rect class="key key-${n % 4}" x="${row.x + i * (w + gap)}" y="${row.y}" width="${w}" height="9" rx="2" fill="#e2e8f0"/>`;
      n++;
    }
  }
  return `<g class="keyboard">
    <rect x="470" y="364" width="160" height="48" rx="9" fill="#334155"/>
    <rect x="474" y="368" width="152" height="40" rx="6" fill="#1e293b"/>
    ${keys}
    <rect x="530" y="396" width="46" height="8" rx="3" fill="#94a3b8"/>
  </g>`;
}

function doctorFigureMarkup(doctor) {
  const a = doctorAppearance(doctor);
  const glasses = a.glasses
    ? `<g fill="none" stroke="#1f2937" stroke-width="3"><rect x="-30" y="163" width="26" height="20" rx="6"/><rect x="4" y="163" width="26" height="20" rx="6"/><path d="M-4 172 H4 M-30 172 H-43 M30 172 H43"/></g>`
    : '';
  const hairBack = a.female
    ? `<path d="M-45 182 Q-52 128 0 120 Q52 128 45 182 L54 244 Q24 258 0 252 Q-24 258 -54 244 Z" fill="${a.hair}"/>`
    : '';
  const hairTop = a.female
    ? `<path d="M-43 172 Q-44 122 0 118 Q44 122 43 172 Q34 144 14 140 Q-2 154 -22 142 Q-36 148 -43 172 Z" fill="${a.hair}"/>`
    : `<path d="M-43 170 Q-42 122 0 118 Q42 122 43 170 Q37 142 16 138 Q0 148 -18 139 Q-37 143 -43 170 Z" fill="${a.hair}"/>`;
  const bun = a.hairStyle === 'bun' ? `<circle cx="0" cy="113" r="18" fill="${a.hair}"/>` : '';
  const steth = `<g class="stethoscope" fill="none" stroke="#0f172a" stroke-width="5" stroke-linecap="round">
      <path d="M-30 246 C-44 292 -52 322 -28 340"/>
      <path d="M30 246 C44 292 52 322 28 340"/>
      <path d="M-28 340 Q0 364 28 340" stroke="#475569" stroke-width="4"/>
      <circle cx="0" cy="352" r="13" fill="#cbd5e1" stroke="#475569" stroke-width="4"/>
      <circle cx="0" cy="352" r="5" fill="#64748b" stroke="none"/>
    </g>`;
  return `
  <g class="doc-chair" transform="translate(360 0)">
    <rect x="-122" y="188" width="244" height="300" rx="42" fill="#155e63"/>
    <rect x="-106" y="204" width="212" height="270" rx="34" fill="#1f7a80"/>
    <rect x="-92" y="220" width="184" height="100" rx="26" fill="#2a8f95" opacity=".55"/>
  </g>
  <g class="doctor doc-breathe" transform="translate(360 0)">
    <g class="doc-breathe-inner">
    ${bun}${hairBack}
    <path d="M-100 306 Q-94 252 -42 240 L42 240 Q94 252 100 306 L112 430 L-112 430 Z" fill="${a.cloth}"/>
    <path d="M-100 306 Q-94 252 -42 240 L-18 242 L-34 312 L-46 430 L-112 430 Z" fill="#eef2f6"/>
    <path d="M-24 242 L0 300 L24 242 Z" fill="${a.shirt}"/>
    <path d="M-24 242 L-42 252 L-10 318 L0 300 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
    <path d="M24 242 L42 252 L10 318 L0 300 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
    <rect x="-18" y="206" width="36" height="42" rx="12" fill="${a.skinShade}"/>
    <ellipse cx="0" cy="176" rx="42" ry="45" fill="${a.skin}"/>
    <circle cx="-43" cy="180" r="9" fill="${a.skin}"/><circle cx="43" cy="180" r="9" fill="${a.skin}"/>
    ${hairTop}
    <path d="M-31 157 Q-21 151 -11 157 M11 157 Q21 151 31 157" fill="none" stroke="${a.hair}" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>
    <g class="doc-eyes">
      <ellipse cx="-17" cy="176" rx="5.5" ry="6.6" fill="#1f2937"/><ellipse cx="17" cy="176" rx="5.5" ry="6.6" fill="#1f2937"/>
      <circle cx="-15.5" cy="174" r="1.7" fill="#fff"/><circle cx="18.5" cy="174" r="1.7" fill="#fff"/>
    </g>
    <path d="M0 180 Q-4 191 3 192" fill="none" stroke="${a.skinShade}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-12 199 Q0 208 12 199" fill="none" stroke="#9f4a3f" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="-27" cy="191" r="6" fill="#f472b6" opacity=".22"/><circle cx="27" cy="191" r="6" fill="#f472b6" opacity=".22"/>
    ${glasses}
    ${steth}
    <rect x="-26" y="310" width="52" height="26" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
    <path d="M-10 318 h20 M-10 326 h12" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
    </g>
  </g>`;
}

function doctorArmsMarkup() {
  return `
  <g class="doctor doc-arms" transform="translate(360 0)">
    <g class="arms-inner">
    <!-- Writing arm -->
    <g class="arm arm-write">
      <path d="M-86 286 Q-132 322 -122 350 Q-108 374 -66 386" fill="none" stroke="#ffffff" stroke-width="30" stroke-linecap="round"/>
      <path d="M-86 286 Q-132 322 -122 350 Q-108 374 -66 386" fill="none" stroke="#e2e8f0" stroke-width="30" stroke-linecap="round" opacity=".35" transform="translate(2 4)"/>
      <path d="M-86 286 Q-132 322 -122 350 Q-108 374 -66 386" fill="none" stroke="#ffffff" stroke-width="28" stroke-linecap="round"/>
      <circle cx="-64" cy="387" r="12" fill="#c98e67"/>
      <path d="M-72 384 L-42 398" stroke="#1d4ed8" stroke-width="5" stroke-linecap="round"/>
      <path d="M-72 384 L-76 382" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>
    </g>
    <!-- Typing arm -->
    <g class="arm arm-type">
      <path d="M86 286 Q136 316 142 344 Q144 364 172 378" fill="none" stroke="#ffffff" stroke-width="30" stroke-linecap="round"/>
      <path d="M86 286 Q136 316 142 344 Q144 364 172 378" fill="none" stroke="#e2e8f0" stroke-width="30" stroke-linecap="round" opacity=".35" transform="translate(2 4)"/>
      <path d="M86 286 Q136 316 142 344 Q144 364 172 378" fill="none" stroke="#ffffff" stroke-width="28" stroke-linecap="round"/>
      <ellipse cx="177" cy="381" rx="14" ry="10" fill="#c98e67"/>
      <path d="M168 376 q6 -4 12 0 M166 382 q7 -4 14 0 M170 387 q6 -3 11 0" fill="none" stroke="#a06a47" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    </g>
  </g>`;
}

function windowMarkup() {
  return `<g class="clinic-window">
    <rect x="52" y="58" width="190" height="178" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="5"/>
    <clipPath id="winClip"><rect x="62" y="68" width="170" height="158" rx="8"/></clipPath>
    <g clip-path="url(#winClip)">
      <rect x="62" y="68" width="170" height="158" fill="url(#skyGrad)"/>
      <circle cx="195" cy="105" r="19" fill="#fde68a" opacity=".95"/>
      <g class="cloud cloud-1"><ellipse cx="100" cy="112" rx="26" ry="11" fill="#fff" opacity=".85"/><ellipse cx="120" cy="105" rx="20" ry="12" fill="#fff" opacity=".85"/></g>
      <g class="cloud cloud-2"><ellipse cx="175" cy="142" rx="24" ry="9" fill="#fff" opacity=".7"/><ellipse cx="196" cy="136" rx="16" ry="10" fill="#fff" opacity=".7"/></g>
      <path d="M62 196 L98 158 L128 190 L160 150 L196 186 L232 164 L232 226 L62 226 Z" fill="#99d5c9"/>
      <path d="M62 214 Q110 196 160 208 Q196 216 232 202 L232 226 L62 226 Z" fill="#5fb3a6"/>
      <rect x="96" y="174" width="16" height="30" fill="#e2f1ee" opacity=".7"/><rect x="118" y="166" width="12" height="36" fill="#cfe9e4" opacity=".7"/>
      <rect x="170" y="176" width="18" height="30" fill="#e2f1ee" opacity=".7"/>
    </g>
    <path d="M147 68 V226 M62 147 H232" stroke="#f8fafc" stroke-width="5"/>
    <rect x="42" y="236" width="210" height="12" rx="4" fill="#e2e8f0"/>
    <!-- Windowsill plant -->
    <g class="plant">
      <path d="M92 236 l6 -22 h30 l6 22 Z" fill="#c2410c"/>
      <path d="M112 216 Q106 186 94 178 M113 216 Q114 184 126 170 M114 214 Q126 194 140 190" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="92" cy="176" rx="11" ry="6" fill="#22c55e" transform="rotate(-28 92 176)"/>
      <ellipse cx="128" cy="168" rx="12" ry="6" fill="#16a34a" transform="rotate(24 128 168)"/>
      <ellipse cx="142" cy="188" rx="11" ry="6" fill="#22c55e" transform="rotate(12 142 188)"/>
    </g>
  </g>`;
}

function wallDecorMarkup(doctor) {
  const a = doctorAppearance(doctor);
  const custom = doctor.customImage
    ? `<image href="${escapeHTML(doctor.customImage)}" x="676" y="64" width="78" height="94" preserveAspectRatio="xMidYMid slice" clip-path="url(#frameClip)" onerror="this.remove()"/>`
    : '';
  return `
  <g class="wall-clock" transform="translate(528 96)">
    <circle r="37" fill="#ffffff" stroke="#0f766e" stroke-width="6"/>
    <circle r="29" fill="#f8fafc"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const ang = (i * 30 * Math.PI) / 180;
      return `<circle cx="${(Math.sin(ang) * 24).toFixed(1)}" cy="${(-Math.cos(ang) * 24).toFixed(1)}" r="${i % 3 === 0 ? 2 : 1.1}" fill="#0f766e"/>`;
    }).join('')}
    <line class="clock-hour" x1="0" y1="4" x2="0" y2="-12" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
    <line class="clock-minute" x1="0" y1="4" x2="0" y2="-20" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>
    <line class="clock-second" x1="0" y1="4" x2="0" y2="-22" stroke="#ef4444" stroke-width="1.5" stroke-linecap="round"/>
    <circle r="3.2" fill="#ef4444"/>
  </g>
  <g class="wall-frame">
    <rect x="664" y="52" width="102" height="118" rx="8" fill="#b45309"/>
    <rect x="672" y="60" width="86" height="102" rx="4" fill="${a.bg}"/>
    <g transform="translate(715 111) scale(.62) translate(-50 -50)">${bustMarkup(a)}</g>
    ${custom}
    <defs><clipPath id="frameClip"><rect x="676" y="64" width="78" height="94" rx="2"/></clipPath></defs>
    <text x="715" y="182" text-anchor="middle" class="svg-plaque">${escapeHTML(shortName(doctor.name))}</text>
  </g>
  <g class="certificate" transform="translate(42 262) rotate(-2)">
    <rect width="112" height="82" rx="6" fill="#fffdf5" stroke="#d6c7a1" stroke-width="2"/>
    <rect x="8" y="8" width="96" height="66" rx="3" fill="none" stroke="#e7dcc0" stroke-width="1.5"/>
    <text x="56" y="28" text-anchor="middle" class="svg-cert-title">DIPLOMA</text>
    <path d="M20 42 h72 M28 52 h56 M34 62 h44" stroke="#c9b98f" stroke-width="3" stroke-linecap="round"/>
    <circle cx="86" cy="62" r="8" fill="#f59e0b" opacity=".85"/>
  </g>
  <g class="shelf" transform="translate(812 150)">
    <rect x="0" y="0" width="150" height="10" rx="4" fill="#b45309"/>
    <rect x="10" y="-26" width="14" height="26" rx="2" fill="#0f766e"/><rect x="26" y="-34" width="12" height="34" rx="2" fill="#be185d"/>
    <rect x="40" y="-22" width="15" height="22" rx="2" fill="#1d4ed8"/>
    <path d="M112 -2 q-18 -18 -4 -36 q10 8 4 36 Z" fill="#16a34a"/><path d="M112 -2 q18 -20 6 -38 q-8 12 -6 38 Z" fill="#22c55e"/>
    <path d="M86 -2 h28 v-16 q-14 -6 -28 0 Z" fill="#d97706"/>
  </g>`;
}

function shortName(name = '') {
  const clean = name.replace(/^Dr\.?\s*/i, '').trim();
  return clean.length > 18 ? `${clean.slice(0, 17)}…` : clean;
}

/** Full clinic scene SVG. Patient figure is injected into #patientLayer by app.js. */
export function renderClinicScene(doctor) {
  return `<svg class="scene-svg" viewBox="0 0 1000 580" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Consultation room with ${escapeHTML(doctor.name)} seated at a desk">
    <defs>
      <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#e9f7f4"/><stop offset="100%" stop-color="#cfe8e2"/>
      </linearGradient>
      <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#d8c7b2"/><stop offset="100%" stop-color="#b59d82"/>
      </linearGradient>
      <linearGradient id="deskGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#d79a5b"/><stop offset="100%" stop-color="#b97a3c"/>
      </linearGradient>
      <linearGradient id="deskFront" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#9a5f2c"/><stop offset="100%" stop-color="#7c4a20"/>
      </linearGradient>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#e0f2fe"/>
      </linearGradient>
      <linearGradient id="screenGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0b3b4a"/><stop offset="100%" stop-color="#0f766e"/>
      </linearGradient>
      <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fef9c3" stop-opacity=".85"/><stop offset="100%" stop-color="#fef9c3" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- Room -->
    <rect x="0" y="0" width="1000" height="500" fill="url(#wallGrad)"/>
    <rect x="0" y="500" width="1000" height="80" fill="url(#floorGrad)"/>
    <path d="M0 500 H1000" stroke="#8a7259" stroke-width="4"/>
    <path d="M0 524 H1000 M0 550 H1000" stroke="#a58a6d" stroke-width="1.5" opacity=".55"/>
    <rect x="0" y="0" width="1000" height="16" fill="#0f766e" opacity=".12"/>
    <circle cx="880" cy="70" r="170" fill="url(#lampGlow)" opacity=".55"/>

    ${windowMarkup()}
    ${wallDecorMarkup(doctor)}

    <!-- Patient chair -->
    <g class="patient-chair">
      <rect x="794" y="246" width="136" height="196" rx="28" fill="#155e63"/>
      <rect x="806" y="258" width="112" height="164" rx="20" fill="#1f7a80"/>
      <rect x="818" y="272" width="88" height="70" rx="16" fill="#2a8f95" opacity=".55"/>
      <rect x="788" y="424" width="148" height="26" rx="11" fill="#134e4a"/>
      <rect x="800" y="450" width="10" height="86" rx="4" fill="#334155"/>
      <rect x="914" y="450" width="10" height="86" rx="4" fill="#334155"/>
      <rect x="798" y="532" width="128" height="8" rx="4" fill="#1e293b" opacity=".25"/>
      <rect x="776" y="300" width="12" height="126" rx="6" fill="#134e4a"/>
    </g>
    <g id="patientLayer"></g>

    <!-- Doctor (body) -->
    ${doctorFigureMarkup(doctor)}

    <!-- Desk -->
    <g class="desk">
      <rect x="60" y="414" width="700" height="146" fill="url(#deskFront)"/>
      <path d="M60 414 H760 V428 H60 Z" fill="#000" opacity=".12"/>
      <rect x="88" y="446" width="266" height="92" rx="8" fill="#8a5324" stroke="#6b3f1a" stroke-width="3"/>
      <rect x="382" y="446" width="350" height="92" rx="8" fill="#8a5324" stroke="#6b3f1a" stroke-width="3"/>
      <rect x="200" y="486" width="44" height="9" rx="4.5" fill="#f1c27d"/><rect x="540" y="486" width="44" height="9" rx="4.5" fill="#f1c27d"/>
      <polygon points="100,352 720,352 760,414 60,414" fill="url(#deskGrad)"/>
      <polygon points="100,352 720,352 726,360 94,360" fill="#f0b877" opacity=".7"/>
      <text x="410" y="544" text-anchor="middle" class="desk-nameplate">${escapeHTML(doctor.name)}</text>
    </g>

    ${doctorArmsMarkup()}

    <!-- Desktop items -->
    <g class="desktop-items">
      <!-- Notepad -->
      <g class="notepad">
        <polygon points="150,384 300,384 306,404 144,404" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <polygon points="150,384 166,366 306,366 300,384" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
        <rect x="160" y="386" width="12" height="24" rx="3" fill="#0f766e" transform="rotate(-2 160 386)" opacity=".0"/>
        <g stroke="#64748b" stroke-width="2.4" stroke-linecap="round">
          <line class="ink-line ink-1" x1="180" y1="375" x2="286" y2="375"/>
          <line class="ink-line ink-2" x1="178" y1="383" x2="270" y2="383"/>
          <line class="ink-line ink-3" x1="176" y1="391" x2="292" y2="391"/>
          <line class="ink-line ink-4" x1="174" y1="399" x2="250" y2="399"/>
        </g>
        <line x1="168" y1="368" x2="162" y2="356" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round" class="notepad-pen"/>
      </g>

      <!-- Pen holder -->
      <g class="pen-cup" transform="translate(328 366)">
        <rect x="0" y="6" width="24" height="32" rx="5" fill="#0f766e"/>
        <path d="M6 6 V-10 M12 6 V-14 M18 6 V-8" stroke="#f59e0b" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M12 6 V-14" stroke="#ef4444" stroke-width="3.4" stroke-linecap="round"/>
      </g>

      <!-- Mug -->
      <g class="mug" transform="translate(366 378)">
        <path class="steam steam-1" d="M10 -6 q-6 -10 0 -20 q6 -10 0 -18" fill="none" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>
        <path class="steam steam-2" d="M22 -6 q-6 -10 0 -20 q6 -10 0 -18" fill="none" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>
        <rect x="0" y="0" width="34" height="34" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <path d="M34 8 q15 2 0 18" fill="none" stroke="#cbd5e1" stroke-width="5"/>
        <path d="M6 14 h22" stroke="#0f766e" stroke-width="4" stroke-linecap="round" opacity=".75"/>
      </g>

      <!-- Monitor -->
      <g class="monitor">
        <rect x="572" y="322" width="92" height="26" rx="6" fill="#1e293b"/>
        <rect x="608" y="342" width="20" height="14" fill="#334155"/>
        <rect x="554" y="250" width="132" height="94" rx="10" fill="#0f172a"/>
        <rect x="562" y="258" width="116" height="72" rx="5" fill="url(#screenGrad)"/>
        <text x="570" y="273" class="monitor-label">PATIENT VITALS</text>
        <polyline class="ekg-line" points="566,304 588,304 595,288 603,316 611,296 618,304 632,304 640,292 648,310 654,304 672,304" fill="none" stroke="#5eead4" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
        <rect x="570" y="315" width="34" height="5" rx="2.5" fill="#99f6e4" opacity=".6"/>
        <rect x="610" y="315" width="22" height="5" rx="2.5" fill="#5eead4" opacity=".45"/>
        <circle class="monitor-led" cx="676" cy="342" r="3" fill="#34d399"/>
      </g>

      ${keyboardMarkup()}

      <!-- Stethoscope resting on desk -->
      <g class="desk-steth" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round">
        <path d="M86 398 Q100 382 126 388 Q146 392 156 402 Q134 412 108 408 Q90 406 86 398 Z" stroke="#475569" stroke-width="3"/>
        <circle cx="152" cy="402" r="7" fill="#cbd5e1" stroke="#475569" stroke-width="3"/>
      </g>
    </g>

    <!-- soft foreground shadow -->
    <rect x="0" y="556" width="1000" height="24" fill="#0f172a" opacity=".06"/>
  </svg>`;
}
