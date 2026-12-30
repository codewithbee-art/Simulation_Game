// Dr. Bishnu's Clinic — main state machine, scoring and timer loop.
// 100% data-driven from js/data/cases.json + js/data/doctors.js.

import { DOCTORS } from './data/doctors.js';
import * as Renderer from './renderer.js';
import { ClinicAudio } from './audio.js';
import { extractDiagnosisLabel } from './diagnosis.js';
import {
  translate,
  normalizeLanguage,
  localizeSpecialty,
  localizeDifficulty,
  localizeSex,
  localizeFrequency,
  localizeMealTiming,
  localizeDuration,
  localizeWarning,
  localizeStatus,
  getCaseDialogue,
  getCasePearl
} from './data/i18n.js';

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const FREQUENCIES = ['Once daily', 'Twice daily', 'Three times daily', 'Every 6 hours as needed', 'Single stat dose'];
const MEAL_TIMINGS = ['Before food / Empty stomach', 'With or after food', 'Regardless of meals'];
const DURATIONS = ['Single dose', '3 days', '5 days', '7 days', '14 days', 'Ongoing / Refer to ER'];

const WARNING_LIBRARY = [
  'Strictly avoid alcohol',
  'Avoid excessive alcohol',
  'Avoid NSAIDs/Aspirin',
  'Complete full course even if feeling better',
  'Avoid driving/operating machinery',
  'Do not drive or operate machinery if drowsy',
  'Increase fluid intake',
  'Increase fluid and dietary fiber intake',
  'Avoid dairy/antacids within 2 hours',
  'Take with food to protect your stomach',
  'Avoid known triggers (smoke, dust, cold air)',
  'Avoid known triggers (stress, poor sleep, skipped meals)',
  'Rinse mouth after inhaler',
  'Avoid smoking while using nicotine replacement',
  'Seek emergency care if symptoms worsen',
  'Monitor blood sugar closely',
  'Avoid lying down within 3 hours of eating',
  'Do not wear contact lenses until cleared',
  'Avoid contact with eyes',
  'Avoid strenuous activity until reviewed',
  'Rest the affected area and avoid heavy strain',
  'Do not stop therapy without medical advice',
  'Report unexplained muscle pain or weakness',
  'Avoid spicy/sour/fried foods (Apathya)',
  'Avoid cold/fried foods (Apathya)',
  'Avoid spicy, acidic, or very hot foods',
  'Avoid straining during bowel movements',
  'Avoid excessive sun exposure and wear sunscreen',
  'Apply thinly to affected areas only',
  'Wash hands before and after applying',
  'Take on an empty stomach with warm water',
  'Avoid day-time sleeping and suppression of natural urges'
];

const WARNING_DISTRACTORS = {
  'Infectious Disease': [
    'Strictly avoid alcohol', 'Avoid NSAIDs/Aspirin', 'Avoid dairy/antacids within 2 hours',
    'Complete full course even if feeling better', 'Avoid driving/operating machinery',
    'Rinse mouth after inhaler', 'Wash hands before and after applying', 'Avoid contact with eyes',
    'Take with food to protect your stomach', 'Avoid excessive sun exposure and wear sunscreen'
  ],
  'ENT / Primary Care': [
    'Avoid dairy/antacids within 2 hours', 'Avoid driving/operating machinery', 'Strictly avoid alcohol',
    'Seek emergency care if symptoms worsen', 'Monitor blood sugar closely',
    'Avoid contact with eyes', 'Apply thinly to affected areas only', 'Wash hands before and after applying',
    'Avoid excessive sun exposure and wear sunscreen', 'Avoid smoking while using nicotine replacement',
    'Rinse mouth after inhaler', 'Rest the affected area and avoid heavy strain',
    'Do not drive or operate machinery if drowsy', 'Avoid spicy, acidic, or very hot foods',
    'Take with food to protect your stomach', 'Avoid excessive alcohol'
  ],
  'Gastroenterology': [
    'Avoid driving/operating machinery', 'Complete full course even if feeling better', 'Avoid dairy/antacids within 2 hours',
    'Increase fluid intake', 'Avoid strenuous activity until reviewed',
    'Increase fluid and dietary fiber intake', 'Avoid spicy, acidic, or very hot foods',
    'Avoid straining during bowel movements', 'Take with food to protect your stomach', 'Avoid excessive alcohol'
  ],
  'General Practice': [
    'Avoid dairy/antacids within 2 hours', 'Avoid strenuous activity until reviewed', 'Complete full course even if feeling better',
    'Monitor blood sugar closely', 'Rinse mouth after inhaler',
    'Do not wear contact lenses until cleared', 'Avoid contact with eyes', 'Apply thinly to affected areas only',
    'Wash hands before and after applying', 'Avoid smoking while using nicotine replacement',
    'Avoid excessive sun exposure and wear sunscreen', 'Avoid spicy, acidic, or very hot foods',
    'Avoid straining during bowel movements', 'Do not drive or operate machinery if drowsy',
    'Report unexplained muscle pain or weakness', 'Rest the affected area and avoid heavy strain',
    'Take with food to protect your stomach', 'Avoid excessive alcohol', 'Increase fluid and dietary fiber intake'
  ],
  'Hematology': [
    'Strictly avoid alcohol', 'Avoid driving/operating machinery', 'Avoid NSAIDs/Aspirin',
    'Seek emergency care if symptoms worsen', 'Avoid dairy/antacids within 2 hours',
    'Avoid straining during bowel movements', 'Report unexplained muscle pain or weakness',
    'Do not drive or operate machinery if drowsy', 'Take with food to protect your stomach'
  ],
  'Pediatrics': [
    'Strictly avoid alcohol', 'Avoid driving/operating machinery', 'Avoid dairy/antacids within 2 hours',
    'Complete full course even if feeling better', 'Avoid lying down within 3 hours of eating',
    'Wash hands before and after applying', 'Avoid excessive sun exposure and wear sunscreen',
    'Rest the affected area and avoid heavy strain', 'Increase fluid and dietary fiber intake',
    'Take with food to protect your stomach', 'Rinse mouth after inhaler'
  ],
  'Cardiology': [
    'Strictly avoid alcohol', 'Avoid dairy/antacids within 2 hours', 'Complete full course even if feeling better',
    'Avoid known triggers (smoke, dust, cold air)', 'Avoid driving/operating machinery',
    'Avoid excessive alcohol', 'Avoid straining during bowel movements', 'Take with food to protect your stomach',
    'Report unexplained muscle pain or weakness', 'Avoid smoking while using nicotine replacement',
    'Do not drive or operate machinery if drowsy', 'Rinse mouth after inhaler'
  ],
  'Endocrinology': [
    'Strictly avoid alcohol', 'Avoid NSAIDs/Aspirin', 'Complete full course even if feeling better',
    'Increase fluid intake', 'Avoid driving/operating machinery',
    'Do not drive or operate machinery if drowsy', 'Report unexplained muscle pain or weakness',
    'Avoid excessive alcohol', 'Increase fluid and dietary fiber intake'
  ],
  'Ayurveda': [
    'Take on an empty stomach with warm water', 'Avoid day-time sleeping and suppression of natural urges',
    'Strictly avoid alcohol', 'Avoid dairy/antacids within 2 hours', 'Complete full course even if feeling better',
    'Avoid excessive alcohol', 'Avoid contact with eyes', 'Apply thinly to affected areas only',
    'Avoid excessive sun exposure and wear sunscreen', 'Avoid spicy, acidic, or very hot foods',
    'Rest the affected area and avoid heavy strain', 'Take with food to protect your stomach'
  ],
  default: [
    'Strictly avoid alcohol', 'Avoid NSAIDs/Aspirin', 'Avoid driving/operating machinery',
    'Avoid dairy/antacids within 2 hours', 'Complete full course even if feeling better',
    'Rinse mouth after inhaler', 'Avoid contact with eyes', 'Take with food to protect your stomach'
  ]
};

const TICK_MS = 4000; // Plan Section 6: one treatment day = 4 s of real time
const TICK_POLL_MS = 500; // timer loop resolution (each entry is anchored to its own prescription time)
const START_REPUTATION = 50;
const START_FUNDS = 500;

const CAREER_RANKS = [
  { key: 'Medical Intern', minCured: 0, cls: 'career-rank-1' },
  { key: 'Junior Resident', minCured: 5, cls: 'career-rank-2' },
  { key: 'Senior Resident', minCured: 20, cls: 'career-rank-3' },
  { key: 'Consultant Physician', minCured: 50, cls: 'career-rank-4' },
  { key: 'Chief of Medicine', minCured: 100, cls: 'career-rank-5' }
];

const PROFILE_STORAGE_KEY = 'drbishnu_clinic_profile_v1';
const LEADERBOARD_STORAGE_KEY = 'drbishnu_clinic_leaderboard_v1';
const LEADERBOARD_ENDPOINT = (typeof window !== 'undefined' && window.CLINIC_LEADERBOARD_ENDPOINT) || 'api/leaderboard';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RECOVERY_CODE_RE = /^DR-[A-Z0-9]{4}$/;
const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const STATUS_META = {
  improving: { badge: 'Improving', full: 'Improving', icon: '✔', resultTitle: 'Patient Improving' },
  worsening: { badge: 'Worsening', full: 'Adverse Reaction / Worsening', icon: '⚠', resultTitle: 'Adverse Reaction / Worsening' },
  critical: { badge: 'Critical', full: 'Critical / Fatal', icon: '✖', resultTitle: 'Critical / Fatal Outcome' }
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const $id = (id) => document.getElementById(id);
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function escapeRegExp(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function ageGroupOf(age) {
  if (age < 13) return 'child';
  if (age >= 60) return 'senior';
  return 'adult';
}

function durationToDays(duration) {
  switch (duration) {
    case 'Single dose': return 1;
    case '3 days': return 3;
    case '5 days': return 5;
    case '7 days': return 7;
    case '14 days': return 14;
    case 'Ongoing / Refer to ER': return 5;
    default: return 5;
  }
}

function formatMoney(n) {
  const v = Math.round(n);
  const currency = state.lang === 'ne' ? 'रु.' : 'Rs.';
  const amount = `${currency} ${Math.abs(v).toLocaleString('en-US')}`;
  return v < 0 ? `-${amount}` : amount;
}

function t(key, vars) {
  return translate(state.lang, key, vars);
}

/** Clean bilingual working-diagnosis label for a case (see js/diagnosis.js). */
function getDiagnosisLabel(caseData, lang = state.lang) {
  return extractDiagnosisLabel(caseData, normalizeLanguage(lang));
}

/* ------------------------------------------------------------------ */
/*  State                                                              */
/* ------------------------------------------------------------------ */

const state = {
  lang: 'en',
  cases: [],
  doctorNames: Object.fromEntries(DOCTORS.map((d) => [d.id, d.name])),
  selectedDoctorId: DOCTORS[0].id,
  specialty: 'ALL',
  doctor: null,
  filteredCases: [],
  bag: [],
  lastCaseId: null,
  reputation: START_REPUTATION,
  funds: START_FUNDS,
  cured: 0,
  complications: 0,
  fatalities: 0,
  consultCount: 0,
  tracker: [],
  history: [],
  current: null,
  over: false,
  speechToken: 0,
  trackerSeq: 0,
  audioMuted: false,
  tickerId: null,
  pauseTimeout: null,
  pauseInterval: null,
  pauseEnd: 0,
  reviewTimeout: null,
  toastTimeout: null,
  chartCloseTimer: null,
  chartOpen: false,
  chartHistoryPushed: false,
  patientLayer: null,
  audio: null,
  pauseKind: 'next',
  lastResult: null,
  openPearlId: null,
  reviewReason: null,
  reviewKind: 'quit',
  loadError: null,
  profile: null,
  profileModalOpen: false,
  profileTab: 'profile',
  lastProfileFocus: null,
  shiftCareerCounted: false,
  leaderboard: { top: [], rank: null, entry: null, source: '', loaded: false, loading: false }
};

const L = {
  specialty: (v) => localizeSpecialty(v, state.lang),
  difficulty: (v) => localizeDifficulty(v, state.lang),
  sex: (v) => localizeSex(v, state.lang),
  freq: (v) => localizeFrequency(v, state.lang),
  meal: (v) => localizeMealTiming(v, state.lang),
  dur: (v) => localizeDuration(v, state.lang),
  warn: (v) => localizeWarning(v, state.lang),
  status: (status, field) => localizeStatus(status, field, state.lang)
};

const els = {};

/* ------------------------------------------------------------------ */
/*  Init + DOM cache                                                   */
/* ------------------------------------------------------------------ */

const ELEMENT_IDS = [
  'screen-start', 'screen-clinic', 'screen-review',
  'doctorRoster', 'selectedDoctorPreview', 'specialtyFilter', 'filterHint', 'startBtn', 'rosterCount',
  'hudWho', 'hudAvatar', 'hudDocName', 'hudRank', 'repValue', 'repBar', 'repFill', 'fundsValue', 'curedValue', 'compValue', 'fatValue', 'muteBtn', 'quitBtn',
  'clinicStage', 'sceneContainer', 'caseChip', 'caseSpecialty', 'caseDifficulty', 'pauseBanner', 'pauseText',
  'speechArea', 'speechBubble', 'speechPatientName', 'speakingIndicator', 'dialogueText', 'replayBtn', 'chartToggleBtn',
  'chartDrawer', 'chartBackdrop', 'chartCloseBtn', 'chartCloseBottomBtn', 'chartBody',
  'rxPanel', 'rxLocked', 'rxForm', 'rxPatientChip', 'diagnosisOptions', 'medOptions', 'freqSelect', 'mealSelect', 'durSelect', 'warningOptions', 'rxError', 'prescribeBtn', 'rxResult',
  'trackerList', 'trackerEmpty', 'trackerCount',
  'pearlModal', 'pearlCloseBtn', 'pearlContent',
  'profileModal', 'profileCloseBtn', 'profileTabBtn', 'leaderboardTabBtn', 'profilePanel', 'leaderboardPanel', 'profileModalTitle',
  'startProfileChip', 'restoreToggle', 'restoreForm', 'restoreCodeInput', 'restoreSubmitBtn', 'restoreError',
  'toast',
  'reviewBadge', 'reviewEyebrow', 'reviewTitle', 'reviewReason', 'reviewStats', 'playAgainBtn', 'postmortemSub', 'reviewList'
];

function cacheEls() {
  for (const id of ELEMENT_IDS) els[id] = $id(id);
}

/* ------------------------------------------------------------------ */
/*  Player profile, recovery codes + leaderboard                       */
/* ------------------------------------------------------------------ */

function readStorageJSON(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function writeStorageJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}

function toNonNegInt(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function cleanDoctorName(value, fallback = 'Dr. Bishnu Acharya') {
  const text = String(value === null || value === undefined ? '' : value)
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
  return text || fallback;
}

function normalizeProfile(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const playerId = String(raw.playerId || '').trim().toLowerCase();
  const recoveryCode = String(raw.recoveryCode || '').trim().toUpperCase();
  if (!UUID_RE.test(playerId) || !RECOVERY_CODE_RE.test(recoveryCode)) return null;
  const totalCured = toNonNegInt(raw.totalCured);
  const totalCases = Math.max(totalCured, toNonNegInt(raw.totalCases));
  const correctDiagnoses = Math.min(toNonNegInt(raw.correctDiagnoses), totalCases);
  const bestReputation = clamp(Math.round(Number(raw.bestReputation) || 0), 0, 100);
  const lastReputation = clamp(Math.round(Number(raw.lastReputation) || 0), 0, 100);
  return {
    playerId,
    doctorName: cleanDoctorName(raw.doctorName),
    recoveryCode,
    totalCured,
    totalCases,
    correctDiagnoses,
    shiftsCompleted: toNonNegInt(raw.shiftsCompleted),
    bestReputation: Math.max(bestReputation, lastReputation),
    lastReputation,
    createdAt: Number(raw.createdAt) || Date.now(),
    updatedAt: Number(raw.updatedAt) || Date.now()
  };
}

function profilePayload(profile) {
  return {
    playerId: profile.playerId,
    doctorName: profile.doctorName,
    recoveryCode: profile.recoveryCode,
    totalCured: profile.totalCured,
    totalCases: profile.totalCases,
    correctDiagnoses: profile.correctDiagnoses,
    shiftsCompleted: profile.shiftsCompleted,
    bestReputation: profile.bestReputation,
    lastReputation: profile.lastReputation
  };
}

function generatePlayerId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
}

function generateRecoveryCode() {
  const bytes = new Uint8Array(4);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  let code = 'DR-';
  for (let i = 0; i < 4; i++) code += RECOVERY_ALPHABET[bytes[i] % RECOVERY_ALPHABET.length];
  return code;
}

function doctorWithTitle(name) {
  const clean = String(name || '').trim() || 'Doctor';
  return /^(?:dr\.?|डा\.?)\s/i.test(clean) ? clean : `Dr. ${clean}`;
}

function careerRankFor(profileOrCured) {
  const cured = typeof profileOrCured === 'number'
    ? Math.max(0, profileOrCured)
    : Math.max(0, Number(profileOrCured && profileOrCured.totalCured) || 0);
  let idx = 0;
  for (let i = 0; i < CAREER_RANKS.length; i++) {
    if (cured >= CAREER_RANKS[i].minCured) idx = i;
  }
  const rank = CAREER_RANKS[idx];
  return { index: idx + 1, key: rank.key, title: t(`careerRank.${rank.key}`), cls: rank.cls, minCured: rank.minCured };
}

function nextCareerRank(profile) {
  const cured = Math.max(0, Number(profile && profile.totalCured) || 0);
  for (const rank of CAREER_RANKS) {
    if (cured < rank.minCured) {
      return { key: rank.key, remaining: rank.minCured - cured };
    }
  }
  return null;
}

function loadStoredProfile() {
  return normalizeProfile(readStorageJSON(PROFILE_STORAGE_KEY));
}

function saveProfile() {
  if (!state.profile) return;
  state.profile.updatedAt = Date.now();
  writeStorageJSON(PROFILE_STORAGE_KEY, state.profile);
}

function ensureProfileForShift(doctorName) {
  const name = cleanDoctorName(doctorName);
  let profile = normalizeProfile(state.profile) || loadStoredProfile();
  if (profile) {
    profile.doctorName = name;
  } else {
    const now = Date.now();
    profile = {
      playerId: generatePlayerId(),
      doctorName: name,
      recoveryCode: generateRecoveryCode(),
      totalCured: 0,
      totalCases: 0,
      correctDiagnoses: 0,
      shiftsCompleted: 0,
      bestReputation: 0,
      lastReputation: 0,
      createdAt: now,
      updatedAt: now
    };
  }
  state.profile = profile;
  saveProfile();
  localLeaderboardUpsert(profile);
  state.leaderboard = localLeaderboardSnapshot(profile.playerId);
  updateProfileChips();
  return profile;
}

function localizeDigits(value, lang = state.lang) {
  const text = String(value);
  if (lang !== 'ne') return text;
  return text.replace(/[0-9]/g, (digit) => '०१२३४५६७८९'[Number(digit)]);
}

function profileGlobalRank(fallback) {
  const rank = Number(state.leaderboard && state.leaderboard.rank);
  return Number.isFinite(rank) && rank > 0 ? Math.floor(rank) : fallback;
}

function updateHudRankBadge() {
  const badge = els.hudRank;
  const who = els.hudWho;
  if (!state.profile) {
    if (badge) { badge.hidden = true; badge.textContent = ''; }
    if (who) {
      const label = t('profile.chipAria');
      who.setAttribute('aria-label', label);
      who.title = label;
    }
    return;
  }
  const rank = careerRankFor(state.profile);
  const globalRank = profileGlobalRank(rank.index);
  const displayRank = localizeDigits(globalRank);
  const name = doctorWithTitle(state.profile.doctorName);
  if (badge) {
    badge.textContent = `🏆 #${displayRank} • ${rank.title}`;
    badge.hidden = false;
  }
  if (who) {
    const label = t('profile.hudAria', { name, rank: displayRank, title: rank.title });
    who.setAttribute('aria-label', label);
    who.title = `${t('profile.chipAria')} — ${rank.title}`;
  }
}

function updateProfileChips() {
  updateHudRankBadge();
  document.querySelectorAll('[data-profile-chip]').forEach((chip) => {
    if (!state.profile) { chip.hidden = true; chip.textContent = ''; return; }
    const rank = careerRankFor(state.profile);
    const displayRank = localizeDigits(profileGlobalRank(rank.index));
    const name = doctorWithTitle(state.profile.doctorName);
    chip.hidden = false;
    chip.innerHTML = `<span aria-hidden="true">🩺</span>` +
      `<span class="profile-chip-name">${escapeHTML(name)}</span>` +
      `<span class="profile-chip-dot" aria-hidden="true">•</span>` +
      `<span class="profile-chip-rank">#${escapeHTML(displayRank)} ${escapeHTML(rank.title)}</span>`;
    chip.setAttribute('aria-label', `${t('profile.chipAria')}: ${name}, #${displayRank} ${rank.title}`);
    chip.title = `${t('profile.chipAria')} — ${rank.title}`;
  });
}

function applyProfileToStartRoster() {
  const profile = state.profile;
  if (!profile) return;
  const name = profile.doctorName;
  const matched = DOCTORS.find((d) => d.name.toLowerCase() === name.toLowerCase());
  if (matched) {
    state.selectedDoctorId = matched.id;
    state.doctorNames[matched.id] = matched.lockedName ? matched.name : name;
    if (matched.defaultSpecialty) state.specialty = matched.defaultSpecialty;
    return;
  }
  let doc = DOCTORS.find((d) => d.id === state.selectedDoctorId && !d.lockedName);
  if (!doc) doc = DOCTORS.find((d) => !d.lockedName) || DOCTORS[0];
  state.selectedDoctorId = doc.id;
  state.doctorNames[doc.id] = name;
  if (doc.defaultSpecialty) state.specialty = doc.defaultSpecialty;
}

/* Local fallback leaderboard (used when the serverless API is unavailable) */
function readLocalLeaderboardStore() {
  const raw = readStorageJSON(LEADERBOARD_STORAGE_KEY);
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
}

function localLeaderboardUpsert(profile) {
  const incoming = normalizeProfile(profile);
  if (!incoming) return;
  const store = readLocalLeaderboardStore();
  const existing = normalizeProfile(store[incoming.playerId]);
  const merged = existing ? {
    ...incoming,
    totalCured: Math.max(existing.totalCured, incoming.totalCured),
    totalCases: Math.max(existing.totalCases, incoming.totalCases),
    correctDiagnoses: Math.max(existing.correctDiagnoses, incoming.correctDiagnoses),
    shiftsCompleted: Math.max(existing.shiftsCompleted, incoming.shiftsCompleted),
    bestReputation: Math.max(existing.bestReputation, incoming.bestReputation),
    createdAt: existing.createdAt
  } : incoming;
  merged.totalCases = Math.max(merged.totalCases, merged.totalCured);
  merged.correctDiagnoses = Math.min(merged.correctDiagnoses, merged.totalCases);
  store[incoming.playerId] = merged;
  writeStorageJSON(LEADERBOARD_STORAGE_KEY, store);
}

function publicLeaderboardEntry(profile, rank) {
  return {
    playerId: profile.playerId,
    doctorName: cleanDoctorName(profile.doctorName),
    totalCured: toNonNegInt(profile.totalCured),
    totalCases: toNonNegInt(profile.totalCases),
    correctDiagnoses: toNonNegInt(profile.correctDiagnoses),
    shiftsCompleted: toNonNegInt(profile.shiftsCompleted),
    bestReputation: clamp(Math.round(Number(profile.bestReputation) || 0), 0, 100),
    lastReputation: clamp(Math.round(Number(profile.lastReputation) || 0), 0, 100),
    rank: rank === null || rank === undefined ? null : rank
  };
}

function localLeaderboardSnapshot(playerId) {
  const store = readLocalLeaderboardStore();
  const profiles = Object.values(store).map(normalizeProfile).filter(Boolean);
  if (state.profile) {
    const self = normalizeProfile(state.profile);
    if (self) {
      const idx = profiles.findIndex((p) => p.playerId === self.playerId);
      if (idx === -1) profiles.push(self); else profiles[idx] = self;
    }
  }
  const sorted = profiles.sort((a, b) =>
    (b.totalCured - a.totalCured)
    || (b.bestReputation - a.bestReputation)
    || (b.totalCases - a.totalCases)
    || a.doctorName.localeCompare(b.doctorName));
  const ranked = sorted.map((p, i) => ({ ...p, rank: i + 1 }));
  const mine = playerId ? ranked.find((p) => p.playerId === playerId) : null;
  return {
    ok: true,
    top: ranked.slice(0, 25).map((p) => publicLeaderboardEntry(p, p.rank)),
    rank: mine ? mine.rank : null,
    entry: mine ? publicLeaderboardEntry(mine, mine.rank) : null,
    source: 'local',
    loaded: true,
    loading: false
  };
}

function leaderboardFromApi(data) {
  const top = (Array.isArray(data.top) ? data.top : []).map((e, i) => {
    const entry = publicLeaderboardEntry({ ...e, doctorName: cleanDoctorName(e.doctorName) }, e.rank || i + 1);
    entry.playerId = String(e.playerId || '').toLowerCase();
    return entry;
  }).filter((e) => UUID_RE.test(e.playerId));
  const entry = data.entry ? publicLeaderboardEntry({ ...data.entry, doctorName: cleanDoctorName(data.entry.doctorName) }, data.rank ?? data.entry.rank) : null;
  if (entry) entry.playerId = String(data.entry.playerId || '').toLowerCase();
  return {
    ok: true,
    top,
    rank: data.rank ?? null,
    entry,
    source: 'server',
    loaded: true,
    loading: false,
    persistent: data.persistent !== false
  };
}

function localLookupProfileByCode(code) {
  const want = String(code || '').trim().toUpperCase();
  if (!RECOVERY_CODE_RE.test(want)) return null;
  if (state.profile && state.profile.recoveryCode === want) return normalizeProfile(state.profile);
  const stored = loadStoredProfile();
  if (stored && stored.recoveryCode === want) return stored;
  for (const item of Object.values(readLocalLeaderboardStore())) {
    const p = normalizeProfile(item);
    if (p && p.recoveryCode === want) return p;
  }
  return null;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function recordCareerOutcome(ev) {
  if (!state.profile) return;
  const p = state.profile;
  p.totalCases += 1;
  if (ev.diagnosisOK === true) p.correctDiagnoses += 1;
  if (ev.status === 'improving') p.totalCured += 1;
  p.lastReputation = clamp(Math.round(state.reputation), 0, 100);
  p.bestReputation = Math.max(p.bestReputation || 0, p.lastReputation);
  saveProfile();
  updateProfileChips();
  if (ev.status === 'improving') syncProfileToLeaderboard();
}

function finalizeCareerShift() {
  if (!state.profile || state.shiftCareerCounted) return;
  state.shiftCareerCounted = true;
  const p = state.profile;
  p.shiftsCompleted += 1;
  p.lastReputation = clamp(Math.round(state.reputation), 0, 100);
  p.bestReputation = Math.max(p.bestReputation || 0, p.lastReputation);
  saveProfile();
  updateProfileChips();
  syncProfileToLeaderboard();
}

async function syncProfileToLeaderboard({ showLoading = false } = {}) {
  const profile = state.profile;
  if (!profile) return;
  localLeaderboardUpsert(profile);
  const panelVisible = () => state.profileModalOpen && state.profileTab === 'leaderboard';
  if (showLoading && panelVisible()) {
    state.leaderboard.loading = true;
    renderLeaderboardPanel();
  }
  const payload = profilePayload(profile);
  try {
    const res = await fetchWithTimeout(LEADERBOARD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data && data.ok && data.persistent !== false) {
      state.leaderboard = leaderboardFromApi(data);
      updateProfileChips();
      if (panelVisible()) renderLeaderboardPanel();
      return;
    }
  } catch { /* offline fallback below */ }
  state.leaderboard = localLeaderboardSnapshot(state.profile ? state.profile.playerId : null);
  state.leaderboard.loading = false;
  state.leaderboard.loaded = true;
  updateProfileChips();
  if (panelVisible()) renderLeaderboardPanel();
}

async function refreshLeaderboard({ showLoading = false } = {}) {
  const playerId = state.profile ? state.profile.playerId : null;
  const panelVisible = () => state.profileModalOpen && state.profileTab === 'leaderboard';
  if (panelVisible() && (showLoading || !state.leaderboard.loaded)) {
    state.leaderboard.loading = true;
    renderLeaderboardPanel();
  }
  try {
    const url = `${LEADERBOARD_ENDPOINT}${playerId ? `?playerId=${encodeURIComponent(playerId)}` : ''}`;
    const res = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } });
    const data = await res.json().catch(() => null);
    if (res.ok && data && data.ok && data.persistent !== false) {
      state.leaderboard = leaderboardFromApi(data);
    } else {
      state.leaderboard = localLeaderboardSnapshot(playerId);
    }
  } catch {
    state.leaderboard = localLeaderboardSnapshot(playerId);
  }
  state.leaderboard.loading = false;
  state.leaderboard.loaded = true;
  updateProfileChips();
  if (panelVisible()) renderLeaderboardPanel();
}

function profileStatHTML(labelKey, value) {
  return `<div class="profile-stat"><span>${escapeHTML(t(labelKey))}</span><strong>${escapeHTML(String(value))}</strong></div>`;
}

function renderProfilePanel() {
  if (!els.profilePanel) return;
  const p = state.profile;
  let body;
  if (!p) {
    body = `<div class="lb-empty">${escapeHTML(t('profile.noProfile'))}</div>`;
  } else {
    const rank = careerRankFor(p);
    const next = nextCareerRank(p);
    const progress = next
      ? t('profile.nextRank', { remaining: next.remaining, rank: t(`careerRank.${next.key}`) })
      : t('profile.maxRank');
    body = `
      <div class="profile-hero">
        <div class="profile-avatar" aria-hidden="true">🩺</div>
        <div class="profile-hero-info">
          <div class="profile-hero-name">${escapeHTML(doctorWithTitle(p.doctorName))}</div>
          <span class="career-badge ${rank.cls}">#${rank.index} ${escapeHTML(rank.title)}</span>
          <span class="profile-next-rank">${escapeHTML(progress)}</span>
        </div>
      </div>
      <div class="recovery-card">
        <div class="recovery-card-main">
          <span class="recovery-label">${escapeHTML(t('profile.recoveryLabel'))}</span>
          <code class="recovery-code">${escapeHTML(p.recoveryCode)}</code>
        </div>
        <button type="button" class="btn btn-soft btn-sm" data-copy-code="${escapeHTML(p.recoveryCode)}">📋 ${escapeHTML(t('profile.copyCode'))}</button>
        <p class="recovery-hint">${escapeHTML(t('profile.recoveryHint'))}</p>
      </div>
      <div class="profile-stats">
        ${profileStatHTML('profile.stat.cured', p.totalCured)}
        ${profileStatHTML('profile.stat.cases', p.totalCases)}
        ${profileStatHTML('profile.stat.diagnoses', p.correctDiagnoses)}
        ${profileStatHTML('profile.stat.shifts', p.shiftsCompleted)}
        ${profileStatHTML('profile.stat.bestRep', `${p.bestReputation}%`)}
        ${profileStatHTML('profile.stat.lastRep', `${p.lastReputation}%`)}
      </div>`;
  }
  els.profilePanel.innerHTML = `${body}
    <div class="profile-restore-box">
      <h3>${escapeHTML(t('profile.restoreTitle'))}</h3>
      <p>${escapeHTML(t('profile.restoreDesc'))}</p>
      <form id="profileRestoreForm" class="restore-form" autocomplete="off" novalidate>
        <div class="restore-row">
          <input id="profileRestoreInput" class="restore-input" type="text" maxlength="7" placeholder="${escapeHTML(t('restore.placeholder'))}" aria-label="${escapeHTML(t('restore.inputAria'))}" spellcheck="false" autocomplete="off" />
          <button type="submit" class="btn btn-soft btn-sm">${escapeHTML(t('profile.restoreButton'))}</button>
        </div>
        <p id="profileRestoreError" class="restore-error" role="alert" hidden></p>
      </form>
    </div>`;
}

function leaderboardRankBadgeHTML(rank) {
  const numeric = Number(rank);
  if (Number.isInteger(numeric) && numeric >= 1 && numeric <= 3) {
    const medalClass = ['gold', 'silver', 'bronze'][numeric - 1];
    const medal = ['🥇', '🥈', '🥉'][numeric - 1];
    return `<span class="lb-rank lb-rank--${medalClass}"><span class="lb-medal" aria-hidden="true">${medal}</span> #${numeric}</span>`;
  }
  const text = rank === null || rank === undefined ? '—' : `#${rank}`;
  return `<span class="lb-rank">${escapeHTML(String(text))}</span>`;
}

function leaderboardRowHTML(entry, isYou) {
  const numberOr = (v) => toNonNegInt(v);
  const youBadge = isYou ? `<span class="lb-you-badge">${escapeHTML(t('leaderboard.you'))}</span>` : '';
  return `<div class="lb-row${isYou ? ' is-you' : ''}" data-player-id="${escapeHTML(entry.playerId || '')}">
    ${leaderboardRankBadgeHTML(entry.rank)}
    <span class="lb-doctor">
      <span class="lb-name">${escapeHTML(doctorWithTitle(entry.doctorName))}</span>
      ${youBadge}
    </span>
    <span class="lb-cured"><strong>${numberOr(entry.totalCured)}</strong><small>${escapeHTML(t('leaderboard.cured'))}</small></span>
    <span class="lb-rep"><strong>${clamp(Math.round(Number(entry.bestReputation) || 0), 0, 100)}%</strong><small>${escapeHTML(t('leaderboard.bestRep'))}</small></span>
  </div>`;
}

function renderLeaderboardPanel() {
  if (!els.leaderboardPanel) return;
  const data = state.leaderboard || {};
  if (data.loading) {
    els.leaderboardPanel.innerHTML = `<div class="lb-state">${escapeHTML(t('leaderboard.loading'))}</div>`;
    return;
  }
  const myId = state.profile ? state.profile.playerId : null;
  const top = Array.isArray(data.top) ? data.top : [];
  const myEntry = data.entry || (state.profile ? state.profile : null);
  const topHasMe = Boolean(myId && top.some((e) => e.playerId === myId));
  const rankedEntry = myEntry ? publicLeaderboardEntry(myEntry, data.rank ?? myEntry.rank) : null;
  const pinMine = Boolean(myId && rankedEntry && !topHasMe);
  const sourceNote = data.source === 'local'
    ? `<p class="lb-note">${escapeHTML(t('leaderboard.offline'))}</p>`
    : '';
  const rows = top.length
    ? `<div class="lb-row lb-row--head">
        <span class="lb-head-rank">${escapeHTML(t('leaderboard.rank'))}</span>
        <span class="lb-head-doctor">${escapeHTML(t('leaderboard.doctor'))}</span>
        <span class="lb-head-cured">${escapeHTML(t('leaderboard.cured'))}</span>
        <span class="lb-head-rep">${escapeHTML(t('leaderboard.bestRep'))}</span>
      </div>`
      + `<div class="lb-list">${top.map((e) => leaderboardRowHTML(e, e.playerId === myId)).join('')}</div>`
    : `<div class="lb-empty">${escapeHTML(t('leaderboard.empty'))}</div>`;
  const pinned = pinMine
    ? `<div class="lb-pinned-wrap">
        <div class="lb-pinned-note">${escapeHTML(t('leaderboard.pinnedNote'))}</div>
        ${leaderboardRowHTML(rankedEntry, true)}
      </div>`
    : '';
  els.leaderboardPanel.innerHTML = `
    <div class="lb-toolbar">
      <div class="lb-toolbar-title">
        <h3>${escapeHTML(t('leaderboard.title'))}</h3>
        <p>${escapeHTML(t('leaderboard.subtitle'))}</p>
      </div>
      <button type="button" class="btn btn-ghost btn-sm" data-refresh-leaderboard>${escapeHTML(t('leaderboard.refresh'))}</button>
    </div>
    ${sourceNote}
    ${rows}
    ${pinned}`;
}

async function copyRecoveryCode(code) {
  const text = String(code || '');
  let ok = false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      ok = true;
    }
  } catch { ok = false; }
  if (!ok) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      ta.remove();
    } catch { ok = false; }
  }
  showToast(t(ok ? 'profile.copied' : 'profile.copyFailed'));
}

async function restoreProfileByCode(rawCode, errorEl) {
  const setError = (key) => {
    const message = key ? t(key) : '';
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = !message;
    } else if (message) {
      showToast(message);
    }
  };
  setError(null);
  let code = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (/^[A-Z0-9]{4}$/.test(code)) code = `DR-${code}`;
  if (!RECOVERY_CODE_RE.test(code)) { setError('restore.invalid'); return false; }

  let restored = null;
  try {
    const res = await fetchWithTimeout(`${LEADERBOARD_ENDPOINT}?code=${encodeURIComponent(code)}`, {
      headers: { Accept: 'application/json' }
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data && data.ok && data.profile) {
      restored = normalizeProfile({ ...data.profile, recoveryCode: data.profile.recoveryCode || code });
    }
  } catch { /* fall back to local lookup */ }
  if (!restored) restored = localLookupProfileByCode(code);
  if (!restored) { setError('restore.notFound'); return false; }

  applyRestoredProfile(restored);
  return true;
}

function applyRestoredProfile(profile) {
  const normalized = normalizeProfile(profile);
  if (!normalized) return;
  state.profile = normalized;
  saveProfile();
  localLeaderboardUpsert(normalized);
  applyProfileToStartRoster();
  renderDoctorRoster();
  renderSelectedPreview();
  if (state.cases.length) populateSpecialtyFilter();
  if (els.restoreForm) els.restoreForm.hidden = true;
  if (els.restoreToggle) els.restoreToggle.setAttribute('aria-expanded', 'false');
  if (els.restoreError) els.restoreError.hidden = true;
  state.leaderboard = localLeaderboardSnapshot(normalized.playerId);
  updateProfileChips();
  if (state.profileModalOpen) {
    renderProfilePanel();
    if (state.profileTab === 'leaderboard') renderLeaderboardPanel();
  }
  showToast(t('restore.success', { name: doctorWithTitle(normalized.doctorName) }));
  syncProfileToLeaderboard();
}

function openProfileModal(tab = 'profile') {
  if (!els.profileModal) return;
  state.lastProfileFocus = document.activeElement;
  state.profileModalOpen = true;
  els.profileModal.hidden = false;
  document.body.style.overflow = 'hidden';
  switchProfileTab(tab, { refresh: tab === 'leaderboard' });
  try { els.profileCloseBtn?.focus(); } catch { /* ignore */ }
}

function closeProfileModal() {
  if (!state.profileModalOpen && (!els.profileModal || els.profileModal.hidden)) return;
  state.profileModalOpen = false;
  if (els.profileModal) els.profileModal.hidden = true;
  if (!els.pearlModal || els.pearlModal.hidden) document.body.style.overflow = '';
  const focus = state.lastProfileFocus;
  state.lastProfileFocus = null;
  if (focus && document.contains(focus) && typeof focus.focus === 'function') {
    try { focus.focus(); } catch { /* ignore */ }
  }
}

function switchProfileTab(tab, { refresh = false } = {}) {
  const nextTab = tab === 'leaderboard' ? 'leaderboard' : 'profile';
  state.profileTab = nextTab;
  if (els.profilePanel) els.profilePanel.hidden = nextTab !== 'profile';
  if (els.leaderboardPanel) els.leaderboardPanel.hidden = nextTab !== 'leaderboard';
  document.querySelectorAll('[data-profile-tab]').forEach((btn) => {
    const active = btn.dataset.profileTab === nextTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
    btn.setAttribute('tabindex', active ? '0' : '-1');
  });
  if (nextTab === 'profile') {
    renderProfilePanel();
  } else if (refresh || !state.leaderboard.loaded) {
    if (state.profile) syncProfileToLeaderboard({ showLoading: true });
    else refreshLeaderboard({ showLoading: true });
  } else {
    renderLeaderboardPanel();
  }
}

function bindProfileEvents() {
  const openProfileFromTrigger = () => {
    if (state.audio) state.audio.chime('click');
    openProfileModal('profile');
  };
  document.querySelectorAll('[data-profile-chip]').forEach((chip) => {
    chip.addEventListener('click', openProfileFromTrigger);
  });
  if (els.hudWho) {
    els.hudWho.addEventListener('click', openProfileFromTrigger);
    els.hudWho.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
      e.preventDefault();
      openProfileFromTrigger();
    });
  }
  if (els.profileCloseBtn) els.profileCloseBtn.addEventListener('click', closeProfileModal);
  if (els.profileModal) {
    els.profileModal.addEventListener('click', (e) => {
      if (e.target === els.profileModal) { closeProfileModal(); return; }
      const tabBtn = e.target.closest && e.target.closest('[data-profile-tab]');
      if (tabBtn) {
        if (state.audio) state.audio.chime('click');
        switchProfileTab(tabBtn.dataset.profileTab, { refresh: true });
        return;
      }
      const copyBtn = e.target.closest && e.target.closest('[data-copy-code]');
      if (copyBtn) { copyRecoveryCode(copyBtn.dataset.copyCode); return; }
      const refreshBtn = e.target.closest && e.target.closest('[data-refresh-leaderboard]');
      if (refreshBtn) {
        if (state.audio) state.audio.chime('click');
        if (state.profile) syncProfileToLeaderboard({ showLoading: true });
        else refreshLeaderboard({ showLoading: true });
      }
    });
    els.profileModal.addEventListener('submit', (e) => {
      if (!e.target || e.target.id !== 'profileRestoreForm') return;
      e.preventDefault();
      const input = $id('profileRestoreInput');
      const err = $id('profileRestoreError');
      restoreProfileByCode(input ? input.value : '', err);
    });
    els.profileModal.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'profileRestoreInput') e.target.value = e.target.value.toUpperCase();
    });
  }
}

/* ------------------------------------------------------------------ */
/*  Language (English / नेपाली)                                         */
/* ------------------------------------------------------------------ */

function applyStaticLanguage() {
  const lang = state.lang;
  document.documentElement.lang = lang === 'ne' ? 'ne' : 'en';
  document.body.dataset.lang = lang;
  document.title = t('meta.title');
  document.querySelectorAll('[data-i18n]').forEach((node) => { node.textContent = t(node.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach((node) => { node.innerHTML = t(node.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-title]').forEach((node) => { node.title = t(node.dataset.i18nTitle); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => { node.setAttribute('placeholder', t(node.dataset.i18nPlaceholder)); });
  document.querySelectorAll('[data-i18n-aria-label]').forEach((node) => { node.setAttribute('aria-label', t(node.dataset.i18nAriaLabel)); });
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const active = btn.dataset.langBtn === lang;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  if (els.muteBtn) updateMuteUI();
}

function relocalizePad(caseData) {
  // Update visible labels in place so option order, distractors and the current selection are preserved.
  if (!els.medOptions.querySelector('input[name="medication"]')) return;
  els.rxPatientChip.textContent = `${caseData.patient.name} · ${t('chart.ageValue', { age: caseData.patient.age })} · ${L.specialty(caseData.specialty)}`;
  els.diagnosisOptions.querySelectorAll('input[name="diagnosis"]').forEach((input) => {
    const optionCase = state.cases.find((c) => c.id === input.value);
    const label = input.closest('.diagnosis-option')?.querySelector('.diagnosis-label');
    if (optionCase && label) label.textContent = getDiagnosisLabel(optionCase, state.lang);
  });
  [[els.freqSelect, L.freq], [els.mealSelect, L.meal], [els.durSelect, L.dur]].forEach(([select, labelFor]) => {
    select.querySelectorAll('option').forEach((opt) => {
      opt.textContent = opt.value ? labelFor(opt.value) : t('rx.select');
    });
  });
  els.warningOptions.querySelectorAll('input[name="warning"]').forEach((input) => {
    const label = input.closest('.warning-option')?.querySelector('span:last-child');
    if (label) label.textContent = L.warn(input.value);
  });
}

function refreshClinicLanguage() {
  updateHUD();
  updateMuteUI();
  if (!els.pauseBanner.hidden && state.pauseEnd) updatePauseText();

  const cur = state.current;
  if (cur) {
    const c = cur.caseData;
    els.caseSpecialty.textContent = L.specialty(c.specialty);
    els.caseDifficulty.textContent = L.difficulty(c.difficulty);
    renderChart(c);
    els.dialogueText.textContent = getCaseDialogue(c, state.lang);
    if (!cur.unlocked) {
      if (!state.over) speakDialogue();
    } else if (els.speakingIndicator.classList.contains('done')) {
      els.speakingIndicator.textContent = t('clinic.historyComplete');
    }
    relocalizePad(c);
    if (state.lastResult && state.lastResult.entry && state.lastResult.entry.caseData === c) {
      renderResult(state.lastResult.entry, state.lastResult.overReason);
    }
  }
  if (els.rxLocked) els.rxLocked.innerHTML = getRxLockedHTML();

  if (state.tracker.length) {
    els.trackerList.innerHTML = state.tracker.map(renderTrackerCard).join('');
  }
  if (state.openPearlId && !els.pearlModal.hidden) {
    renderPearlContent(state.openPearlId);
  }
}

function refreshDynamicLanguage() {
  if (els.rosterCount) {
    els.rosterCount.textContent = t(DOCTORS.length === 1 ? 'start.doctorCountOne' : 'start.doctorCount', { count: DOCTORS.length });
  }
  if (els.doctorRoster) renderDoctorRoster();
  if (els.selectedDoctorPreview) renderSelectedPreview();
  if (state.cases.length) {
    populateSpecialtyFilter();
  } else if (els.specialtyFilter) {
    els.specialtyFilter.innerHTML = `<option value="ALL">${escapeHTML(t('start.loadingCases'))}</option>`;
  }
  if (state.loadError) showLoadError(state.loadError);
  updateProfileChips();
  if (state.profileModalOpen) {
    if (state.profileTab === 'profile') renderProfilePanel();
    else renderLeaderboardPanel();
  }

  const screen = document.body.dataset.screen;
  if (screen === 'clinic') refreshClinicLanguage();
  else if (screen === 'review') renderReviewScreen();
}

function applyLanguage(lang, { announce = false } = {}) {
  const next = normalizeLanguage(lang);
  const changed = next !== state.lang;
  state.lang = next;
  applyStaticLanguage();
  refreshDynamicLanguage();
  if (changed && announce) {
    showToast(t(next === 'ne' ? 'toast.langNe' : 'toast.langEn'), 2600);
  }
}

async function init() {
  cacheEls();
  if (history.state && history.state.modal === 'vitals') {
    try { history.replaceState(null, ''); } catch { /* ignore */ }
  }
  state.audio = new ClinicAudio();
  state.profile = loadStoredProfile();
  if (state.profile) {
    applyProfileToStartRoster();
    state.leaderboard = localLeaderboardSnapshot(state.profile.playerId);
  }
  applyStaticLanguage();
  bindStartEvents();
  bindClinicEvents();
  bindGlobalEvents();
  bindProfileEvents();

  els.rosterCount.textContent = t(DOCTORS.length === 1 ? 'start.doctorCountOne' : 'start.doctorCount', { count: DOCTORS.length });
  renderDoctorRoster();
  renderSelectedPreview();
  updateProfileChips();
  els.specialtyFilter.disabled = true;
  els.specialtyFilter.innerHTML = `<option value="ALL">${escapeHTML(t('start.loadingCases'))}</option>`;
  els.startBtn.disabled = true;

  try {
    const data = await loadCases();
    validateCases(data);
    state.cases = data;
    state.loadError = null;
    els.specialtyFilter.disabled = false;
    els.startBtn.disabled = false;
    populateSpecialtyFilter();
  } catch (err) {
    console.error('[Clinic] Failed to load cases:', err);
    state.loadError = err;
    showLoadError(err);
  }
}

async function loadCases() {
  const response = await fetch('js/data/cases.json', { cache: 'no-store' });
  if (!response.ok) throw new Error(`HTTP ${response.status} while reading js/data/cases.json`);
  return response.json();
}

function validateCases(data) {
  if (!Array.isArray(data) || data.length === 0) throw new Error('cases.json must contain a non-empty array of cases');
  const ids = new Set();
  data.forEach((c, i) => {
    const where = `Case #${i + 1}${c && c.id ? ` (${c.id})` : ''}`;
    if (!c || typeof c !== 'object') throw new Error(`${where} is not an object`);
    if (!c.id || !c.specialty || !c.difficulty) throw new Error(`${where} is missing id/specialty/difficulty`);
    if (ids.has(c.id)) throw new Error(`Duplicate case id: ${c.id}`);
    ids.add(c.id);
    if (!c.patient || !c.patient.name || !Number.isFinite(Number(c.patient.age))) throw new Error(`${where} has an invalid patient block`);
    if (!c.vitals || !c.vitals.temp || !c.vitals.bp || !c.vitals.hr || !Array.isArray(c.vitals.allergies) || !Array.isArray(c.vitals.history)) throw new Error(`${where} has an invalid vitals block`);
    if (!c.dialogue) throw new Error(`${where} is missing dialogue`);
    const o = c.options;
    if (!o || !Array.isArray(o.medications) || o.medications.length < 4) throw new Error(`${where} needs at least 4 medication options`);
    if (!FREQUENCIES.includes(o.correctFrequency)) throw new Error(`${where} has an unsupported correctFrequency`);
    if (!MEAL_TIMINGS.includes(o.correctMealTiming)) throw new Error(`${where} has an unsupported correctMealTiming`);
    if (!DURATIONS.includes(o.correctDuration)) throw new Error(`${where} has an unsupported correctDuration`);
    if (!Array.isArray(o.requiredWarnings) || !o.requiredWarnings.length) throw new Error(`${where} has no requiredWarnings`);
    // Any non-empty warning string is allowed (the library only supplies extra distractor choices).
    o.requiredWarnings.forEach((w) => { if (typeof w !== 'string' || !w.trim()) throw new Error(`${where} has an invalid required warning`); });
    o.medications.forEach((m) => { if (!m.id || !m.label || !['optimal', 'acceptable', 'wrong', 'dangerous'].includes(m.tier)) throw new Error(`${where} has an invalid medication option`); });
    ['optimal', 'interactionWarning', 'wrong', 'dangerous'].forEach((key) => { if (!c.outcomes || !c.outcomes[key]) throw new Error(`${where} is missing outcomes.${key}`); });
    if (!c.clinicalPearl) throw new Error(`${where} is missing clinicalPearl`);
  });
}

function showLoadError(err) {
  els.startBtn.disabled = true;
  els.filterHint.textContent = t('start.loadErrorTitle');
  document.querySelectorAll('.load-error').forEach((node) => node.remove());
  const box = document.createElement('div');
  box.className = 'load-error';
  box.innerHTML = `<strong>${escapeHTML(t('start.loadErrorTitle'))}</strong><br />${escapeHTML(t('start.loadErrorIntro'))} ${escapeHTML(err && err.message ? err.message : (err || ''))}<br />
    ${escapeHTML(t('start.loadErrorHelp'))}`;
  els.filterHint.insertAdjacentElement('afterend', box);
}

/* ------------------------------------------------------------------ */
/*  Start screen (Screen A)                                            */
/* ------------------------------------------------------------------ */

function populateSpecialtyFilter() {
  const counts = new Map();
  state.cases.forEach((c) => counts.set(c.specialty, (counts.get(c.specialty) || 0) + 1));
  const specialties = [...counts.keys()].sort((a, b) => a.localeCompare(b));
  els.specialtyFilter.innerHTML =
    `<option value="ALL">${escapeHTML(t('specialty.ALL'))} (${state.cases.length} ${escapeHTML(t('start.casesUnit'))})</option>` +
    specialties.map((s) => `<option value="${escapeHTML(s)}">${escapeHTML(L.specialty(s))} (${counts.get(s)})</option>`).join('');
  if (state.specialty !== 'ALL' && !specialties.includes(state.specialty)) state.specialty = 'ALL';
  els.specialtyFilter.value = state.specialty;
  // Keep the start-screen facts in sync with however many cases/specialties the dataset contains.
  const factCases = $id('factCases');
  const factSpecialties = $id('factSpecialties');
  if (factCases) factCases.textContent = t('start.factCases', { count: state.cases.length });
  if (factSpecialties) {
    const difficulties = new Set(state.cases.map((c) => c.difficulty));
    factSpecialties.textContent = t('start.factSpecialties', { specialties: specialties.length, difficulties: difficulties.size });
  }
  updateFilterHint();
}

function updateFilterHint() {
  if (!state.cases.length) return;
  if (state.specialty === 'ALL') {
    els.filterHint.textContent = t('start.filterHintAll', { count: state.cases.length });
  } else {
    const count = state.cases.filter((c) => c.specialty === state.specialty).length;
    els.filterHint.textContent = t('start.filterHintOne', { specialty: L.specialty(state.specialty), count, total: state.cases.length });
  }
}

function doctorDisplayName(id) {
  const doc = DOCTORS.find((d) => d.id === id) || DOCTORS[0];
  return (state.doctorNames[id] || '').trim() || doc.name;
}

function renderDoctorRoster() {
  els.doctorRoster.innerHTML = DOCTORS.map((d) => {
    const selected = d.id === state.selectedDoctorId;
    const name = state.doctorNames[d.id] ?? d.name;
    const previewDoc = { ...d, name: doctorDisplayName(d.id) };
    return `
      <div class="doctor-card${selected ? ' selected' : ''}" role="radio" aria-checked="${selected}" tabindex="${selected ? '0' : '-1'}" data-doctor-id="${d.id}">
        <div class="doctor-card-top">
          <div class="doctor-card-avatar">${Renderer.renderDoctorAvatarSVG(previewDoc, { size: 66 })}</div>
          <div class="doctor-check" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="15" height="15"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </div>
        </div>
        <div class="doctor-card-main">
          ${d.id === 'bishnu' ? `<span class="doctor-card-badge">${escapeHTML(t('start.founder'))}</span>` : ''}
          ${d.lockedName
            ? `<div class="doctor-locked-name"><span class="doctor-card-name">${escapeHTML(d.name)}</span><span class="lock-chip" title="${escapeHTML(t('start.nameLocked'))}" aria-label="${escapeHTML(t('start.nameLocked'))}">🔒</span></div>`
            : `<div class="doctor-name-edit">
                 <input class="doctor-name-input" type="text" maxlength="34" value="${escapeHTML(name)}" data-doctor-input="${d.id}" aria-label="${escapeHTML(t('start.editNameAria', { name: d.name }))}" spellcheck="false" autocomplete="off" />
                 <svg class="edit-icon" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 20h4l11-11-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>
               </div>`}
          <div class="doctor-card-tagline">${escapeHTML(t(`doctor.${d.id}.tagline`))}</div>
          <div class="doctor-card-default">${escapeHTML(t('start.defaultSpecialty', { specialty: L.specialty(d.defaultSpecialty) }))}</div>
        </div>
      </div>`;
  }).join('');
}

function selectDoctor(id) {
  const doc = DOCTORS.find((d) => d.id === id) || DOCTORS[0];
  state.selectedDoctorId = doc.id;
  // Selecting a doctor automatically applies their default specialty; the override dropdown can still change it afterwards.
  if (doc.defaultSpecialty) {
    state.specialty = doc.defaultSpecialty;
    if (els.specialtyFilter) els.specialtyFilter.value = state.specialty;
    updateFilterHint();
  }
  els.doctorRoster.querySelectorAll('.doctor-card').forEach((card) => {
    const selected = card.dataset.doctorId === doc.id;
    card.classList.toggle('selected', selected);
    card.setAttribute('aria-checked', String(selected));
    card.setAttribute('tabindex', selected ? '0' : '-1');
  });
  renderSelectedPreview();
}

function renderSelectedPreview() {
  const doc = DOCTORS.find((d) => d.id === state.selectedDoctorId) || DOCTORS[0];
  const name = doctorDisplayName(doc.id);
  els.selectedDoctorPreview.innerHTML = `
    <div class="preview-avatar">${Renderer.renderDoctorAvatarSVG({ ...doc, name }, { size: 86 })}</div>
    <div class="preview-info">
      <div class="preview-label">${escapeHTML(t('start.selectedDoctor'))}</div>
      <div class="preview-name">${escapeHTML(name)}</div>
      <div class="preview-role">${escapeHTML(t(`doctor.${doc.id}.tagline`))}</div>
      <div class="preview-default">${escapeHTML(t('start.defaultSpecialty', { specialty: L.specialty(doc.defaultSpecialty) }))}</div>
    </div>`;
}

function bindStartEvents() {
  els.startBtn.addEventListener('click', startGame);
  if (els.restoreToggle && els.restoreForm) {
    els.restoreToggle.addEventListener('click', () => {
      const opening = els.restoreForm.hidden;
      els.restoreForm.hidden = !opening;
      els.restoreToggle.setAttribute('aria-expanded', String(opening));
      if (els.restoreError) els.restoreError.hidden = true;
      if (opening) {
        state.audio.chime('click');
        if (els.restoreCodeInput) els.restoreCodeInput.focus();
      }
    });
    els.restoreForm.addEventListener('submit', (e) => {
      e.preventDefault();
      restoreProfileByCode(els.restoreCodeInput ? els.restoreCodeInput.value : '', els.restoreError);
    });
    if (els.restoreCodeInput) {
      els.restoreCodeInput.addEventListener('input', () => {
        els.restoreCodeInput.value = els.restoreCodeInput.value.toUpperCase();
      });
    }
  }
  els.specialtyFilter.addEventListener('change', () => {
    state.specialty = els.specialtyFilter.value;
    updateFilterHint();
    state.audio.chime('click');
  });

  els.doctorRoster.addEventListener('click', (e) => {
    const card = e.target.closest('.doctor-card');
    if (!card) return;
    if (e.target.matches('.doctor-name-input')) {
      if (state.selectedDoctorId !== card.dataset.doctorId) selectDoctor(card.dataset.doctorId);
      return;
    }
    if (state.selectedDoctorId !== card.dataset.doctorId) {
      selectDoctor(card.dataset.doctorId);
      state.audio.chime('click');
    }
  });

  els.doctorRoster.addEventListener('input', (e) => {
    if (!e.target.matches('.doctor-name-input')) return;
    const id = e.target.dataset.doctorInput;
    state.doctorNames[id] = e.target.value;
    if (id === state.selectedDoctorId) renderSelectedPreview();
  });

  els.doctorRoster.addEventListener('focusin', (e) => {
    if (!e.target.matches('.doctor-name-input')) return;
    const id = e.target.dataset.doctorInput;
    if (state.selectedDoctorId !== id) selectDoctor(id);
  });

  els.doctorRoster.addEventListener('focusout', (e) => {
    if (!e.target.matches('.doctor-name-input')) return;
    const id = e.target.dataset.doctorInput;
    const doc = DOCTORS.find((d) => d.id === id);
    if (!e.target.value.trim()) {
      state.doctorNames[id] = doc.name;
      e.target.value = doc.name;
      if (id === state.selectedDoctorId) renderSelectedPreview();
    }
  });

  els.doctorRoster.addEventListener('keydown', (e) => {
    const card = e.target.closest('.doctor-card');
    if (!card || e.target.matches('.doctor-name-input')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectDoctor(card.dataset.doctorId);
      state.audio.chime('click');
      return;
    }
    if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      const idx = DOCTORS.findIndex((d) => d.id === card.dataset.doctorId);
      const dir = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : -1;
      const next = DOCTORS[(idx + dir + DOCTORS.length) % DOCTORS.length];
      selectDoctor(next.id);
      els.doctorRoster.querySelector(`[data-doctor-id="${next.id}"]`)?.focus();
    }
  });
}

/* ------------------------------------------------------------------ */
/*  Screen switching                                                   */
/* ------------------------------------------------------------------ */

function showScreen(name) {
  const map = { start: els['screen-start'], clinic: els['screen-clinic'], review: els['screen-review'] };
  Object.entries(map).forEach(([key, node]) => { node.hidden = key !== name; });
  document.body.dataset.screen = name;
  try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch { window.scrollTo(0, 0); }
}

/* ------------------------------------------------------------------ */
/*  Clinic start + HUD                                                 */
/* ------------------------------------------------------------------ */

function clearPauseTimers() {
  if (state.pauseTimeout) { clearTimeout(state.pauseTimeout); state.pauseTimeout = null; }
  if (state.pauseInterval) { clearInterval(state.pauseInterval); state.pauseInterval = null; }
  els.pauseBanner.hidden = true;
}

function clearAllClinicTimers() {
  clearPauseTimers();
  if (state.tickerId) { clearInterval(state.tickerId); state.tickerId = null; }
  if (state.reviewTimeout) { clearTimeout(state.reviewTimeout); state.reviewTimeout = null; }
  if (state.chartCloseTimer) { clearTimeout(state.chartCloseTimer); state.chartCloseTimer = null; }
}

function startGame() {
  if (!state.cases.length) return;
  clearAllClinicTimers();
  state.audio.cancelSpeech();

  const doc = DOCTORS.find((d) => d.id === state.selectedDoctorId) || DOCTORS[0];
  state.doctor = { ...doc, name: doctorDisplayName(doc.id) };
  ensureProfileForShift(state.doctor.name);
  state.shiftCareerCounted = false;
  state.filteredCases = state.cases.filter((c) => state.specialty === 'ALL' || c.specialty === state.specialty);
  if (!state.filteredCases.length) state.filteredCases = [...state.cases];
  state.bag = [];
  state.lastCaseId = null;

  state.reputation = START_REPUTATION;
  state.funds = START_FUNDS;
  state.cured = 0;
  state.complications = 0;
  state.fatalities = 0;
  state.consultCount = 0;
  state.tracker = [];
  state.history = [];
  state.current = null;
  state.over = false;
  state.speechToken = 0;
  state.trackerSeq = 0;
  state.lastResult = null;
  state.openPearlId = null;
  state.reviewReason = null;
  state.reviewKind = 'quit';

  els.hudAvatar.innerHTML = Renderer.renderDoctorAvatarSVG(state.doctor, { size: 46 });
  els.hudDocName.textContent = state.doctor.name;
  els.sceneContainer.innerHTML = Renderer.renderClinicScene(state.doctor);
  state.patientLayer = $id('patientLayer');

  els.caseChip.hidden = true;
  els.speechArea.hidden = true;
  closeChart({ immediate: true });
  els.pauseBanner.hidden = true;
  els.rxLocked.innerHTML = getRxLockedHTML();
  els.rxLocked.hidden = false;
  els.rxForm.hidden = true;
  els.rxResult.hidden = true;
  els.trackerList.innerHTML = '';
  els.trackerEmpty.hidden = false;
  els.trackerCount.textContent = '0';

  updateHUD();
  updateMuteUI();
  showScreen('clinic');
  state.audio.chime('start');

  state.tickerId = setInterval(tickTracker, TICK_POLL_MS);
  beginPause(1600, 'first');
}

function updateHUD(bumped) {
  const rep = clamp(Math.round(state.reputation), 0, 100);
  els.repValue.textContent = `${rep}%`;
  els.repFill.style.width = `${rep}%`;
  els.repBar.setAttribute('aria-valuenow', String(rep));
  els.repBar.classList.toggle('low', rep < 40 && rep > 15);
  els.repBar.classList.toggle('critical', rep <= 15);

  els.fundsValue.textContent = formatMoney(state.funds);
  els.curedValue.textContent = String(state.cured);
  els.compValue.textContent = String(state.complications);
  els.fatValue.textContent = String(state.fatalities);

  updateHudRankBadge();

  if (bumped) {
    const node = bumped === 'cured' ? els.curedValue.closest('.stat') : bumped === 'complications' ? els.compValue.closest('.stat') : els.fatValue.closest('.stat');
    if (node) {
      node.classList.remove('stat-bump');
      void node.offsetWidth;
      node.classList.add('stat-bump');
    }
  }
}

function updateMuteUI() {
  const label = t(state.audioMuted ? 'hud.unmute' : 'hud.mute');
  els.muteBtn.setAttribute('aria-pressed', String(state.audioMuted));
  els.muteBtn.setAttribute('aria-label', label);
  els.muteBtn.title = label;
}

/* ------------------------------------------------------------------ */
/*  Pause between patients                                             */
/* ------------------------------------------------------------------ */

function updatePauseText() {
  const remaining = Math.max(0, Math.ceil((state.pauseEnd - Date.now()) / 1000));
  const key = state.pauseKind === 'first' ? 'clinic.firstArriving' : 'clinic.nextArriving';
  els.pauseText.textContent = t(key, { s: remaining });
}

function beginPause(delayMs, kind = 'next') {
  clearPauseTimers();
  els.pauseBanner.hidden = false;
  state.pauseKind = kind;
  state.pauseEnd = Date.now() + delayMs;
  updatePauseText();
  state.pauseInterval = setInterval(updatePauseText, 180);
  state.pauseTimeout = setTimeout(() => {
    clearPauseTimers();
    if (!state.over) activateNextPatient();
  }, delayMs);
}

/* ------------------------------------------------------------------ */
/*  Case selection + patient arrival                                   */
/* ------------------------------------------------------------------ */

function drawCase() {
  if (!state.bag.length) {
    state.bag = shuffle(state.filteredCases);
    // Avoid repeating the immediately previous case when possible.
    if (state.bag.length > 1 && state.bag[state.bag.length - 1].id === state.lastCaseId) {
      [state.bag[0], state.bag[state.bag.length - 1]] = [state.bag[state.bag.length - 1], state.bag[0]];
    }
  }
  const picked = state.bag.pop();
  state.lastCaseId = picked.id;
  return picked;
}

function getRxLockedHTML() {
  return `
  <span class="rx-lock-icon" aria-hidden="true">🔒</span>
  <div>
    <strong>${escapeHTML(t('rx.lockedTitle'))}</strong>
    <p>${escapeHTML(t('rx.lockedDesc'))}</p>
  </div>`;
}

function activateNextPatient() {
  if (state.over) return;
  try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch { window.scrollTo(0, 0); }
  const caseData = drawCase();
  const cur = { caseData, unlocked: false, token: 0, clueUnlocked: false, dispensed: false };
  state.current = cur;
  state.lastResult = null;
  state.openPearlId = null;
  state.consultCount++;

  // Case chip
  els.caseSpecialty.textContent = L.specialty(caseData.specialty);
  els.caseDifficulty.textContent = L.difficulty(caseData.difficulty);
  els.caseDifficulty.dataset.level = caseData.difficulty;
  els.caseChip.hidden = false;

  // Patient enters and sits
  state.patientLayer.innerHTML = Renderer.patientFigure(caseData);

  // Speech bubble
  els.speechPatientName.textContent = `${caseData.patient.name}, ${caseData.patient.age}`;
  els.dialogueText.textContent = getCaseDialogue(caseData, state.lang);
  els.speechBubble.classList.remove('speaking');
  els.speakingIndicator.classList.remove('done');
  els.speakingIndicator.innerHTML = `<span class="wave" aria-hidden="true"><i></i><i></i><i></i></span> ${escapeHTML(t('clinic.speaking'))}`;
  els.speechArea.hidden = false;
  els.speechArea.style.animation = 'none';
  void els.speechArea.offsetWidth;
  els.speechArea.style.animation = '';

  // Reset chart, pad and result
  closeChart();
  renderChart(caseData);
  els.rxLocked.innerHTML = getRxLockedHTML();
  els.rxLocked.hidden = false;
  els.rxForm.hidden = true;
  els.rxResult.hidden = true;
  els.rxPanel.classList.remove('unlocked-pulse');
  buildPrescriptionPad(caseData);

  speakDialogue();
}

/* ------------------------------------------------------------------ */
/*  Speech + subtitles                                                 */
/* ------------------------------------------------------------------ */

async function speakDialogue() {
  const cur = state.current;
  if (!cur || state.over) return;
  const token = ++state.speechToken;
  cur.token = token;

  els.speechBubble.classList.add('speaking');
  els.speakingIndicator.classList.remove('done');
  els.speakingIndicator.innerHTML = `<span class="wave" aria-hidden="true"><i></i><i></i><i></i></span> ${escapeHTML(t('clinic.speaking'))}`;

  const p = cur.caseData.patient;
  const ageGroup = ageGroupOf(Number(p.age));
  await state.audio.speak(getCaseDialogue(cur.caseData, state.lang), {
    caseId: cur.caseData.id,
    pitch: Number(p.voicePitch) || 1,
    rate: Number(p.voiceRate) || 1,
    sex: p.sex,
    ageGroup,
    lang: state.lang
  });

  if (token !== state.speechToken || cur !== state.current || state.over) return;
  finishSpeechUI(cur);
}

function finishSpeechUI(cur) {
  els.speechBubble.classList.remove('speaking');
  els.speakingIndicator.classList.add('done');
  els.speakingIndicator.textContent = t('clinic.historyComplete');
  if (!cur.unlocked) unlockPad(cur);
}

function unlockPad(cur) {
  if (!cur || cur.unlocked) return;
  cur.unlocked = true;
  els.rxLocked.hidden = true;
  els.rxForm.hidden = false;
  els.rxPanel.classList.remove('unlocked-pulse');
  void els.rxPanel.offsetWidth;
  els.rxPanel.classList.add('unlocked-pulse');
  state.audio.chime('unlock');
  showToast(t('toast.padUnlocked'));
}

function replayDialogue() {
  if (!state.current || state.over) return;
  state.audio.chime('click');
  speakDialogue();
}

/* ------------------------------------------------------------------ */
/*  Chart & vitals drawer                                              */
/* ------------------------------------------------------------------ */

const CLUE_TERM_STOPWORDS = new Set(`
  acute chronic subacute primary secondary tertiary care management therapy treatment initiation follow up
  outpatient inpatient guideline guidelines directed medical prehospital emergency stabilization referral
  counseling counselling screening prophylaxis prevention selection role workup diagnosis diagnostic monitoring
  evaluation approach review red flags specialist admin dose dosing drug drugs associated related comorbidity
  comorbid with without and in of the to for vs versus a an or on at by from risk score criteria stage grade
  number new old newly first second third type category uncomplicated complicated recurrent persistent
  symptomatic asymptomatic localized disseminated infestation administered followup referred comparison
  overview update transfer supportive confirmed suspected prolonged refractory family medication reconciliation
  high low mild moderate severe stable unstable benign elevated normal abnormal positive negative non bilateral
  unilateral sudden onset easy resistant controlled uncontrolled essential isolated latent active occult overt
  induced triggered caused disease diseases syndrome syndromes disorder disorders condition conditions
  patient patients history presenting complaint complaints symptom symptoms sign signs year years week weeks
  month months day days left right today yesterday after before during only under over plus recent routine
  current known unknown good poor fair
`.split(/\s+/).filter(Boolean));

const CLUE_TERM_STOPWORDS_NE = new Set(['रोग', 'रोगहरू', 'मुख्य', 'प्राथमिक', 'उपचार', 'अवस्था', 'समस्या', 'बिरामी']);

function clueTermTokens(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[\u2019']s\b/g, '')
    .split(/[^a-z0-9\u0900-\u097F]+/)
    .filter(Boolean);
}

/** Significant diagnosis terms from conditionSlug + bilingual diagnosis labels. */
function diagnosticClueTerms(caseData) {
  const terms = new Set();
  const add = (text) => {
    for (const token of clueTermTokens(text)) {
      if (/[\u0900-\u097F]/.test(token)) {
        if (token.length >= 2 && !CLUE_TERM_STOPWORDS_NE.has(token)) terms.add(token);
        continue;
      }
      if (token.length < 3 || /^[0-9]+$/.test(token)) continue;
      if (CLUE_TERM_STOPWORDS.has(token)) continue;
      terms.add(token);
    }
  };
  add(String((caseData && caseData.conditionSlug) || '').replace(/-/g, ' '));
  add(extractDiagnosisLabel(caseData, 'en'));
  add(extractDiagnosisLabel(caseData, 'ne'));
  return [...terms];
}

function clueTermRegex(term) {
  const escaped = escapeRegExp(term);
  if (/[\u0900-\u097F]/.test(term)) return new RegExp(escaped, 'i');
  if (term.length <= 4) return new RegExp(`\\b${escaped}(?:s|es)?\\b`, 'i');
  const stem = term.length >= 7 ? term.slice(0, -2) : term;
  return new RegExp(`\\b${escapeRegExp(stem)}[a-z]*\\b`, 'i');
}

function clueTextMatches(text, terms) {
  if (!text || !terms.length) return false;
  const lower = String(text).toLowerCase();
  return terms.some((term) => {
    if (/[\u0900-\u097F]/.test(term)) return lower.includes(term);
    return hasAffirmativeTerm(text, clueTermRegex(term));
  });
}

/**
 * Indices of history bullets that directly name the diagnosis/roga.
 * The presenting (first) bullet is also treated as the direct diagnostic clue
 * unless it is empty/boilerplate, even when the label uses a synonym.
 */
function diagnosticClueIndices(caseData, history) {
  const indices = new Set();
  const items = Array.isArray(history) ? history : [];
  if (!items.length) return indices;
  const terms = diagnosticClueTerms(caseData);
  const v = (caseData && caseData.vitals) || {};
  const enHistory = Array.isArray(v.history) ? v.history : [];
  const neHistory = Array.isArray(v.history_ne) ? v.history_ne : [];
  items.forEach((displayBullet, index) => {
    const candidates = [displayBullet, enHistory[index], neHistory[index]]
      .filter((value) => typeof value === 'string' && value.trim());
    if (candidates.some((text) => clueTextMatches(text, terms))) indices.add(index);
  });
  const first = String(items[0] || '').trim();
  if (first && !/^(?:no significant|none|nil\b|no history)/i.test(first)) indices.add(0);
  return indices;
}

function renderChart(caseData) {
  const p = caseData.patient;
  const v = caseData.vitals;
  const ne = state.lang === 'ne';

  const tempNum = parseFloat(v.temp);
  const hrNum = parseInt(v.hr, 10);
  const systolic = parseInt(String(v.bp).split('/')[0], 10);
  const diastolic = parseInt(String(v.bp).split('/')[1], 10);
  const tempAlert = Number.isFinite(tempNum) && (tempNum >= 38 || tempNum < 36);
  const hrAlert = Number.isFinite(hrNum) && (hrNum > 100 || hrNum < 60);
  const bpAlert = Number.isFinite(systolic) && (systolic >= 140 || (Number.isFinite(diastolic) && diastolic >= 90));

  const localizedList = (sourceList, neList) => {
    if (!Array.isArray(sourceList) || !sourceList.length) return [];
    if (!ne || !Array.isArray(neList)) return sourceList;
    return sourceList.map((item, index) => {
      const translated = neList[index];
      return typeof translated === 'string' && translated.trim() ? translated : item;
    });
  };

  const sourceAllergies = Array.isArray(v.allergies) && v.allergies.length ? v.allergies : ['None'];
  const allergies = localizedList(sourceAllergies, v.allergies_ne);
  const displayAllergies = allergies.length ? allergies : ['None'];
  const hasAllergy = sourceAllergies.some((a) => a && !/^none$/i.test(String(a).trim()));
  const rawHistory = Array.isArray(v.history) && v.history.length ? v.history : [];
  const localizedHistory = localizedList(v.history, v.history_ne);
  const history = localizedHistory.length ? localizedHistory : [t('chart.noHistory')];
  const weightRaw = p.weight || v.weight;
  const weight = weightRaw || t('chart.notRecorded');
  const displayAllergy = (a) => (/^none$/i.test(String(a).trim()) ? t('chart.none') : a);

  const clueIndices = diagnosticClueIndices(caseData, rawHistory);
  const cur = state.current;
  const isActiveForCase = Boolean(cur && cur.caseData === caseData && !state.over && !cur.dispensed && !state.lastResult);
  const showLockedClue = isActiveForCase && clueIndices.size > 0 && !cur.clueUnlocked;
  const historyItems = history.map((h, index) => {
    if (clueIndices.has(index) && showLockedClue) {
      return `<li class="clue-blurred" data-clue-index="${index}" aria-hidden="true">${escapeHTML(h)}</li>`;
    }
    return `<li>${escapeHTML(h)}</li>`;
  }).join('');
  const clueGate = showLockedClue
    ? `<div class="clue-gate">
        <button type="button" class="clue-unlock-btn" data-clue-unlock>${escapeHTML(t('chart.clueUnlock'))}</button>
        <p class="clue-warning" role="alert" hidden>${escapeHTML(t('chart.clueInsufficient'))}</p>
      </div>`
    : '';

  els.chartBody.innerHTML = `
    <div class="chart-patient">
      <div class="chart-avatar">${Renderer.renderPatientAvatarSVG(caseData, { size: 44 })}</div>
      <div>
        <strong>${escapeHTML(p.name)}</strong>
        <span>${escapeHTML(t('chart.meta', { age: p.age, sex: L.sex(p.sex), difficulty: L.difficulty(caseData.difficulty) }))}</span>
      </div>
    </div>
    <div class="vital-grid">
      <div class="vital-card"><span>${escapeHTML(t('chart.age'))}</span><strong>${escapeHTML(t('chart.ageValue', { age: p.age }))}</strong></div>
      <div class="vital-card"><span>${escapeHTML(t('chart.sex'))}</span><strong>${escapeHTML(L.sex(p.sex))}</strong></div>
      <div class="vital-card"><span>${escapeHTML(t('chart.weight'))}</span><strong>${escapeHTML(weight)}</strong></div>
      <div class="vital-card${tempAlert ? ' alert' : ''}"><span>${escapeHTML(t('chart.temp'))}</span><strong>${escapeHTML(v.temp)}</strong></div>
      <div class="vital-card${bpAlert ? ' alert' : ''}"><span>${escapeHTML(t('chart.bp'))}</span><strong>${escapeHTML(v.bp)}</strong></div>
      <div class="vital-card${hrAlert ? ' alert' : ''}"><span>${escapeHTML(t('chart.hr'))}</span><strong>${escapeHTML(v.hr)}</strong></div>
    </div>
    <div class="chart-block">
      <h4>${escapeHTML(t('chart.allergies'))}</h4>
      <ul>${displayAllergies.map((a) => `<li class="${hasAllergy ? 'allergy-alert' : 'allergy-none'}">${escapeHTML(displayAllergy(a))}</li>`).join('')}</ul>
    </div>
    <div class="chart-block chart-block--history">
      <h4>${escapeHTML(t('chart.pmh'))}</h4>
      ${clueGate}
      <ul>${historyItems}</ul>
    </div>
    <div class="chart-note">${escapeHTML(t('chart.note'))}</div>`;
}

function handleClueUnlockClick() {
  const cur = state.current;
  if (!cur || state.over || cur.dispensed || cur.clueUnlocked) return;
  if (state.funds < 50) {
    const warning = els.chartBody.querySelector('.clue-warning');
    if (warning) {
      warning.hidden = false;
      warning.classList.remove('clue-warning--pulse');
      void warning.offsetWidth;
      warning.classList.add('clue-warning--pulse');
    }
    state.audio.chime('warning');
    return;
  }
  state.funds -= 50;
  cur.clueUnlocked = true;
  updateHUD();
  state.audio.chime('unlock');
  renderChart(cur.caseData);
}

function openChart() {
  if (!state.current) return;
  const alreadyOpen = state.chartOpen && !els.chartDrawer.hidden;
  if (state.chartCloseTimer) { clearTimeout(state.chartCloseTimer); state.chartCloseTimer = null; }
  els.chartDrawer.hidden = false;
  if (els.chartBackdrop) els.chartBackdrop.hidden = false;
  document.body.classList.add('chart-open');
  state.chartOpen = true;
  // Browser Back closes the vitals sheet instead of leaving the active consultation.
  if (!alreadyOpen && !state.chartHistoryPushed) {
    try {
      history.pushState({ modal: 'vitals' }, '');
      state.chartHistoryPushed = true;
    } catch { /* history API unavailable (e.g. some file:// contexts) */ }
  }
  // Force a reflow so the closed transform is painted before the open class animates in.
  void els.chartDrawer.offsetWidth;
  els.chartDrawer.classList.add('is-open');
  els.chartToggleBtn.setAttribute('aria-expanded', 'true');
  state.audio.chime('click');
}

function closeChart({ immediate = false, fromPop = false } = {}) {
  els.chartToggleBtn.setAttribute('aria-expanded', 'false');
  if (state.chartCloseTimer) { clearTimeout(state.chartCloseTimer); state.chartCloseTimer = null; }
  const wasOpen = state.chartOpen || !els.chartDrawer.hidden || els.chartDrawer.classList.contains('is-open');
  state.chartOpen = false;
  document.body.classList.remove('chart-open');
  if (els.chartBackdrop) els.chartBackdrop.hidden = true;
  if (state.chartHistoryPushed) {
    state.chartHistoryPushed = false;
    if (!fromPop) {
      // Remove the modal history entry so a later Back press behaves normally.
      try { history.back(); } catch { /* ignore */ }
    }
  }
  if (els.chartDrawer.hidden) { els.chartDrawer.classList.remove('is-open'); return; }
  els.chartDrawer.classList.remove('is-open');
  if (immediate) { els.chartDrawer.hidden = true; return; }
  if (!wasOpen) { els.chartDrawer.hidden = true; return; }
  state.chartCloseTimer = setTimeout(() => {
    if (!els.chartDrawer.classList.contains('is-open')) els.chartDrawer.hidden = true;
    state.chartCloseTimer = null;
  }, 300);
}

function toggleChart() {
  if (els.chartDrawer.hidden || !els.chartDrawer.classList.contains('is-open')) {
    openChart();
  } else {
    closeChart();
    state.audio.chime('click');
  }
}

/* ------------------------------------------------------------------ */
/*  Prescription pad                                                   */
/* ------------------------------------------------------------------ */

function fillSelect(select, options, labelFor = (value) => value) {
  select.innerHTML = `<option value="" selected disabled>${escapeHTML(t('rx.select'))}</option>` +
    options.map((o) => `<option value="${escapeHTML(o)}">${escapeHTML(labelFor(o))}</option>`).join('');
  select.value = '';
}

/* ------------------------------------------------------------------ */
/*  Context-aware extra-warning classification                         */
/* ------------------------------------------------------------------ */

const WARNING_EMPTY_STOMACH = 'Take on an empty stomach with warm water';
const WARNING_FULL_COURSE = 'Complete full course even if feeling better';
const WARNING_STOP_THERAPY = 'Do not stop therapy without medical advice';
const WARNING_SEEK_EMERGENCY = 'Seek emergency care if symptoms worsen';
const WARNING_INCREASE_FLUID = 'Increase fluid intake';
const WARNING_INCREASE_FLUID_FIBER = 'Increase fluid and dietary fiber intake';
const WARNING_AVOID_ALCOHOL = new Set(['Strictly avoid alcohol', 'Avoid excessive alcohol']);
const WARNING_FLUID_SET = new Set([WARNING_INCREASE_FLUID, WARNING_INCREASE_FLUID_FIBER]);
const WARNING_CONSISTENT_FULL_COURSE_DURATIONS = new Set(['3 days', '5 days', '7 days', '14 days']);
const WARNING_CONSISTENT_STOP_THERAPY_DURATIONS = new Set(['Ongoing / Refer to ER', '14 days']);
const WARNING_EYE_ROUTE_WARNINGS = new Set(['Do not wear contact lenses until cleared', 'Avoid contact with eyes']);
const WARNING_TOPICAL_ROUTE_WARNINGS = new Set(['Apply thinly to affected areas only', 'Wash hands before and after applying']);

/** Returns true when a clinical term appears affirmatively (not preceded by no/without/rules out). */
function hasAffirmativeTerm(text, regex) {
  const clauses = String(text || '').split(/[;\n]|(?<=\.)\s+/);
  const testFlags = regex.flags.replace(/g/g, '');
  const scanFlags = `${testFlags}g`;
  const negationRe = /\b(?:no|not|without|denies|denied|negative\s+for|rules?\s+out|ruled\s+out|absent|free\s+of|never\s+had|no\s+history\s+of|no\s+evidence\s+of)\b/gi;
  for (const rawClause of clauses) {
    const clause = rawClause.toLowerCase();
    if (!new RegExp(regex.source, testFlags).test(clause)) continue;
    const re = new RegExp(regex.source, scanFlags);
    let match;
    while ((match = re.exec(clause))) {
      const before = clause.slice(0, match.index);
      // Use the closest negation before the term ("non-cardiogenic pulmonary edema" is still edema).
      let lastNeg = null;
      let neg;
      negationRe.lastIndex = 0;
      while ((neg = negationRe.exec(before))) lastNeg = neg;
      if (lastNeg) {
        const tail = before.slice(lastNeg.index);
        if (!/\b(?:but|however|yet|although|though|except)\b/i.test(tail)) continue;
      }
      const after = clause.slice(match.index + match[0].length, match.index + match[0].length + 32);
      if (/^\s*(?:is|are|was|were)?\s*(?:absent|ruled\s+out|negative|not\s+present|denied)\b/i.test(after)) continue;
      return true;
    }
  }
  return false;
}

/** Diagnosis label + cleaned condition slug (never raw spurious Infectious Disease prefix). */
function caseDiagnosisText(caseData) {
  const label = extractDiagnosisLabel(caseData, 'en');
  let slug = String((caseData && caseData.conditionSlug) || '').replace(/-/g, ' ');
  if (caseData && caseData.specialty === 'Infectious Disease') {
    slug = slug.replace(/^acute pulmonary edema\s+/i, '');
  }
  return `${label} ${slug}`.toLowerCase();
}

/**
 * Identifies conditions where routine "increase fluids" counselling is unsafe.
 * Uses diagnosis label/slug plus affirmative history mentions (ignoring negated histories).
 */
function fluidRiskContexts(caseData) {
  if (!caseData) return { contradictory: [], cirrhosisAscites: false };
  const dxText = caseDiagnosisText(caseData);
  const historyText = ((caseData.vitals && caseData.vitals.history) || []).join(' ; ');
  const contexts = [];

  const hfRe = /\b(?:heart failure|hfref|hfpef|reduced ejection fraction|preserved ejection fraction|volume overload|decompensated heart failure|cor pulmonale|right heart failure)\b/i;
  if (hfRe.test(dxText) || hasAffirmativeTerm(historyText, hfRe)) contexts.push('warning.context.heartFailure');

  const peRe = /\b(?:pulmonary (?:o)?edema|flash edema|pulmonary congestion)\b/i;
  if (peRe.test(dxText) || hasAffirmativeTerm(historyText, peRe)) contexts.push('warning.context.pulmonaryEdema');

  const tacoRe = /\b(?:taco|transfusion[- ]associated circulatory overload|circulatory overload|transfusion overload)\b/i;
  if (tacoRe.test(dxText) || hasAffirmativeTerm(historyText, tacoRe)) contexts.push('warning.context.taco');

  const hypoRe = /\b(?:hyponatr\w*|siadh|syndrome of inappropriate antidiuretic hormone|water intoxication)\b/i;
  if (hypoRe.test(dxText) || hasAffirmativeTerm(historyText, hypoRe)) contexts.push('warning.context.hyponatremia');

  const cirrRe = /\b(?:cirrhosis|cirrhotic|portal hypertension)\b/i;
  const ascRe = /\b(?:ascites|ascitic)\b/i;
  const cirrhosis = cirrRe.test(dxText) || hasAffirmativeTerm(historyText, cirrRe);
  const ascites = ascRe.test(dxText) || hasAffirmativeTerm(historyText, ascRe);

  return { contradictory: [...new Set(contexts)], cirrhosisAscites: cirrhosis && ascites };
}

/** Infers medication route/class from its free-text label. */
function medRoute(medOrLabel) {
  const raw = typeof medOrLabel === 'string' ? medOrLabel : (medOrLabel && (medOrLabel.label || medOrLabel.name)) || '';
  const rawLower = String(raw).toLowerCase();
  // Drop negated / rationale clauses so "without topical eye drops" or
  // "because topical eye drops fail" never masquerade as the chosen route.
  const label = rawLower
    .replace(/\b(?:because|since|due\s+to)\b[^+;&]*/gi, ' ')
    .replace(/\b(?:without|no|not)\b[^,;+&()]*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const route = { oral: false, inhaled: false, ophthalmic: false, topical: false, parenteral: false, nicotine: false };
  if (!label) return route;

  const ophthalmicWord = /\b(?:eye\s*(?:drops?|ointments?|gels?|lubricants?)|ophthalmic|ocular\s+(?:drops?|ointments?|lubricants?|lubrication)|artificial\s+tears?|lubricating\s+eye|tear\s+substitutes?|intravitreal|intraocular)\b/i.test(label);
  const ocularDrug = /\b(?:naphazoline|tetrahydrozoline|tetracaine|proparacaine|tropicamide|cyclopentolate|homatropine|pilocarpine|timolol|brimonidine|latanoprost|dorzolamide|olopatadine|ketotifen|azelastine|ganciclovir|trifluridine|moxifloxacin|ofloxacin|tobramycin|gentamicin|chloramphenicol|fusidic|erythromycin|dexamethasone|prednisolone)\b/i.test(label);
  const ocularForm = /\b(?:drops?|ointments?|gel|ophthalmolog\w*|slit[- ]lamp|corneal|conjunctiv\w*|cycloplegic|miotic)\b/i.test(label);
  const nonOcularContext = /\b(?:ear|otic|nasal|ent|tympan\w*|otoscop\w*|audiogram|temporal\s+bone)\b/i.test(label);
  route.ophthalmic = ophthalmicWord
    || (ocularDrug && ocularForm && !nonOcularContext)
    || (/\b(?:ophthalmolog\w*|ocular)\b/i.test(label) && /\b(?:drops?|ointments?|gel|cycloplegic|miotic)\b/i.test(label));

  route.inhaled = (
    /\b(?:salbutamol|albuterol|budesonide|beclometasone|beclomethasone|fluticasone|formoterol|salmeterol|tiotropium|ipratropium|mometasone)\b[^+;]*\binhaler\b/i.test(label)
    || /\binhaler\b[^+;]*\b(?:with\s+spacer|monotherapy|puffs?)\b/i.test(label)
    || /\b(?:metered[- ]dose\s+inhaler|\bmdi\b|nebuliz\w*|nebulis\w*|nebulizer|nebuliser|nebulae?)\b/i.test(label)
  );
  if (/voice rest|steam\/humidified air inhalation|swallowed\s+(?:topical\s+)?corticosteroid|puffed\s*&\s*swallowed/.test(rawLower)) {
    route.inhaled = false;
  }

  const dermalForm = /\b(?:cream|ointments?|lotion|shampoo|emollient|sunscreen|gel|paste)\b/i.test(label)
    || /\b(?:topical|dermal|cutaneous)\b[^+;]*\b(?:cream|ointment|lotion|shampoo|gel|paste)\b/i.test(label);
  const nonDermalContext = /\b(?:oral\s+(?:paste|gel|suspension|solution)|buccal\s+gel|dental\s+paste|otic\b|ear\s+drops?|cerumen|rectal\b|suppositor(?:y|ies)|pessar(?:y|ies)|enema|swallowed\s+topical|topical\s+swallowed|esophageal|intranasal|nasal\s+(?:spray|drops?|petroleum)|vaginal\b|eye\s*(?:drops?|ointments?|gels?)|mouthwash|inside\s+the\s+mouth|oral\s+mucosa|buccal)\b/i.test(label);
  route.topical = dermalForm && !nonDermalContext && !route.ophthalmic;

  route.parenteral = /\b(?:iv|i\.v\.|intravenous|im|i\.m\.|intramuscular|subcutaneous|subcut|infusion|injections?|injectable|parenteral|ivig|intrathecal|transfusion|transfusions|hemodialysis|bolus)\b/i.test(label);

  route.nicotine = /\b(?:nicotine\s+(?:replacement|patch|gum|lozenge|inhaler|spray)|nicotine\s+replacement\s+therapy|\bnrt\b)\b/i.test(label);

  const oralWordRe = /\b(?:oral|orally|per\s+os|sublingual|tablets?|capsules?|pills?|syrup|suspension|elixir|sachet|powder|chewable|lozenge|troche|churna|vati|kashay\w*|kwath\w*|ras|guggulu|satva|lehyam|arishta|asava|bhasma|ghrita|taila)\b/i;
  const oralDrugRe = /\b(?:antacids?|antibiotics?|antiviral|antifungal|antiepileptic|proton\s+pump|ppis?|levothyroxine|liothyronine|desiccated\s+thyroid|thyroid\s+hormone|cabergoline|bromocriptine|metoclopramide|risperidone|ibuprofen|aspirin|nsaids?|warfarin|hydrochlorothiazide|spironolactone|furosemide|trientine|penicillamine|levetiracetam|valproic\s+acid|alendronate|calcium\s+carbonate|tranexamic\s+acid|iron\s+(?:replacement|therapy|supplements?|drops?)|ferrous|budesonide|hrze|rifampicin|isoniazid|pyrazinamide|ethambutol|radioactive\s+iodine|i-131|methimazole|propylthiouracil|propranolol|omeprazole|lansoprazole|esomeprazole|pantoprazole|rabeprazole)\b/i;
  const ayurDrops = /\bdrops?\b[^+;]*\b(?:with|in)\s+(?:warm|lukewarm|cold)?\s*water\b/i.test(label);
  const nonOralMarker = /\b(?:nasal|intranasal|otic|ear\s+drops?|vaginal|pessar(?:y|ies)|rectal|suppositor(?:y|ies)|enema|transdermal|spray|inhalation|swallowed)\b/i;
  const strongNonOral = route.inhaled || route.ophthalmic || route.topical || route.parenteral || route.nicotine || nonOralMarker.test(label);
  const nonOralIntervention = /\b(?:procedure|surgery|referral|endoscopy|biopsy|transfusion|resuscitation|oxygen|ventilation|physiotherapy|reassurance|observation|counseling|counselling|screening|imaging|scan|ecg|echocardiogram)\b/i.test(label);

  if (oralWordRe.test(label) || ayurDrops) {
    route.oral = true;
  } else if (!strongNonOral) {
    const hasDoseUnit = /\b\d+(?:\.\d+)?\s*(?:mg|mcg|µg|micrograms?|g|grams?|ml|units?|iu)\b/i.test(label);
    if (oralDrugRe.test(label)
      || (hasDoseUnit && !nonOralIntervention)
      || /\b(?:rehydration\s+salts?|ors)\b/i.test(label)) {
      route.oral = true;
    }
  }

  return route;
}

function resolveSelectedMed(caseData, selectedMed = null) {
  const meds = (caseData && caseData.options && caseData.options.medications) || [];
  if (selectedMed && typeof selectedMed === 'object') {
    if (selectedMed.label) return selectedMed;
    const medId = selectedMed.medId || selectedMed.medicationId || selectedMed.id;
    if (medId) {
      const found = meds.find((m) => m.id === medId);
      if (found) return found;
    }
  }
  if (typeof selectedMed === 'string') {
    const found = meds.find((m) => m.id === selectedMed || m.label === selectedMed);
    if (found) return found;
  }
  return meds.find((m) => m.tier === 'optimal') || meds.find((m) => m.tier === 'acceptable') || null;
}

function classifyExtraWarning(warning, caseData, selectedMed = null) {
  const w = String(warning || '').trim();
  const options = (caseData && caseData.options) || {};
  const meal = options.correctMealTiming || '';
  const duration = options.correctDuration || '';
  const med = resolveSelectedMed(caseData, selectedMed);
  const route = medRoute(med);

  const detail = (category, penalty, reasonKey, extra = {}) => ({
    warning: w, category, penalty, reasonKey, ...extra
  });

  // Contradictory counselling: conflicts with the dosing plan, route or clinical context.
  if (w === WARNING_EMPTY_STOMACH && meal === 'With or after food') {
    return detail('contradictory', 2, 'warning.reason.emptyStomachAfterFood');
  }
  if (w === 'Rinse mouth after inhaler' && !route.inhaled) {
    return detail('contradictory', 2, 'warning.reason.inhalerRouteMismatch');
  }
  if (WARNING_EYE_ROUTE_WARNINGS.has(w) && !route.ophthalmic && !route.topical) {
    return detail('contradictory', 2, 'warning.reason.eyeRouteMismatch');
  }
  if (WARNING_TOPICAL_ROUTE_WARNINGS.has(w) && !route.topical) {
    return detail('contradictory', 2, 'warning.reason.topicalRouteMismatch');
  }
  if (w === 'Avoid smoking while using nicotine replacement' && !route.nicotine) {
    return detail('contradictory', 2, 'warning.reason.nicotineReplacementMismatch');
  }
  if (WARNING_FLUID_SET.has(w)) {
    const fluid = fluidRiskContexts(caseData);
    if (fluid.contradictory.length) {
      return detail('contradictory', 2, 'warning.reason.fluidRestriction', { contextKeys: fluid.contradictory });
    }
    if (fluid.cirrhosisAscites) {
      return detail('off_target', 1, 'warning.reason.fluidCirrhosisAscites');
    }
    return detail('consistent', 0, null);
  }

  // Consistent / supportive counselling: safe, clinically aligned with the case.
  if (w === WARNING_EMPTY_STOMACH) {
    if (meal === 'Before food / Empty stomach' && route.oral) {
      return detail('consistent', 0, null);
    }
  } else if (w === WARNING_FULL_COURSE) {
    if (WARNING_CONSISTENT_FULL_COURSE_DURATIONS.has(duration)) {
      return detail('consistent', 0, null);
    }
  } else if (w === WARNING_SEEK_EMERGENCY) {
    return detail('consistent', 0, null);
  } else if (WARNING_AVOID_ALCOHOL.has(w)) {
    return detail('consistent', 0, null);
  } else if (w === WARNING_STOP_THERAPY) {
    if (WARNING_CONSISTENT_STOP_THERAPY_DURATIONS.has(duration)) {
      return detail('consistent', 0, null);
    }
  }

  // Everything else is harmless but not essential: gentle coaching note only.
  return detail('off_target', 1, 'warning.reason.offTarget');
}

function warningReasonText(detail) {
  if (!detail || !detail.reasonKey) return '';
  const vars = {};
  if (Array.isArray(detail.contextKeys) && detail.contextKeys.length) {
    vars.context = detail.contextKeys.map((key) => t(key)).join(', ');
  }
  if (detail.reasonVars) Object.assign(vars, detail.reasonVars);
  return t(detail.reasonKey, vars);
}

/** Small deterministic hash for rotating contextual distractor choices per case. */
function stableHashCode(text) {
  let hash = 2166136261;
  const str = String(text || '');
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function contextualWarningChoices(caseData) {
  const o = caseData && caseData.options;
  if (!o) return [];
  const required = new Set(o.requiredWarnings || []);
  const choices = [];
  const add = (w) => {
    if (w && !required.has(w) && WARNING_LIBRARY.includes(w) && !choices.includes(w)) choices.push(w);
  };
  const hash = stableHashCode(caseData.id || '');

  if (o.correctMealTiming === 'Before food / Empty stomach' || o.correctMealTiming === 'With or after food') {
    add(WARNING_EMPTY_STOMACH);
  }

  const fluid = fluidRiskContexts(caseData);
  if (fluid.contradictory.length || fluid.cirrhosisAscites) {
    add(WARNING_INCREASE_FLUID);
    add(WARNING_INCREASE_FLUID_FIBER);
  } else {
    // Low-risk case: one of the fluid/fibre counselling lines is supportive (0% penalty).
    add((hash & 1) ? WARNING_INCREASE_FLUID_FIBER : WARNING_INCREASE_FLUID);
  }

  const route = medRoute(firstLineMed(caseData));
  const matchingRoutePool = [];
  if (route.ophthalmic) {
    matchingRoutePool.push('Do not wear contact lenses until cleared', 'Avoid contact with eyes');
  } else if (route.topical) {
    matchingRoutePool.push('Apply thinly to affected areas only', 'Wash hands before and after applying', 'Avoid contact with eyes');
  } else if (route.inhaled) {
    matchingRoutePool.push('Rinse mouth after inhaler');
  }
  if (matchingRoutePool.length) {
    add(matchingRoutePool[hash % matchingRoutePool.length]);
  }

  // Route-mismatch distractors: every non-inhaled plan offers the inhaler-rinse
  // warning, plus one deterministic warning from another incompatible route group.
  const mismatchGroups = [
    ['Do not wear contact lenses until cleared', 'Avoid contact with eyes'],
    ['Apply thinly to affected areas only', 'Wash hands before and after applying'],
    ['Avoid smoking while using nicotine replacement']
  ];
  for (let offset = 0; offset < mismatchGroups.length; offset++) {
    const group = mismatchGroups[(hash + offset) % mismatchGroups.length];
    const first = group[0];
    if (first === 'Do not wear contact lenses until cleared' && (route.ophthalmic || route.topical)) continue;
    if (first === 'Apply thinly to affected areas only' && route.topical) continue;
    if (first === 'Avoid smoking while using nicotine replacement' && route.nicotine) continue;
    add(group[(hash >>> 8) % group.length]);
    break;
  }
  if (!route.inhaled) add('Rinse mouth after inhaler');

  if (WARNING_CONSISTENT_STOP_THERAPY_DURATIONS.has(o.correctDuration)) {
    add(WARNING_STOP_THERAPY);
  }
  if (WARNING_CONSISTENT_FULL_COURSE_DURATIONS.has(o.correctDuration)) {
    add(WARNING_FULL_COURSE);
  }
  return choices.slice(0, 7);
}

function buildPrescriptionPad(caseData) {
  const o = caseData.options;
  els.rxPatientChip.textContent = `${caseData.patient.name} · ${t('chart.ageValue', { age: caseData.patient.age })} · ${L.specialty(caseData.specialty)}`;

  // Step 0: one correct working diagnosis + three distinct same-specialty distractors, shuffled once per case.
  const correctLabel = getDiagnosisLabel(caseData, state.lang);
  const seenDiagnoses = new Set([correctLabel.toLowerCase()]);
  const dxDistractors = [];
  const dxPool = shuffle(state.cases.filter((c) => c.id !== caseData.id && c.specialty === caseData.specialty));
  for (const candidate of dxPool) {
    const label = getDiagnosisLabel(candidate, state.lang);
    const key = label.toLowerCase();
    if (!label || seenDiagnoses.has(key)) continue;
    seenDiagnoses.add(key);
    dxDistractors.push(candidate);
    if (dxDistractors.length === 3) break;
  }
  const dxCases = shuffle([caseData, ...dxDistractors]);
  els.diagnosisOptions.innerHTML = dxCases.map((c) => `
    <label class="diagnosis-option">
      <input type="radio" name="diagnosis" value="${escapeHTML(c.id)}" />
      <span class="med-radio" aria-hidden="true"></span>
      <span class="diagnosis-label">${escapeHTML(getDiagnosisLabel(c, state.lang))}</span>
    </label>`).join('');

  const meds = shuffle(o.medications);
  els.medOptions.innerHTML = meds.map((m) => `
    <label class="med-option">
      <input type="radio" name="medication" value="${escapeHTML(m.id)}" />
      <span class="med-radio" aria-hidden="true"></span>
      <span class="med-label">${escapeHTML(m.label)}</span>
    </label>`).join('');

  fillSelect(els.freqSelect, FREQUENCIES, L.freq);
  fillSelect(els.mealSelect, MEAL_TIMINGS, L.meal);
  fillSelect(els.durSelect, DURATIONS, L.dur);

  const required = [...o.requiredWarnings];
  const contextual = contextualWarningChoices(caseData).filter((w) => !required.includes(w));
  const targetCount = Math.max(4, Math.min(7, contextual.length + 2));
  const distractors = [...contextual];
  const available = shuffle((WARNING_DISTRACTORS[caseData.specialty] || WARNING_DISTRACTORS.default)
    .filter((w) => WARNING_LIBRARY.includes(w) && !required.includes(w) && !distractors.includes(w)));
  for (const w of available) {
    if (distractors.length >= targetCount) break;
    distractors.push(w);
  }
  const filler = shuffle(WARNING_LIBRARY.filter((w) => !required.includes(w) && !distractors.includes(w)));
  for (const w of filler) {
    if (distractors.length >= targetCount) break;
    distractors.push(w);
  }
  const warningList = shuffle([...new Set([...required, ...distractors])]);

  els.warningOptions.innerHTML = warningList.map((w) => `
    <label class="warning-option">
      <input type="checkbox" name="warning" value="${escapeHTML(w)}" />
      <span class="warn-box" aria-hidden="true"></span>
      <span>${escapeHTML(L.warn(w))}</span>
    </label>`).join('');

  clearRxError();
}

function syncOptionStyles(container) {
  container.querySelectorAll('input').forEach((input) => {
    input.closest('.diagnosis-option, .med-option, .warning-option')?.classList.toggle('selected', input.checked);
  });
}

function clearRxError() {
  els.rxError.hidden = true;
  els.rxError.textContent = '';
}

function showRxError(message) {
  els.rxError.textContent = message;
  els.rxError.hidden = false;
}

function handleOptionChange(e) {
  syncOptionStyles(e.currentTarget);
  clearRxError();
  state.audio.chime('tick');
}

function readSelection() {
  const diagnosisInput = els.rxForm.querySelector('input[name="diagnosis"]:checked');
  const medInput = els.rxForm.querySelector('input[name="medication"]:checked');
  return {
    diagnosisId: diagnosisInput ? diagnosisInput.value : null,
    medId: medInput ? medInput.value : null,
    freq: els.freqSelect.value,
    meal: els.mealSelect.value,
    dur: els.durSelect.value,
    warnings: Array.from(els.warningOptions.querySelectorAll('input[name="warning"]:checked')).map((i) => i.value)
  };
}

function validateSelection(sel) {
  if (!sel.diagnosisId) return { field: 'diagnosis', message: t('rx.error.diagnosis') };
  if (!sel.medId) return { field: 'med', message: t('rx.error.med') };
  if (!sel.freq) return { field: 'freq', message: t('rx.error.freq') };
  if (!sel.meal) return { field: 'meal', message: t('rx.error.meal') };
  if (!sel.dur) return { field: 'dur', message: t('rx.error.dur') };
  if (!sel.warnings.length) return { field: 'warn', message: t('rx.error.warn') };
  return null;
}

function focusField(field) {
  if (field === 'diagnosis') els.diagnosisOptions.querySelector('input')?.focus();
  else if (field === 'med') els.medOptions.querySelector('input')?.focus();
  else if (field === 'freq') els.freqSelect.focus();
  else if (field === 'meal') els.mealSelect.focus();
  else if (field === 'dur') els.durSelect.focus();
  else if (field === 'warn') els.warningOptions.querySelector('input')?.focus();
}

const BENIGN_FULL_COURSE_WARNING = 'Complete full course even if feeling better';
const BENIGN_ALCOHOL_WARNINGS = new Set(['Strictly avoid alcohol', 'Avoid excessive alcohol']);

/** General good advice that should never cost reputation (completing a 5+ day course, avoiding alcohol). */
function isBenignCounselling(warning, selection) {
  const w = String(warning || '').trim();
  if (w === BENIGN_FULL_COURSE_WARNING) return durationToDays(selection && selection.dur) >= 5;
  return BENIGN_ALCOHOL_WARNINGS.has(w);
}

function evaluatePrescription(caseData, med, sel) {
  const o = caseData.options;
  const outcomes = caseData.outcomes;
  const diagnosisOK = sel.diagnosisId === caseData.id;
  const freqOK = sel.freq === o.correctFrequency;
  const mealOK = sel.meal === o.correctMealTiming;
  const durOK = sel.dur === o.correctDuration;
  const missingWarnings = o.requiredWarnings.filter((w) => !sel.warnings.includes(w));
  const extraWarnings = sel.warnings.filter((w) => !o.requiredWarnings.includes(w));
  const warningsOK = missingWarnings.length === 0;

  // The four core pillars are medication, frequency, meal timing and duration.
  const medOK = med.tier === 'optimal' || med.tier === 'acceptable';
  const scheduleErrors = (freqOK ? 0 : 1) + (mealOK ? 0 : 1) + (durOK ? 0 : 1);

  // Missing required warnings / extra non-required warnings are coaching tips only:
  // -2% per missed required warning, -2% per contradictory extra warning,
  // -1% per off-target extra warning, 0 for supportive/consistent advice.
  const warningFeedback = extraWarnings.map((w) => classifyExtraWarning(w, caseData, med));
  const supportiveWarnings = warningFeedback.filter((d) => d.category === 'consistent');
  const contradictoryWarnings = warningFeedback.filter((d) => d.category === 'contradictory');
  const offTargetWarnings = warningFeedback.filter((d) => d.category === 'off_target');
  const penalizedMissing = missingWarnings.filter((w) => !isBenignCounselling(w, sel));
  const warningRepPenalty = penalizedMissing.length * 2
    + contradictoryWarnings.reduce((sum, d) => sum + d.penalty, 0)
    + offTargetWarnings.reduce((sum, d) => sum + d.penalty, 0);

  let status;
  let outcomeKey;
  let outcomeText;

  if (med.tier === 'dangerous') {
    // 1. Fatal outcome (dangerous drug selected)
    status = 'critical';
    outcomeKey = 'dangerous';
    outcomeText = outcomes.dangerous;
  } else if (med.tier === 'wrong' || scheduleErrors > 0) {
    // 2. Wrong treatment or ANY wrong dosing pillar (frequency, meal timing or duration):
    //    the outcome is always Adverse Reaction / Worsening (outcomes.wrong).
    status = 'worsening';
    outcomeKey = 'wrong';
    outcomeText = outcomes.wrong;
  } else {
    // Core cure: ALL 4 pillars must match exactly (medication + frequency + meal timing + duration).
    // Counselling differences in Step 5 never block recovery.
    status = 'improving';
    outcomeKey = 'optimal';
    outcomeText = med.tier === 'optimal'
      ? outcomes.optimal
      : `The patient improves on ${med.label}. This is a clinically acceptable alternative to first-line therapy for this presentation.`;
  }

  return {
    status, outcomeKey, outcomeText, tier: med.tier,
    diagnosisOK,
    freqOK, mealOK, durOK, warningsOK, medOK, scheduleErrors,
    missingWarnings, extraWarnings, warningFeedback,
    supportiveWarnings, contradictoryWarnings, offTargetWarnings,
    warningRepPenalty
  };
}

/** Groups the extra-warning classifications for an entry (recomputing for legacy entries). */
function warningFeedbackGroups(entry) {
  let list = entry && entry.warningFeedback;
  if (!Array.isArray(list)) {
    const required = new Set((entry.caseData.options && entry.caseData.options.requiredWarnings) || []);
    const extras = ((entry.selection && entry.selection.warnings) || []).filter((w) => !required.has(w));
    list = extras.map((w) => classifyExtraWarning(w, entry.caseData, entry.med));
  }
  return {
    all: list,
    consistent: list.filter((d) => d.category === 'consistent'),
    contradictory: list.filter((d) => d.category === 'contradictory'),
    off_target: list.filter((d) => d.category === 'off_target')
  };
}

/** Resolves the selected and correct diagnosis labels in the active language for an entry. */
function diagnosisLabels(entry) {
  const correctCase = entry.caseData;
  const selectedCase = entry.diagnosisSelected
    || state.cases.find((c) => c.id === (entry.selection && entry.selection.diagnosisId))
    || null;
  return {
    selected: selectedCase ? getDiagnosisLabel(selectedCase, state.lang) : '',
    correct: getDiagnosisLabel(correctCase, state.lang),
    correctCase,
    selectedCase
  };
}

/* ------------------------------------------------------------------ */
/*  Outcome narrative (choice-accurate + bilingual)                    */
/* ------------------------------------------------------------------ */

function localizedCaseOutcome(caseData, key) {
  const table = caseData && caseData.outcomes_ne;
  return state.lang === 'ne' && table && table[key] ? table[key] : '';
}

function joinWithConjunction(parts) {
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0];
  const head = parts.slice(0, -1).join(', ');
  const last = parts[parts.length - 1];
  return state.lang === 'ne' ? `${head} र ${last}` : `${head} and ${last}`;
}

/** Describes the actual dosing-pillar mismatches (frequency, meal timing, duration). */
function scheduleIssues(entry) {
  const o = entry.caseData.options;
  const sel = entry.selection;
  const ne = state.lang === 'ne';
  const issues = [];

  if (!entry.freqOK) {
    issues.push(ne
      ? `औषधि सेवन आवृत्ति ${L.freq(sel.freq)} राखियो, तर सिफारिस ${L.freq(o.correctFrequency)} थियो`
      : `the dosing frequency was ${L.freq(sel.freq)} instead of the recommended ${L.freq(o.correctFrequency)}`);
  }
  if (!entry.mealOK) {
    issues.push(ne
      ? `औषधि ${L.meal(sel.meal)} दिइयो, तर ${L.meal(o.correctMealTiming)} हुनुपर्थ्यो`
      : `the medicine was taken ${L.meal(sel.meal)} instead of ${L.meal(o.correctMealTiming)}`);
  }
  if (!entry.durOK) {
    issues.push(ne
      ? `उपचार अवधि ${L.dur(sel.dur)} राखियो, तर ${L.dur(o.correctDuration)} आवश्यक थियो`
      : `the course ran ${L.dur(sel.dur)} instead of ${L.dur(o.correctDuration)}`);
  }
  return issues;
}

/** Names the counselling gaps as coaching tips without implying they blocked the cure. */
function warningCoachingNote(entry) {
  const missed = (entry.missingWarnings || []).map((w) => L.warn(w));
  const feedback = warningFeedbackGroups(entry);
  const contradictory = feedback.contradictory.map((d) => L.warn(d.warning));
  const offTarget = feedback.off_target.map((d) => L.warn(d.warning));
  const parts = [];
  if (missed.length) parts.push(t('result.note.missed', { list: missed.join('; ') }));
  if (contradictory.length) parts.push(t('result.note.contradictory', { list: contradictory.join('; ') }));
  if (offTarget.length) parts.push(t('result.note.offTarget', { list: offTarget.join('; ') }));
  if (!parts.length) return '';
  return ` ${t('result.note.warning', { detail: joinWithConjunction(parts) })}`;
}

/** Builds the "What happened" narrative in the active language from the actual choices. */
function buildOutcomeNarrative(entry) {
  const caseData = entry.caseData;
  const med = entry.med;
  const ne = state.lang === 'ne';

  if (entry.status === 'improving') {
    // All 4 core pillars matched: describe recovery. Counselling differences in Step 5
    // are coaching tips only and never change the cure narrative.
    let base;
    if (entry.med.tier === 'acceptable') {
      base = t('result.acceptableOutcome', { med: med.label });
    } else {
      base = localizedCaseOutcome(caseData, 'optimal')
        || (ne ? t('result.optimalOutcome', { med: med.label }) : caseData.outcomes.optimal);
    }
    return base + warningCoachingNote(entry);
  }

  if (entry.outcomeKey === 'dangerous') {
    return localizedCaseOutcome(caseData, 'dangerous')
      || (ne ? t('result.dangerousOutcome') : caseData.outcomes.dangerous);
  }

  const wrongOutcome = localizedCaseOutcome(caseData, 'wrong')
    || (ne ? t('result.wrongOutcome') : caseData.outcomes.wrong);

  // Wrong medication: use the case's outcomes.wrong narrative as-is.
  if (entry.med.tier === 'wrong' || entry.med.tier === 'dangerous') return wrongOutcome;

  // Appropriate medication (optimal/acceptable) with a wrong dosing pillar:
  // confirm the drug choice was right, then name only the exact schedule
  // field(s) that were wrong (frequency, meal timing, duration).
  const detail = joinWithConjunction(scheduleIssues(entry));
  if (!detail) return wrongOutcome;
  const intro = t('result.scheduleErrorIntro');
  return ne ? `${intro} ${detail}।` : `${intro} ${detail}.`;
}

function scoreFor(ev) {
  // Core-pillar scoring matrix + small coaching penalty for counselling gaps.
  let rep;
  let funds;
  if (ev.status === 'critical') {
    rep = -25; funds = -300;                                             // dangerous drug
  } else if (ev.status === 'worsening') {
    if (ev.tier === 'wrong') { rep = -12; funds = -100; }                // wrong medication
    else { rep = -5; funds = 40; }                                      // right drug, any wrong schedule pillar
  } else if (ev.tier === 'optimal') {
    rep = 10; funds = 200;                                              // optimal cure
  } else {
    rep = 6; funds = 120;                                               // acceptable cure
  }
  rep -= (ev.warningRepPenalty || 0);
  // Working diagnosis: +2% for the correct diagnosis, -2% for a wrong diagnosis.
  // A wrong diagnosis is coaching feedback only and never changes the treatment status.
  if (ev.diagnosisOK === true) rep += 2;
  else if (ev.diagnosisOK === false) rep -= 2;
  return { rep, funds };
}

function checkGameOver() {
  // Plan Section 6 game-over conditions, checked immediately after each outcome resolves.
  // Return a translation descriptor rather than a fixed-language string so the review screen can follow the language toggle.
  if (state.reputation <= 0) return { key: 'gameover.rep' };
  if (state.fatalities >= 3) return { key: 'gameover.fat' };
  const resolved = state.cured + state.complications + state.fatalities;
  if (resolved >= 5 && state.fatalities > state.cured) {
    return { key: 'gameover.resolved', vars: { resolved, fatalities: state.fatalities, cured: state.cured } };
  }
  return null;
}

function handlePrescribe() {
  const cur = state.current;
  if (!cur || !cur.unlocked || state.over) return;

  const sel = readSelection();
  const problem = validateSelection(sel);
  if (problem) {
    showRxError(problem.message);
    focusField(problem.field);
    state.audio.chime('warning');
    return;
  }

  const med = cur.caseData.options.medications.find((m) => m.id === sel.medId);
  if (!med) return;

  state.audio.chime('click');
  const ev = evaluatePrescription(cur.caseData, med, sel);
  applyOutcome(cur.caseData, med, sel, ev);
}

function applyOutcome(caseData, med, sel, ev) {
  const cur = state.current;
  if (!cur || state.over) return;
  cur.dispensed = true;

  // Stop any replay still speaking.
  state.speechToken++;
  state.audio.cancelSpeech();
  if (state.toastTimeout) { clearTimeout(state.toastTimeout); state.toastTimeout = null; }
  els.toast.hidden = true;
  els.speechBubble.classList.remove('speaking');
  els.speakingIndicator.classList.add('done');
  els.speakingIndicator.textContent = t('clinic.historyComplete');

  const score = scoreFor(ev);
  const prevRep = state.reputation;
  const prevFunds = state.funds;
  state.reputation = clamp(state.reputation + score.rep, 0, 100);
  state.funds = Math.round(state.funds + score.funds);
  const actualRep = Math.round(state.reputation - prevRep);
  const actualFunds = Math.round(state.funds - prevFunds);

  let bumped = null;
  if (ev.status === 'improving') { state.cured++; bumped = 'cured'; }
  else if (ev.status === 'worsening') { state.complications++; bumped = 'complications'; }
  else { state.fatalities++; bumped = 'fatalities'; }
  updateHUD(bumped);
  recordCareerOutcome(ev);

  // Patient facial expression reacts to the outcome.
  const fig = state.patientLayer?.querySelector('.patient-figure');
  if (fig) {
    fig.classList.remove('leaving');
    fig.dataset.expr = ev.status === 'improving' ? 'relieved' : ev.status === 'critical' ? 'distressed' : 'feverish';
  }

  const totalDays = durationToDays(sel.dur);
  const entry = {
    id: `entry_${++state.trackerSeq}`,
    caseData,
    patient: caseData.patient,
    med,
    selection: { ...sel, warnings: [...sel.warnings] },
    diagnosisOK: ev.diagnosisOK === true,
    diagnosisSelected: state.cases.find((c) => c.id === sel.diagnosisId) || null,
    status: ev.status,
    outcomeKey: ev.outcomeKey,
    outcomeText: ev.outcomeText,
    pearl: caseData.clinicalPearl,
    totalDays,
    day: 1,
    elapsed: 0,
    complete: false,
    freqOK: ev.freqOK,
    mealOK: ev.mealOK,
    durOK: ev.durOK,
    warningsOK: ev.warningsOK,
    medOK: ev.medOK,
    scheduleErrors: ev.scheduleErrors,
    warningRepPenalty: ev.warningRepPenalty || 0,
    missingWarnings: ev.missingWarnings,
    extraWarnings: ev.extraWarnings,
    warningFeedback: ev.warningFeedback || [],
    supportiveWarnings: ev.supportiveWarnings || [],
    contradictoryWarnings: ev.contradictoryWarnings || [],
    offTargetWarnings: ev.offTargetWarnings || [],
    repDelta: actualRep,
    fundsDelta: actualFunds,
    createdAt: Date.now()
  };
  entry.outcomeText = buildOutcomeNarrative(entry);

  state.tracker.unshift(entry);
  state.history.push(entry);
  els.trackerEmpty.hidden = true;
  els.trackerCount.textContent = String(state.tracker.length);
  els.trackerList.insertAdjacentHTML('afterbegin', renderTrackerCard(entry));

  closeChart();

  const overReason = checkGameOver();
  if (overReason) {
    state.over = true;
    clearPauseTimers();
  }

  state.lastResult = { entry, overReason };
  renderResult(entry, overReason);
  els.rxForm.hidden = true;
  els.rxResult.hidden = false;
  els.rxPanel.classList.remove('unlocked-pulse');
  if (overReason) {
    // Show the last outcome briefly, then transition to the review screen.
    state.reviewTimeout = setTimeout(() => showReview(overReason, 'gameover'), 1700);
  }
  requestAnimationFrame(() => {
    try { els.rxResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch { /* older browsers */ }
  });
}

/* ------------------------------------------------------------------ */
/*  Result panel                                                       */
/* ------------------------------------------------------------------ */

function statusText(status, field) {
  return L.status(status, field);
}

/** Distinct concise tag for the result banner so it never repeats the main heading verbatim. */
function resultBannerTag(entry) {
  if (entry.status === 'critical') return t('result.tag.fatal');
  if (entry.status === 'worsening') {
    return entry.med.tier === 'wrong' ? t('result.tag.wrongDrug') : t('result.tag.suboptimalPlan');
  }
  return statusText(entry.status, 'full');
}

function renderResult(entry, overReason) {
  const meta = STATUS_META[entry.status];
  const medOK = entry.med.tier === 'optimal' || entry.med.tier === 'acceptable';
  const tierText = t(`tier.${entry.med.tier}`);

  let title = statusText(entry.status, 'resultTitle');
  if (entry.status === 'improving') {
    title = t(entry.med.tier === 'optimal' ? 'result.title.optimal' : 'result.title.acceptable');
  }

  const o = entry.caseData.options;
  const dx = diagnosisLabels(entry);
  const items = [];
  if (entry.diagnosisOK) {
    items.push(`<div class="breakdown-item ok" data-diagnosis="correct"><span class="bd-icon" aria-hidden="true">✓</span><span><strong>${escapeHTML(t('diagnosis.working'))}:</strong> ${escapeHTML(dx.correct)} <span class="dx-rep-note">(+2%)</span></span></div>`);
  } else {
    const dxWrongText = t('diagnosis.wrongCard', { selected: dx.selected || t('pearl.noneSelected'), correct: dx.correct }).replace(/^⚠️\s*/, '');
    items.push(`<div class="breakdown-item tip" data-diagnosis="wrong"><span class="bd-icon" aria-hidden="true">⚠</span><span>${escapeHTML(dxWrongText)} <span class="dx-rep-note">(−2%)</span></span></div>`);
  }
  const scheduleItem = (ok, labelKey, chosenText, correctText) => {
    // Every dosing pillar (frequency, meal timing, duration) must match exactly.
    const cls = ok ? 'ok' : 'bad';
    const icon = ok ? '✓' : '✕';
    return `<div class="breakdown-item ${cls}"><span class="bd-icon" aria-hidden="true">${icon}</span><span><strong>${escapeHTML(t(labelKey))}:</strong> ${escapeHTML(chosenText)}${ok ? '' : ` — ${escapeHTML(t('result.correct'))} ${escapeHTML(correctText)}`}</span></div>`;
  };
  items.push(`<div class="breakdown-item ${medOK ? 'ok' : 'bad'}"><span class="bd-icon" aria-hidden="true">${medOK ? '✓' : '✕'}</span><span><strong>${escapeHTML(t('result.medication'))}:</strong> ${escapeHTML(entry.med.label)} — ${escapeHTML(tierText)}</span></div>`);
  items.push(scheduleItem(entry.freqOK, 'result.frequency', L.freq(entry.selection.freq), L.freq(o.correctFrequency)));
  items.push(scheduleItem(entry.mealOK, 'result.meal', L.meal(entry.selection.meal), L.meal(o.correctMealTiming)));
  items.push(scheduleItem(entry.durOK, 'result.duration', L.dur(entry.selection.dur), L.dur(o.correctDuration)));

  const missingWarnings = entry.missingWarnings || [];
  const warningPenalty = entry.warningRepPenalty || 0;
  const missingPenalized = missingWarnings.filter((w) => !isBenignCounselling(w, entry.selection)).length;
  const feedback = warningFeedbackGroups(entry);
  if (entry.warningsOK) {
    items.push(`<div class="breakdown-item ok"><span class="bd-icon" aria-hidden="true">✓</span><span><strong>${escapeHTML(t('result.warnings'))}</strong> ${escapeHTML(t('result.warningsAll'))}</span></div>`);
  } else {
    const missedKey = missingWarnings.length > 1 ? 'result.missedWarnings' : 'result.missedWarning';
    const noPenalty = missingPenalized === 0 ? ` (${t('result.noRepPenalty')})` : '';
    items.push(`<div class="breakdown-item tip"><span class="bd-icon" aria-hidden="true">⚠</span><span><strong>${escapeHTML(t(missedKey))}</strong> ${escapeHTML(missingWarnings.map(L.warn).join('; '))}${escapeHTML(noPenalty)}</span></div>`);
  }
  if (feedback.consistent.length) {
    items.push(`<div class="breakdown-item ok warning-feedback" data-warning-category="consistent"><span class="bd-icon" aria-hidden="true">✓</span><span><strong>${escapeHTML(t('result.supportiveCounselling'))}</strong> ${escapeHTML(feedback.consistent.map((d) => L.warn(d.warning)).join('; '))} <span class="warning-penalty-note">(${escapeHTML(t('result.noRepPenalty'))})</span></span></div>`);
  }
  for (const d of feedback.contradictory) {
    items.push(`<div class="breakdown-item warn warning-feedback" data-warning-category="contradictory"><span class="bd-icon" aria-hidden="true">⚠</span><span><strong>${escapeHTML(t('result.contradictoryWarning'))}</strong> ${escapeHTML(L.warn(d.warning))}<span class="warning-reason">${escapeHTML(warningReasonText(d))}</span></span></div>`);
  }
  for (const d of feedback.off_target) {
    items.push(`<div class="breakdown-item tip warning-feedback" data-warning-category="off_target"><span class="bd-icon" aria-hidden="true">ℹ</span><span><strong>${escapeHTML(t('result.offTargetWarning'))}</strong> ${escapeHTML(L.warn(d.warning))}<span class="warning-reason">${escapeHTML(warningReasonText(d))}</span></span></div>`);
  }
  if (warningPenalty > 0) {
    items.push(`<div class="breakdown-item tip warning-feedback coaching-summary"><span class="bd-icon" aria-hidden="true">⚠</span><span>${escapeHTML(t('result.coachingPenalty', { n: warningPenalty }))}</span></div>`);
  }

  const repClass = entry.repDelta > 0 ? 'plus' : entry.repDelta < 0 ? 'minus' : 'neutral';
  const fundsClass = entry.fundsDelta > 0 ? 'plus' : entry.fundsDelta < 0 ? 'minus' : 'neutral';
  const statDelta = entry.status === 'improving'
    ? `<span class="delta plus">${escapeHTML(t('result.curedPlus'))}</span>`
    : entry.status === 'worsening'
      ? `<span class="delta minus">${escapeHTML(t('result.compPlus'))}</span>`
      : `<span class="delta minus">${escapeHTML(t('result.fatPlus'))}</span>`;

  els.rxResult.innerHTML = `
    <div class="result-card" data-status="${entry.status}">
      <div class="result-top">
        <div class="result-icon" aria-hidden="true">${meta.icon}</div>
        <div class="result-heading">
          <div class="result-kicker">${escapeHTML(t('result.discharged', { specialty: L.specialty(entry.caseData.specialty), med: entry.med.label }))}</div>
          <div class="result-title-row">
            <h2 class="result-title">${escapeHTML(title)}</h2>
            <span class="result-badge" title="${escapeHTML(statusText(entry.status, 'full'))}">${escapeHTML(resultBannerTag(entry))}</span>
          </div>
        </div>
      </div>
      <p class="result-outcome">${escapeHTML(buildOutcomeNarrative(entry))}</p>
      <div class="result-breakdown">${items.join('')}</div>
      <div class="result-pearl"><strong>${escapeHTML(t('result.clinicalPearl'))}</strong>${escapeHTML(getCasePearl(entry.caseData, state.lang))}</div>
      <div class="result-actions">
        <div class="result-deltas">
          <span class="delta ${repClass}">${escapeHTML(t('result.reputation'))} ${entry.repDelta > 0 ? '+' : ''}${entry.repDelta}%</span>
          <span class="delta ${fundsClass}">${escapeHTML(t('result.funds'))} ${entry.fundsDelta >= 0 ? '+' : '-'}${formatMoney(Math.abs(entry.fundsDelta))}</span>
          ${statDelta}
        </div>
        ${overReason
          ? `<span class="pill pill-teal">${escapeHTML(t('result.preparingReview'))}</span>`
          : `<button type="button" class="btn btn-primary btn-lg" id="nextPatientBtn">
               ${escapeHTML(t('result.nextPatient'))}
               <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
             </button>`}
      </div>
    </div>`;

  const nextBtn = $id('nextPatientBtn');
  if (nextBtn) nextBtn.addEventListener('click', continueToNextPatient);
}

function continueToNextPatient() {
  if (state.over || !state.current) return;
  state.audio.chime('click');
  state.speechToken++;
  state.audio.cancelSpeech();

  const cur = state.current;
  state.lastResult = null;
  els.rxResult.hidden = true;
  els.rxForm.hidden = true;
  els.rxLocked.hidden = false;
  els.rxLocked.innerHTML = getRxLockedHTML();
  els.speechBubble.classList.remove('speaking');
  els.speechArea.hidden = true;
  els.caseChip.hidden = true;
  closeChart();

  const fig = state.patientLayer?.querySelector('.patient-figure');
  if (fig) fig.classList.add('leaving');

  setTimeout(() => {
    if (state.over || state.current !== cur) return;
    state.patientLayer.innerHTML = '';
    state.current = null;
  }, 620);

  beginPause(3200 + Math.random() * 1400, 'next');
}

/* ------------------------------------------------------------------ */
/*  Live patient outcome tracker                                       */
/* ------------------------------------------------------------------ */

function trackerPct(entry) {
  if (entry.complete) return 100;
  // One treatment day = 4 s of real time (TICK_MS), so a Day-X course completes after X ticks.
  return clamp(Math.round(((entry.elapsed || 0) / entry.totalDays) * 100), 0, 100);
}

function renderTrackerCard(entry) {
  const p = entry.patient;
  const full = statusText(entry.status, 'full');
  const badge = statusText(entry.status, 'badge');
  const pct = trackerPct(entry);
  const progressLabel = t('tracker.progressA11y', { day: entry.day, total: entry.totalDays });
  const a11y = `${p.name}: ${full}. ${entry.complete ? t('tracker.completeA11y') : progressLabel}`;
  return `
    <article class="tracker-card${entry.complete ? ' complete' : ''}" data-entry-id="${entry.id}" data-status="${entry.status}"
      ${entry.complete ? 'tabindex="0" role="button"' : ''} aria-label="${escapeHTML(a11y)}">
      <div class="tracker-card-top">
        <div class="tracker-avatar">${Renderer.renderPatientAvatarSVG(entry.caseData, { size: 42 })}</div>
        <div class="tracker-who">
          <div class="tracker-name">${escapeHTML(p.name)}</div>
          <div class="tracker-drug">${escapeHTML(entry.med.label)}</div>
        </div>
        <span class="status-badge" title="${escapeHTML(full)}">${escapeHTML(badge)}</span>
      </div>
      <div class="tracker-progress-row">
        <span class="day-label">${escapeHTML(t('tracker.dayOf', { day: entry.day, total: entry.totalDays }))}</span>
        <span class="progress-pct">${pct}%</span>
      </div>
      <div class="progress-track" role="progressbar" aria-label="${escapeHTML(t('tracker.progressAria'))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="tracker-footer-note">
        <span>${escapeHTML(L.specialty(entry.caseData.specialty))}</span>
        <span class="pearl-link">${escapeHTML(entry.complete ? t('tracker.pearlLink') : t('tracker.inProgress'))}</span>
      </div>
    </article>`;
}

function updateTrackerCard(entry) {
  const card = els.trackerList.querySelector(`[data-entry-id="${entry.id}"]`);
  if (!card) return;
  const pct = trackerPct(entry);
  const p = entry.patient;
  const full = statusText(entry.status, 'full');

  card.classList.toggle('complete', entry.complete);
  const fill = card.querySelector('.progress-fill');
  if (fill) fill.style.width = `${pct}%`;
  const track = card.querySelector('.progress-track');
  if (track) track.setAttribute('aria-valuenow', String(pct));
  const dayLabel = card.querySelector('.day-label');
  if (dayLabel) dayLabel.textContent = t('tracker.dayOf', { day: entry.day, total: entry.totalDays });
  const pctLabel = card.querySelector('.progress-pct');
  if (pctLabel) pctLabel.textContent = `${pct}%`;
  const link = card.querySelector('.pearl-link');
  const progressLabel = t('tracker.progressA11y', { day: entry.day, total: entry.totalDays });
  const a11y = `${p.name}: ${full}. ${entry.complete ? t('tracker.completeA11y') : progressLabel}`;
  card.setAttribute('aria-label', a11y);
  if (entry.complete) {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    if (link) link.textContent = t('tracker.pearlLink');
  } else {
    card.removeAttribute('tabindex');
    card.removeAttribute('role');
    if (link) link.textContent = t('tracker.inProgress');
  }
}

function tickTracker() {
  if (state.over || !state.tracker.length) return;
  const completions = [];

  for (const entry of state.tracker) {
    if (entry.complete) continue;
    // One treatment day = TICK_MS of real time, anchored to when this prescription was signed.
    const elapsed = Math.min(entry.totalDays, Math.floor((Date.now() - entry.createdAt) / TICK_MS));
    if (elapsed === (entry.elapsed || 0) && elapsed < entry.totalDays) continue;
    entry.elapsed = elapsed;
    entry.day = Math.min(entry.totalDays, elapsed + 1);
    if (elapsed >= entry.totalDays) {
      entry.complete = true;
      entry.day = entry.totalDays;
    }
    updateTrackerCard(entry);
    if (entry.complete) completions.push(entry);
  }

  if (completions.length) {
    const last = completions[completions.length - 1];
    const name = last.patient.name;
    if (last.status === 'improving') {
      state.audio.chime('correct');
      showToast(t('tracker.toastCured', { name }));
    } else if (last.status === 'worsening') {
      state.audio.chime('warning');
      showToast(t('tracker.toastComp', { name }));
    } else {
      state.audio.chime('danger');
      showToast(t('tracker.toastFat', { name }));
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Toast                                                              */
/* ------------------------------------------------------------------ */

function showToast(message, duration = 3200) {
  if (state.toastTimeout) clearTimeout(state.toastTimeout);
  els.toast.textContent = message;
  els.toast.hidden = false;
  els.toast.style.animation = 'none';
  void els.toast.offsetWidth;
  els.toast.style.animation = '';
  state.toastTimeout = setTimeout(() => { els.toast.hidden = true; }, duration);
}

/* ------------------------------------------------------------------ */
/*  Clinical pearl modal                                               */
/* ------------------------------------------------------------------ */

function firstLineMed(caseData) {
  return caseData.options.medications.find((m) => m.tier === 'optimal') || caseData.options.medications.find((m) => m.tier === 'acceptable');
}

function renderPearlContent(entryId) {
  const entry = state.tracker.find((e) => e.id === entryId);
  if (!entry) return false;
  const c = entry.caseData;
  const p = c.patient;
  const firstLine = firstLineMed(c);
  const selectedWarnings = entry.selection.warnings.length
    ? entry.selection.warnings.map(L.warn).join('; ')
    : t('pearl.noneSelected');
  const correctWarnings = c.options.requiredWarnings.map(L.warn).join('; ');
  const happenedTone = entry.status === 'improving' ? 'good' : entry.status === 'critical' ? 'bad' : 'warn';

  // Color-code each expanded-detail box: green = correct core choice/exact match,
  // red = wrong/dangerous medication or wrong schedule pillar, amber = missed counselling.
  const medOK = entry.med.tier === 'optimal' || entry.med.tier === 'acceptable';
  const freqOK = entry.selection.freq === c.options.correctFrequency;
  const mealOK = entry.selection.meal === c.options.correctMealTiming;
  const durOK = entry.selection.dur === c.options.correctDuration;
  const missingRequired = c.options.requiredWarnings.filter((w) => !entry.selection.warnings.includes(w));
  const feedback = warningFeedbackGroups(entry);
  const hasCounsellingGap = missingRequired.length > 0 || feedback.contradictory.length > 0 || feedback.off_target.length > 0;
  const counsellingTone = hasCounsellingGap ? 'warn' : 'good';
  const counsellingBadge = hasCounsellingGap ? '⚠️' : '✓';
  const counsellingBadgeTitle = missingRequired.length
    ? t('review.chip.missedTitle')
    : feedback.contradictory.length
      ? t('review.chip.contradictoryTitle')
      : feedback.off_target.length
        ? t('review.chip.offTargetTitle')
        : t('review.correct');
  const rxBox = (labelKey, value, tone, badge, badgeTitle) => `<div class="pearl-rx-item is-${tone}">
      <span class="pearl-rx-label">${escapeHTML(t(labelKey))}<em class="pearl-rx-badge" title="${escapeHTML(badgeTitle)}">${badge}</em></span>
      <strong>${escapeHTML(value)}</strong>
    </div>`;
  const dx = diagnosisLabels(entry);
  const dxCard = entry.diagnosisOK
    ? `<div class="pearl-rx-item pearl-rx-item--wide pearl-dx-card is-good" data-diagnosis="correct">
        <span class="pearl-dx-title"><span class="pearl-dx-mark" aria-hidden="true">✓</span> ${escapeHTML(t('diagnosis.working'))}</span>
        <strong>${escapeHTML(dx.correct)}</strong>
      </div>`
    : `<div class="pearl-rx-item pearl-rx-item--wide pearl-dx-card is-warn" data-diagnosis="wrong">
        <strong>${escapeHTML(t('diagnosis.wrongCard', { selected: dx.selected || t('pearl.noneSelected'), correct: dx.correct }))}</strong>
      </div>`;
  const rxBoxes = [
    dxCard,
    rxBox('pearl.yourMed', entry.med.label, medOK ? 'good' : 'bad', medOK ? '✓' : '✗', t(medOK ? 'review.correct' : 'review.incorrect')),
    rxBox('pearl.freq', L.freq(entry.selection.freq), freqOK ? 'good' : 'bad', freqOK ? '✓' : '✗', t(freqOK ? 'review.correct' : 'review.incorrect')),
    rxBox('pearl.meal', L.meal(entry.selection.meal), mealOK ? 'good' : 'bad', mealOK ? '✓' : '✗', t(mealOK ? 'review.correct' : 'review.incorrect')),
    rxBox('pearl.duration', L.dur(entry.selection.dur), durOK ? 'good' : 'bad', durOK ? '✓' : '✗', t(durOK ? 'review.correct' : 'review.incorrect')),
    rxBox('pearl.counselling', selectedWarnings, counsellingTone, counsellingBadge, counsellingBadgeTitle)
  ].join('');
  const warningPenalty = entry.warningRepPenalty || 0;
  const warningFeedbackCards = [
    ...feedback.consistent.map((d) => `<div class="pearl-rx-item pearl-rx-item--wide is-good warning-feedback" data-warning-category="consistent">
        <span class="pearl-rx-label">${escapeHTML(t('result.supportiveCounselling'))}<em class="pearl-rx-badge" title="${escapeHTML(t('review.chip.supportiveTitle'))}">✓</em></span>
        <strong>${escapeHTML(L.warn(d.warning))}</strong>
        <p class="warning-reason">${escapeHTML(t('result.noRepPenalty'))}</p>
      </div>`),
    ...feedback.contradictory.map((d) => `<div class="pearl-rx-item pearl-rx-item--wide is-warn warning-feedback" data-warning-category="contradictory">
        <span class="pearl-rx-label">${escapeHTML(t('result.contradictoryWarning'))}<em class="pearl-rx-badge" title="${escapeHTML(t('review.chip.contradictoryTitle'))}">⚠</em></span>
        <strong>${escapeHTML(L.warn(d.warning))}</strong>
        <p class="warning-reason">${escapeHTML(warningReasonText(d))}</p>
      </div>`),
    ...feedback.off_target.map((d) => `<div class="pearl-rx-item pearl-rx-item--wide is-note warning-feedback" data-warning-category="off_target">
        <span class="pearl-rx-label">${escapeHTML(t('result.offTargetWarning'))}<em class="pearl-rx-badge" title="${escapeHTML(t('review.chip.offTargetTitle'))}">ℹ</em></span>
        <strong>${escapeHTML(L.warn(d.warning))}</strong>
        <p class="warning-reason">${escapeHTML(warningReasonText(d))}</p>
      </div>`),
    warningPenalty > 0
      ? `<div class="pearl-rx-item pearl-rx-item--wide is-warn warning-feedback coaching-summary" data-warning-category="coaching-summary">
          <strong>${escapeHTML(t('result.coachingPenalty', { n: warningPenalty }))}</strong>
        </div>`
      : ''
  ].join('');

  els.pearlContent.innerHTML = `
    <div class="pearl-top">
      <div class="pearl-avatar">${Renderer.renderPatientAvatarSVG(c, { size: 62 })}</div>
      <div>
        <div class="pearl-kicker">${escapeHTML(t('pearl.kicker', { specialty: L.specialty(c.specialty) }))}</div>
        <div class="pearl-name">${escapeHTML(p.name)}</div>
        <div class="pearl-meta">${escapeHTML(t('pearl.meta', { age: p.age, sex: L.sex(p.sex), difficulty: L.difficulty(c.difficulty) }))}</div>
      </div>
    </div>
    <div class="pearl-status">
      <span class="status-badge">${escapeHTML(statusText(entry.status, 'full'))}</span>
      <span class="pill pill-teal">${escapeHTML(entry.med.label)}</span>
      <span class="pill pill-teal">${escapeHTML(t('pearl.courseComplete'))}</span>
    </div>
    <div class="pearl-section pearl-callout pearl-callout--happened" data-tone="${happenedTone}">
      <h4>${escapeHTML(t('pearl.whatHappened'))}</h4>
      <p>${escapeHTML(buildOutcomeNarrative(entry))}</p>
    </div>
    <div class="pearl-rx">
      ${rxBoxes}
      ${warningFeedbackCards}
      <div class="pearl-rx-item"><span class="pearl-rx-label">${escapeHTML(t('pearl.repChange'))}</span><strong>${entry.repDelta > 0 ? '+' : ''}${entry.repDelta}% · ${escapeHTML(t('result.funds'))} ${entry.fundsDelta >= 0 ? '+' : '-'}${formatMoney(Math.abs(entry.fundsDelta))}</strong></div>
    </div>
    <div class="pearl-section pearl-callout pearl-callout--approach">
      <h4>${escapeHTML(t('pearl.firstLine'))}</h4>
      <p><strong>${escapeHTML(firstLine.label)}</strong> · ${escapeHTML(L.freq(c.options.correctFrequency))} · ${escapeHTML(L.meal(c.options.correctMealTiming))} · ${escapeHTML(L.dur(c.options.correctDuration))}.<br />
      <strong>${escapeHTML(t('pearl.essentialWarnings'))}</strong> ${escapeHTML(correctWarnings)}.</p>
    </div>
    <div class="pearl-pearl"><strong>${escapeHTML(t('review.pearl'))}</strong>${escapeHTML(getCasePearl(c, state.lang))}</div>`;
  return true;
}

function openPearl(entryId) {
  const entry = state.tracker.find((e) => e.id === entryId);
  if (!entry || !entry.complete) return;
  state.lastPearlFocus = document.activeElement;
  state.openPearlId = entryId;
  renderPearlContent(entryId);
  els.pearlModal.hidden = false;
  document.body.style.overflow = 'hidden';
  els.pearlCloseBtn.focus();
}

function closePearl() {
  state.openPearlId = null;
  if (els.pearlModal.hidden) return;
  els.pearlModal.hidden = true;
  document.body.style.overflow = '';
  const focusTarget = state.lastPearlFocus;
  if (focusTarget && document.contains(focusTarget) && typeof focusTarget.focus === 'function') {
    try { focusTarget.focus(); } catch { /* ignore */ }
  }
}

/* ------------------------------------------------------------------ */
/*  Review screen (Screen C)                                           */
/* ------------------------------------------------------------------ */

function reviewComponent({ label, value, ok, note = '', tip = false }) {
  const markTitle = t(ok ? 'review.correct' : tip ? 'review.minorMismatch' : 'review.incorrect');
  const itemClass = ok ? 'is-ok' : tip ? 'is-warn' : 'is-bad';
  const markClass = ok ? 'ok' : tip ? 'warn' : 'bad';
  const mark = ok ? '✓' : tip ? '⚠' : '✗';
  return `<li class="plan-component ${itemClass}">
    <span class="pc-mark ${markClass}" title="${escapeHTML(markTitle)}" aria-hidden="true">${mark}</span>
    <span class="pc-text">
      <span class="sr-only">${escapeHTML(markTitle)} — </span>
      <span class="pc-label">${escapeHTML(label)}</span>
      <strong class="pc-value">${escapeHTML(value)}</strong>
      ${note ? `<span class="pc-note">${escapeHTML(note)}</span>` : ''}
    </span>
  </li>`;
}

function renderReviewCard(entry) {
  const c = entry.caseData;
  const p = c.patient;
  const o = c.options;
  const firstLine = firstLineMed(c);
  const medOK = entry.med.tier === 'optimal' || entry.med.tier === 'acceptable';
  // An acceptable-tier drug that still cured the patient (warnings, meal timing and duration all followed)
  // is a clinically safe alternative. Show it in green with a "Valid Alternative" badge and place the
  // first-line reference directly below it for comparison.
  const isValidAlternative = entry.status === 'improving' && entry.med.tier === 'acceptable';

  // "Your prescription" box tone: green = cured, amber = partial care plan / complication, red = wrong drug or fatal.
  let tone;
  let toneIcon;
  let rxHeadline;
  let verdict;
  if (entry.status === 'improving') {
    tone = 'good';
    toneIcon = '✓';
    rxHeadline = t(entry.med.tier === 'optimal' ? 'review.rx.optimal' : 'review.rx.validAlt');
    verdict = t(entry.med.tier === 'optimal' ? 'review.verdict.correct' : 'review.verdict.validAlt');
  } else if (entry.status === 'critical') {
    tone = 'bad';
    toneIcon = '✗';
    rxHeadline = t('review.rx.fatal');
    verdict = t('review.verdict.fatal');
  } else if (entry.med.tier === 'wrong') {
    tone = 'bad';
    toneIcon = '✗';
    rxHeadline = t('review.rx.wrong');
    verdict = t('review.verdict.wrong');
  } else {
    tone = 'warn';
    toneIcon = '⚠';
    rxHeadline = t('review.rx.partial');
    verdict = t('review.verdict.partial');
  }

  const medNote = entry.med.tier === 'optimal'
    ? t('review.medNote.optimal')
    : entry.med.tier === 'acceptable'
      ? t('review.medNote.acceptable')
      : entry.med.tier === 'wrong'
        ? t('review.medNote.wrong', { med: firstLine.label })
        : t('review.medNote.dangerous', { med: firstLine.label });

  // Your prescription — per-component breakdown (the 4 structured core pillars).
  const rxComponents = [
    reviewComponent({ label: t('result.medication'), value: entry.med.label, ok: medOK, note: medNote }),
    reviewComponent({ label: t('result.frequency'), value: L.freq(entry.selection.freq), ok: entry.freqOK, note: entry.freqOK ? '' : t('review.guideline', { value: L.freq(o.correctFrequency) }) }),
    reviewComponent({ label: t('result.meal'), value: L.meal(entry.selection.meal), ok: entry.mealOK, note: entry.mealOK ? '' : t('review.guideline', { value: L.meal(o.correctMealTiming) }) }),
    reviewComponent({ label: t('result.duration'), value: L.dur(entry.selection.dur), ok: entry.durOK, note: entry.durOK ? '' : t('review.guideline', { value: L.dur(o.correctDuration) }) })
  ].join('');

  // First-line plan — all components are correct by definition.
  const firstLineComponents = [
    reviewComponent({ label: t('result.medication'), value: firstLine.label, ok: true, note: firstLine.tier === 'optimal' ? t('review.medNote.optimal') : t('review.medNote.acceptable') }),
    reviewComponent({ label: t('result.frequency'), value: L.freq(o.correctFrequency), ok: true }),
    reviewComponent({ label: t('result.meal'), value: L.meal(o.correctMealTiming), ok: true }),
    reviewComponent({ label: t('result.duration'), value: L.dur(o.correctDuration), ok: true })
  ].join('');

  // Warnings are coaching tips: ✓ required/supportive, ⚠ contradictory, ℹ off-target, ⚠ missed —
  // never red errors that imply treatment failure.
  const selectedWarnings = entry.selection.warnings || [];
  const feedback = warningFeedbackGroups(entry);
  const feedbackByWarning = new Map(feedback.all.map((d) => [d.warning, d]));
  const warningChips = [];
  for (const w of selectedWarnings) {
    const required = o.requiredWarnings.includes(w);
    if (required) {
      warningChips.push(`<span class="plan-chip ok" title="${escapeHTML(t('review.chip.coveredTitle'))}">
          <span class="chip-mark" aria-hidden="true">✓</span>${escapeHTML(L.warn(w))}
        </span>`);
    } else {
      const d = feedbackByWarning.get(w) || classifyExtraWarning(w, c, entry.med);
      if (d.category === 'consistent') {
        warningChips.push(`<span class="plan-chip ok supportive" data-warning-category="consistent" title="${escapeHTML(t('review.chip.supportiveTitle'))}">
            <span class="chip-mark" aria-hidden="true">✓</span>${escapeHTML(L.warn(w))}<em>${escapeHTML(t('review.chip.supportive'))}</em>
          </span>`);
      } else if (d.category === 'contradictory') {
        warningChips.push(`<span class="plan-chip tip contradictory" data-warning-category="contradictory" title="${escapeHTML(t('review.chip.contradictoryTitle'))}">
            <span class="chip-mark" aria-hidden="true">⚠</span>${escapeHTML(L.warn(w))}<em>${escapeHTML(t('review.chip.contradictory'))}</em>
          </span>`);
      } else {
        warningChips.push(`<span class="plan-chip tip off-target" data-warning-category="off_target" title="${escapeHTML(t('review.chip.offTargetTitle'))}">
            <span class="chip-mark" aria-hidden="true">ℹ</span>${escapeHTML(L.warn(w))}<em>${escapeHTML(t('review.chip.offTarget'))}</em>
          </span>`);
      }
    }
  }
  if (!selectedWarnings.length) {
    warningChips.push(`<span class="plan-chip tip" title="${escapeHTML(t('review.chip.missedTitle'))}"><span class="chip-mark" aria-hidden="true">⚠</span>${escapeHTML(t('review.noWarningsSelected'))}<em>${escapeHTML(t('review.chip.missed'))}</em></span>`);
  }
  const missingWarnings = entry.missingWarnings || [];
  for (const w of missingWarnings) {
    warningChips.push(`<span class="plan-chip tip" title="${escapeHTML(t('review.chip.missedTitle'))}"><span class="chip-mark" aria-hidden="true">⚠</span>${escapeHTML(L.warn(w))}<em>${escapeHTML(t('review.chip.missed'))}</em></span>`);
  }
  const hasCoachingGap = !entry.warningsOK || feedback.contradictory.length > 0 || feedback.off_target.length > 0;
  const coachingDetails = [...feedback.contradictory, ...feedback.off_target]
    .map((d) => `<span class="plan-coaching-detail" data-warning-category="${d.category}"><strong>${escapeHTML(L.warn(d.warning))}:</strong> ${escapeHTML(warningReasonText(d))}</span>`)
    .join('');
  const coachingNote = hasCoachingGap
    ? `<div class="plan-coaching-note">${escapeHTML((entry.warningRepPenalty || 0) > 0
        ? t('review.coachingPenalty', { n: entry.warningRepPenalty })
        : t('review.coachingNoPenalty'))}${coachingDetails ? `<span class="plan-coaching-details">${coachingDetails}</span>` : ''}</div>`
    : '';
  const coveredCount = o.requiredWarnings.length - missingWarnings.length;
  const essentialChips = o.requiredWarnings
    .map((w) => `<span class="plan-chip ok"><span class="chip-mark" aria-hidden="true">✓</span>${escapeHTML(L.warn(w))}</span>`)
    .join('');

  const dx = diagnosisLabels(entry);
  const dxReview = entry.diagnosisOK
    ? `<div class="review-diagnosis is-good" data-diagnosis="correct"><span aria-hidden="true">✓</span><span>${escapeHTML(t('diagnosis.working'))}: <strong>${escapeHTML(dx.correct)}</strong></span></div>`
    : `<div class="review-diagnosis is-warn" data-diagnosis="wrong"><span>${escapeHTML(t('diagnosis.wrongCard', { selected: dx.selected || t('pearl.noneSelected'), correct: dx.correct }))}</span></div>`;

  return `
    <article class="review-card" data-status="${entry.status}">
      <div class="review-card-head">
        <div class="review-avatar">${Renderer.renderPatientAvatarSVG(c, { size: 44 })}</div>
        <div class="review-who">
          <div class="review-card-name">${escapeHTML(p.name)} <small>· ${escapeHTML(t('review.ageSex', { age: p.age, sex: L.sex(p.sex) }))}</small></div>
          <div class="review-card-meta">${escapeHTML(t('review.meta', { specialty: L.specialty(c.specialty), difficulty: L.difficulty(c.difficulty), med: entry.med.label }))}</div>
        </div>
        <span class="status-badge">${escapeHTML(statusText(entry.status, 'full'))}</span>
      </div>
      <p class="review-card-outcome">${escapeHTML(buildOutcomeNarrative(entry))}</p>
      ${dxReview}
      <div class="review-boxes${isValidAlternative ? ' review-boxes--stacked' : ''}">
        <section class="review-plan-box plan-box--rx${isValidAlternative ? ' plan-box--valid-alt' : ''}" data-tone="${tone}" aria-label="${escapeHTML(`${t('review.rx.kicker')}: ${rxHeadline}`)}">
          <header class="plan-box-head">
            <span class="plan-box-icon" aria-hidden="true">${toneIcon}</span>
            <span class="plan-box-titles">
              <span class="plan-box-kicker">${escapeHTML(t('review.rx.kicker'))}</span>
              <strong class="plan-box-title">${escapeHTML(rxHeadline)}</strong>
            </span>
            <span class="plan-verdict${isValidAlternative ? ' plan-verdict--alt' : ''}">${escapeHTML(verdict)}</span>
          </header>
          <ul class="plan-components" aria-label="${escapeHTML(t('review.planComponentsAria'))}">${rxComponents}</ul>
          <div class="plan-warnings">
            <div class="plan-warnings-head">
              <span class="pc-label">${escapeHTML(t('review.warningsSelected'))}</span>
              <span class="plan-warn-count ${entry.warningsOK ? 'ok' : 'warn'}">${escapeHTML(t('review.essentialCovered', { covered: coveredCount, total: o.requiredWarnings.length }))}</span>
            </div>
            <div class="plan-warning-list">${warningChips.join('')}</div>
            ${coachingNote}
          </div>
        </section>

        <section class="review-plan-box plan-box--first" aria-label="${escapeHTML(`${t('review.first.title')}: ${t('review.first.kicker')}`)}">
          <header class="plan-box-head">
            <span class="plan-box-icon" aria-hidden="true">✓</span>
            <span class="plan-box-titles">
              <span class="plan-box-kicker">${escapeHTML(t('review.first.kicker'))}</span>
              <strong class="plan-box-title">${escapeHTML(t('review.first.title'))}</strong>
            </span>
            <span class="plan-verdict">${escapeHTML(t('review.first.reference'))}</span>
          </header>
          <ul class="plan-components" aria-label="${escapeHTML(t('review.firstComponentsAria'))}">${firstLineComponents}</ul>
          <div class="plan-warnings">
            <div class="plan-warnings-head">
              <span class="pc-label">${escapeHTML(t('review.essentialWarnings'))}</span>
              <span class="plan-warn-count ok">${escapeHTML(t('review.covered', { total: o.requiredWarnings.length }))}</span>
            </div>
            <div class="plan-warning-list">${essentialChips}</div>
          </div>
        </section>
      </div>
      <div class="review-pearl"><strong>${escapeHTML(t('review.pearl'))}</strong>${escapeHTML(getCasePearl(c, state.lang))}</div>
    </article>`;
}

function reviewStat(label, value, cls = '') {
  return `<div class="review-stat ${cls}"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`;
}

function resolveReasonText(reason) {
  if (!reason) return '';
  if (typeof reason === 'string') return reason;
  return t(reason.key, reason.vars || {});
}

function renderReviewScreen() {
  const gameover = state.reviewKind === 'gameover';
  els.reviewBadge.textContent = gameover ? '⚖' : '📋';
  els.reviewEyebrow.textContent = t(gameover ? 'review.gameOverEyebrow' : 'review.eyebrow');
  els.reviewTitle.textContent = t(gameover ? 'review.title.suspended' : 'review.title.shiftEnded');
  els.reviewReason.textContent = resolveReasonText(state.reviewReason);

  const repCls = state.reputation >= 65 ? 'good' : state.reputation >= 40 ? 'warn' : 'bad';
  els.reviewStats.innerHTML = [
    reviewStat(t('review.stat.rep'), `${Math.round(state.reputation)}%`, repCls),
    reviewStat(t('review.stat.funds'), formatMoney(state.funds), 'good'),
    reviewStat(t('review.stat.cured'), String(state.cured), 'good'),
    reviewStat(t('review.stat.comp'), String(state.complications), 'warn'),
    reviewStat(t('review.stat.fat'), String(state.fatalities), 'bad'),
    reviewStat(t('review.stat.consults'), String(state.consultCount))
  ].join('');

  const prescribed = state.history.length;
  els.postmortemSub.textContent = t(prescribed === 1 ? 'review.subOne' : 'review.subMany', { prescribed, seen: state.consultCount });
  els.reviewList.innerHTML = prescribed
    ? state.history.map(renderReviewCard).join('')
    : `<div class="review-empty">${escapeHTML(t('review.empty'))}</div>`;
}

function showReview(reason, kind = 'gameover') {
  clearAllClinicTimers();
  state.over = true;
  state.speechToken++;
  state.audio.cancelSpeech();
  closePearl();
  if (state.toastTimeout) { clearTimeout(state.toastTimeout); state.toastTimeout = null; }
  els.toast.hidden = true;

  state.reviewReason = reason;
  state.reviewKind = kind;
  finalizeCareerShift();
  renderReviewScreen();
  showScreen('review');
  if (kind === 'gameover') state.audio.chime('gameover'); else state.audio.chime('warning');
}

function endShiftEarly() {
  if (state.over) return;
  state.over = true;
  clearAllClinicTimers();
  state.speechToken++;
  state.audio.cancelSpeech();
  showReview({ key: 'review.reason.quit' }, 'quit');
}

/* ------------------------------------------------------------------ */
/*  Mute, reset, events                                                */
/* ------------------------------------------------------------------ */

function toggleMute() {
  state.audioMuted = !state.audioMuted;
  state.audio.setMuted(state.audioMuted);
  updateMuteUI();

  if (state.audioMuted) {
    const cur = state.current;
    if (cur && !cur.unlocked) {
      // Stop the voice mid-sentence but still unlock the pad: the subtitle is already on screen.
      state.speechToken++;
      finishSpeechUI(cur);
    } else {
      els.speechBubble.classList.remove('speaking');
      if (state.current) {
        els.speakingIndicator.classList.add('done');
        els.speakingIndicator.textContent = t('clinic.historyComplete');
      }
    }
    showToast(t('toast.muted'));
  } else {
    state.audio.chime('click');
    showToast(t('toast.audioOn'));
  }
}

function resetToStart() {
  clearAllClinicTimers();
  if (state.speechToken) state.speechToken++;
  state.audio.cancelSpeech();
  closeProfileModal();
  closePearl();
  closeChart();
  state.shiftCareerCounted = false;
  state.over = true;
  state.current = null;
  state.tracker = [];
  state.history = [];
  state.bag = [];
  state.lastCaseId = null;
  state.consultCount = 0;
  state.reputation = START_REPUTATION;
  state.funds = START_FUNDS;
  state.cured = 0;
  state.complications = 0;
  state.fatalities = 0;
  state.lastResult = null;
  state.openPearlId = null;
  state.reviewReason = null;
  state.reviewKind = 'quit';
  state.pauseEnd = 0;
  els.pauseBanner.hidden = true;
  els.toast.hidden = true;
  if (state.patientLayer) state.patientLayer.innerHTML = '';
  state.patientLayer = null;
  els.rxLocked.innerHTML = getRxLockedHTML();
  updateMuteUI();
  renderDoctorRoster();
  renderSelectedPreview();
  if (state.cases.length) populateSpecialtyFilter();
  updateProfileChips();
  showScreen('start');
}

function bindClinicEvents() {
  els.muteBtn.addEventListener('click', toggleMute);
  els.quitBtn.addEventListener('click', () => {
    if (state.over) return;
    state.audio.chime('click');
    endShiftEarly();
  });
  els.replayBtn.addEventListener('click', replayDialogue);
  els.chartToggleBtn.addEventListener('click', toggleChart);
  els.chartCloseBtn.addEventListener('click', () => { state.audio.chime('click'); closeChart(); });
  els.chartCloseBottomBtn.addEventListener('click', () => { state.audio.chime('click'); closeChart(); });
  els.chartBackdrop.addEventListener('click', (e) => {
    e.stopPropagation();
    if (els.chartDrawer.hidden) return;
    state.audio.chime('click');
    closeChart();
  });
  els.chartBody.addEventListener('click', (e) => {
    const clueBtn = e.target.closest && e.target.closest('[data-clue-unlock]');
    if (!clueBtn) return;
    e.preventDefault();
    e.stopPropagation();
    handleClueUnlockClick();
  });

  // Any interaction with the prescription pad dismisses the chart drawer.
  ['pointerdown', 'focusin'].forEach((type) => {
    els.rxPanel.addEventListener(type, () => {
      if (!els.chartDrawer.hidden || els.chartDrawer.classList.contains('is-open')) closeChart();
    }, true);
  });

  els.diagnosisOptions.addEventListener('change', handleOptionChange);
  els.medOptions.addEventListener('change', handleOptionChange);
  els.warningOptions.addEventListener('change', handleOptionChange);
  [els.freqSelect, els.mealSelect, els.durSelect].forEach((select) => {
    select.addEventListener('change', () => { clearRxError(); state.audio.chime('click'); });
  });
  els.rxForm.addEventListener('submit', (e) => { e.preventDefault(); handlePrescribe(); });
  els.prescribeBtn.addEventListener('click', (e) => { e.preventDefault(); handlePrescribe(); });

  els.trackerList.addEventListener('click', (e) => {
    const card = e.target.closest('.tracker-card');
    if (card && card.classList.contains('complete')) openPearl(card.dataset.entryId);
  });
  els.trackerList.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.tracker-card');
    if (card && card.classList.contains('complete')) {
      e.preventDefault();
      openPearl(card.dataset.entryId);
    }
  });

  els.pearlCloseBtn.addEventListener('click', closePearl);
  els.pearlModal.addEventListener('click', (e) => { if (e.target === els.pearlModal) closePearl(); });
  els.playAgainBtn.addEventListener('click', resetToStart);
}

function bindGlobalEvents() {
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.langBtn;
      if (next === state.lang) return;
      state.audio.chime('click');
      closeChart({ immediate: true });
      applyLanguage(next, { announce: true });
    });
  });

  // Clicking anywhere outside the chart drawer (or its toggle) slides it shut.
  document.addEventListener('click', (e) => {
    if (els.chartDrawer.hidden) return;
    if (e.target.closest && (e.target.closest('#chartDrawer') || e.target.closest('#chartToggleBtn'))) return;
    closeChart();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (state.profileModalOpen) closeProfileModal();
    else if (!els.pearlModal.hidden) closePearl();
    else if (!els.chartDrawer.hidden) closeChart();
  });

  // Browser Back closes the vitals modal instead of navigating away from the game.
  window.addEventListener('popstate', () => {
    if (!state.chartOpen) return;
    if (history.state && history.state.modal === 'vitals') return;
    state.chartHistoryPushed = false;
    closeChart({ fromPop: true });
  });

  window.addEventListener('beforeunload', (e) => {
    try { state.audio?.cancelSpeech(); } catch { /* ignore */ }
    const activeShift = document.body.dataset.screen === 'clinic' && !state.over;
    if (activeShift) {
      const message = t('clinic.leaveWarning');
      e.preventDefault();
      e.returnValue = message;
      return message;
    }
  });
}

/* ------------------------------------------------------------------ */
/*  Boot                                                               */
/* ------------------------------------------------------------------ */

// Read-only snapshot for the floating feedback widget (js/feedback.js).
// Keeps `state` module-private while still exposing the active case context
// (caseId, specialty, language, phase, screen) for bug reports.
window.__clinicState = () => {
  const caseData = state.current?.caseData || null;
  return {
    screen: document.body.dataset.screen || 'start',
    caseId: caseData?.id ?? null,
    lastCaseId: state.lastCaseId ?? null,
    specialty: caseData?.specialty ?? (state.specialty && state.specialty !== 'ALL' ? state.specialty : null),
    filterSpecialty: state.specialty || 'ALL',
    language: state.lang,
    phase: caseData?.phase ?? null,
    doctor: state.doctor?.name || null
  };
};

init();
