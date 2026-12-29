// Deterministic bilingual diagnosis labels for Dr. Bishnu's Clinic.
// Labels are derived from conditionSlug / clinicalPearl / pearl_ne, with curated overrides
// for source pearls that begin with management advice rather than a disease name.

const ACRONYMS = {
  g6pd: 'G6PD', hiv: 'HIV', hbv: 'HBV', hcv: 'HCV', ckd: 'CKD', acei: 'ACEI', ccb: 'CCB', nsaid: 'NSAID',
  gerd: 'GERD', ibs: 'IBS', pcos: 'PCOS', pbc: 'PBC', psc: 'PSC', fna: 'FNA', tsh: 'TSH', ecg: 'ECG',
  mri: 'MRI', dvt: 'DVT', pe: 'PE', svt: 'SVT', avnrt: 'AVNRT', stemi: 'STEMI', nstemi: 'NSTEMI',
  wpw: 'WPW', hfref: 'HFrEF', hfpef: 'HFpEF', pah: 'PAH', ibd: 'IBD', uti: 'UTI', uri: 'URI', hhs: 'HHS',
  siadh: 'SIADH', ptu: 'PTU', t3: 'T3', t4: 'T4', b12: 'B12', cml: 'CML', cll: 'CLL', apl: 'APL',
  all: 'ALL', aml: 'AML', itp: 'ITP', ttp: 'TTP', dic: 'DIC', pnh: 'PNH', svc: 'SVC', trali: 'TRALI',
  hf: 'HF', mi: 'MI', rsv: 'RSV', bppv: 'BPPV', ssnhl: 'SSNHL', crao: 'CRAO', pda: 'PDA', inr: 'INR',
  cap: 'CAP', dm: 'DM', av: 'AV', iv: 'IV', im: 'IM', er: 'ER', iga: 'IgA', igm: 'IgM', igg: 'IgG',
  ebv: 'EBV', rpr: 'RPR', tppa: 'TPPA', cbc: 'CBC', lft: 'LFT', rft: 'RFT', usg: 'USG', ace: 'ACE',
  arb: 'ARB', mra: 'MRA', ppi: 'PPI', ssri: 'SSRI', dka: 'DKA', gdm: 'GDM', cah: 'CAH', men: 'MEN',
  haaf: 'HAAF', mala: 'MALA', ascvd: 'ASCVD', cva: 'CVA', jvp: 'JVP', lvef: 'LVEF', igf1: 'IGF-1',
  ldl: 'LDL', pci: 'PCI', cabg: 'CABG', copd: 'COPD', bph: 'BPH', avn: 'AVN', sle: 'SLE', ra: 'RA',
  as: 'AS', fap: 'FAP', hnpcc: 'HNPCC', gist: 'GIST', vip: 'VIP', zollinger: 'Zollinger', pvc: 'PVC',
  pvcs: 'PVCs', abg: 'ABG', cxr: 'CXR', cbc: 'CBC', esr: 'ESR', crp: 'CRP', ldh: 'LDH', uric: 'Uric'
};

const SLUG_SCAFFOLD = new Set([
  'primary', 'care', 'management', 'therapy', 'treatment', 'initiation', 'follow', 'up', 'outpatient',
  'inpatient', 'guideline', 'guidelines', 'directed', 'medical', 'prehospital', 'emergency', 'stabilization',
  'referral', 'counseling', 'screening', 'prophylaxis', 'prevention', 'selection', 'role', 'workup',
  'diagnosis', 'diagnostic', 'monitoring', 'evaluation', 'approach', 'review', 'red', 'flags', 'specialist',
  'admin', 'dose', 'dosing', 'drug', 'associated', 'related', 'comorbidity', 'comorbid', 'with', 'without',
  'and', 'in', 'of', 'the', 'to', 'for', 'vs', 'a', 'an', 'or', 'risk', 'score', 'criteria',
  'stage', 'grade', 'number', 'new', 'old', 'first', 'second', 'third', 'type', 'category',
  'uncomplicated', 'complicated', 'recurrent', 'persistent', 'symptomatic', 'asymptomatic',
  'localized', 'infestation', 'administered', 'followup', 'referred', 'comparison', 'overview', 'update',
  'emergency', 'transfer', 'er', 'supportive', 'confirmed', 'suspected', 'prolonged', 'refractory',
  'family', 'screening', 'counseling', 'medication', 'reconciliation', 'high', 'cv', 'risk', 'statin', 'initiation',
  'tpo', 'jak2', 'calr', 'mpl', 'light', 'chain', 'nephrotic', 'thrush', 'inhaled', 'steroid', 'ringworm', 'topical',
  'pinworm', 'nocturnal', 'perianal', 'occupational', 'needlestick', 'pep', 'tenofovir', 'emtricitabine',
  'dolutegravir', 'tig', 'prone', 'dirty', 'withdrawal', 'thiamine', 'benzodiazepine', 'staph', 'aureus',
  'preformed', 'enterotoxin', 'postauricular', 'fluctuance', 'initiation', 'subcutaneous', 'regimen', 'plan'
]);

const SLUG_TAIL_STOP = new Set([
  'acute', 'chronic', 'mild', 'moderate', 'severe', 'stable', 'unstable', 'benign', 'elevated', 'high', 'low',
  'recurrent', 'persistent', 'symptomatic', 'asymptomatic', 'uncomplicated', 'complicated', 'controlled',
  'uncontrolled', 'resistant', 'suspected', 'confirmed', 'before', 'after', 'during', 'only', 'under', 'over',
  'subacute', 'prolonged', 'refractory', 'low', 'normal', 'abnormal', 'positive', 'negative', 'with', 'without',
  'easy', 'severe', 'mild', 'moderate'
]);

const SLUG_DRUG_WORDS = new Set([
  'amoxicillin', 'clavulanate', 'azithromycin', 'ceftriaxone', 'cefixime', 'cefuroxime', 'cefazolin', 'cefepime',
  'doxycycline', 'ciprofloxacin', 'levofloxacin', 'nitrofurantoin', 'cephalexin', 'clindamycin', 'vancomycin',
  'metronidazole', 'tinidazole', 'fluconazole', 'itraconazole', 'terbinafine', 'acyclovir', 'valacyclovir',
  'oseltamivir', 'ivermectin', 'albendazole', 'mebendazole', 'praziquantel', 'artemether', 'lumefantrine',
  'chloroquine', 'primaquine', 'rifampicin', 'isoniazid', 'pyrazinamide', 'ethambutol', 'penicillin', 'benzathine',
  'procaine', 'prednisolone', 'prednisone', 'dexamethasone', 'hydrocortisone', 'methylprednisolone',
  'salbutamol', 'albuterol', 'ipratropium', 'budesonide', 'fluticasone', 'montelukast', 'paracetamol',
  'acetaminophen', 'ibuprofen', 'diclofenac', 'naproxen', 'piroxicam', 'aspirin', 'omeprazole', 'pantoprazole',
  'esomeprazole', 'ondansetron', 'metoclopramide', 'loperamide', 'ors', 'zinc', 'ferrous', 'sulfate', 'folic',
  'levothyroxine', 'methimazole', 'carbimazole', 'propylthiouracil', 'metformin', 'glibenclamide', 'gliclazide',
  'insulin', 'empagliflozin', 'dapagliflozin', 'sitagliptin', 'atorvastatin', 'rosuvastatin', 'simvastatin',
  'fenofibrate', 'amlodipine', 'nifedipine', 'labetalol', 'methyldopa', 'losartan', 'telmisartan', 'enalapril',
  'ramipril', 'lisinopril', 'bisoprolol', 'metoprolol', 'carvedilol', 'propranolol', 'atenolol', 'furosemide',
  'spironolactone', 'hydrochlorothiazide', 'chlorthalidone', 'warfarin', 'rivaroxaban', 'apixaban', 'dabigatran',
  'enoxaparin', 'heparin', 'clopidogrel', 'ticagrelor', 'prasugrel', 'digoxin', 'amiodarone', 'adenosine',
  'diltiazem', 'verapamil', 'ivabradine', 'nitroglycerin', 'isosorbide', 'sildenafil', 'tadalafil', 'riociguat',
  'procainamide', 'magnesium', 'calcium', 'calcitriol', 'alendronate', 'zoledronic', 'cinacalcet', 'cabergoline',
  'bromocriptine', 'octreotide', 'desmopressin', 'ddavp', 'fludrocortisone', 'levodopa', 'carbidopa', 'fluoxetine',
  'sertraline', 'risperidone', 'haloperidol', 'olanzapine', 'diazepam', 'lorazepam', 'amitriptyline', 'gabapentin',
  'pregabalin', 'tramadol', 'morphine', 'ceftazidime', 'amikacin', 'gentamicin', 'aztreonam', 'meropenem',
  'colistin', 'linezolid', 'teicoplanin', 'daptomycin', 'chloramphenicol', 'fusidic', 'erythromycin', 'polymyxin',
  'tobramycin', 'ofloxacin', 'moxifloxacin', 'nitazoxanide', 'permethrin', 'benzyl', 'benzoate', 'salicylate',
  'clotrimazole', 'nystatin', 'miconazole', 'ketoconazole', 'selenium', 'sulfur', 'calamine', 'hydroxyzine',
  'cetirizine', 'loratadine', 'fexofenadine', 'chlorpheniramine', 'ccb', 'acei', 'arb', 'beta', 'blocker',
  'mg', 'mcg', 'ml', 'gm', 'bid', 'tid', 'qid', 'qd', 'od', 'bd', 'stat', 'po', 'sc',
  'daily', 'twice', 'thrice', 'times', 'hours', 'days', 'weeks', 'months', 'dose', 'doses', 'tablet', 'tablets',
  'capsule', 'capsules', 'injection', 'syrup', 'cream', 'ointment', 'drops', 'spray', 'inhaler', 'suspension'
]);

const CONNECTORS = new Set(['of', 'and', 'in', 'with', 'the', 'to', 'for', 'vs', 'a', 'an', 'or', 'on', 'at', 'by', 'from', 'without']);
const AYURVEDA_TERMS = new Set([
  'ajirna', 'gridhrasi', 'vibandha', 'amlapitta', 'arsha', 'raktarshas', 'kamala', 'sthaulya', 'prameha',
  'pramehapidaka', 'agnimandya', 'mandagni', 'udarashoola', 'atisara', 'raktatisara', 'grahani', 'yakrit',
  'vikara', 'sandhivata', 'amavata', 'katishoola', 'manyastambha', 'avabahuka', 'vatarakta', 'vatakantaka',
  'ardhavabhedaka', 'anidra', 'ardita', 'kampavata', 'tamaka', 'shwasa', 'kasa', 'shirashoola', 'bhrama',
  'pakshaghata', 'mamsagata', 'asthikshaya', 'vataja', 'kaphaja', 'pittaja', 'vata', 'kapha', 'pitta'
]);
const AYURVEDA_DOSHA = new Set(['vata', 'kapha', 'pitta', 'vataja', 'kaphaja', 'pittaja']);

const EN_QUALIFIERS = new Set([
  'acute', 'chronic', 'subacute', 'recurrent', 'persistent', 'severe', 'moderate', 'mild', 'primary', 'secondary',
  'tertiary', 'subclinical', 'uncomplicated', 'complicated', 'localized', 'disseminated', 'suspected', 'confirmed',
  'new', 'newly', 'diagnosed', 'stable', 'unstable', 'symptomatic', 'asymptomatic', 'isolated', 'essential',
  'resistant', 'refractory', 'prolonged', 'latent', 'active', 'occult', 'overt', 'drug', 'induced', 'related',
  'associated', 'post', 'pre', 'bilateral', 'unilateral', 'non', 'infrequent', 'uniform', 'sudden', 'maximal', 'rest'
]);

const HEAD_WORD_RE = /(?:itis|osis|emia|pathy|oma|ism|ia|sis|tions?|sions?|crisis|syndrome|disease|failure|pain|fever|disorder|insufficiency|deficiency|hyperplasia|neoplasia|infection|embolism|thrombosis|fibrillation|tachycardia|bradycardia|hypertension|hypotension|pneumonia|asthma|gout|migraine|headache|stroke|infarction|angina|sepsis|shock|edema|ulcer|anemia|diabetes|mellitus|hyperthyroidism|hypothyroidism|hyperkalemia|hypokalemia|hyponatremia|hypernatremia|hypercalcemia|hypocalcemia|acidosis|alkalosis|overload|stenosis|regurgitation|dissection|tamponade|myalgia|myopathy|neuropathy|nephropathy|retinopathy|arthritis|arthralgia|malaria|typhoid|dengue|rabies|tetanus|scabies|impetigo|psoriasis|eczema|dermatitis|urticaria|alopecia|vitiligo|cellulitis|abscess|gangrene|appendicitis|cholecystitis|pancreatitis|hepatitis|cirrhosis|ascites|peritonitis|colitis|enteritis|gastritis|esophagitis|hemorrhage|bleeding|thalassemia|leukemia|lymphoma|myeloma|sarcoma|carcinoma|adenoma|melanoma|meningitis|encephalitis|myelitis|radiculopathy|sciatica|vertigo|syncope|insomnia|anxiety|depression|psychosis|dementia|epilepsy|seizure|convulsion|paralysis|palsy|arrest|block|flutter|state|dystrophy|pancytopenia|thrombocytopenia|neutropenia|leukocytosis|lymphadenopathy|hepatomegaly|splenomegaly|cardiomyopathy|amyloidosis|fibrosis|cirrhosis|failure|insufficiency)$/i;

function normalizeText(s) {
  return String(s || '')
    .replace(/[\u2013\u2014]/g, ' ')
    .replace(/[–—]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
function stripEdges(s) {
  return normalizeText(s).replace(/^[\s,;:.!?]+|[\s,;:.!?]+$/g, '').trim();
}
function titleCaseWord(w, isFirst) {
  const lower = w.toLowerCase();
  if (ACRONYMS[lower]) return ACRONYMS[lower];
  if (/^[A-Z0-9]{2,}$/.test(w)) return w;
  if (lower.includes('/')) return w.split('/').map((p, i) => titleCaseWord(p, isFirst && i === 0)).join('/');
  if (!isFirst && CONNECTORS.has(lower)) return lower;
  return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
}
function titleCasePhrase(parts) {
  return parts.map((w, i) => titleCaseWord(w, i === 0)).join(' ').replace(/^./, (c) => c.toUpperCase());
}
function titleCaseMedical(s) {
  return normalizeText(s).split(/\s+/).filter(Boolean).map((w, i) => {
    const lower = w.toLowerCase();
    if (ACRONYMS[lower]) return ACRONYMS[lower];
    if (/^[A-Z0-9]{2,}$/.test(w)) return w;
    if (lower.includes('/')) {
      return w.split('/').map((p, j) => {
        const pl = p.toLowerCase();
        if (ACRONYMS[pl]) return ACRONYMS[pl];
        if (/^[A-Z0-9]{2,}$/.test(p)) return p;
        if (!(i === 0 && j === 0) && CONNECTORS.has(pl)) return pl;
        return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
      }).join('/');
    }
    if (/[A-Z]/.test(w) && /^[A-Za-z0-9']+$/.test(w) && w.length <= 6 && i > 0) return w;
    if (lower === 'and' || lower === 'of' || lower === 'in' || lower === 'with' || lower === 'without' || lower === 'or' || lower === 'the' || lower === 'a' || lower === 'an' || lower === 'for' || lower === 'to' || lower === 'from' || lower === 'after' || lower === 'due' || lower === 'on' || lower === 'at' || lower === 'by' || lower === 'vs') {
      return lower;
    }
    if (!/^[A-Za-z]/.test(w)) {
      // keep Greek letters lowercase; capitalize following word normally
      return w;
    }
    return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  }).join(' ').replace(/^./, (c) => c.toUpperCase());
}

function medTokens(c) {
  const set = new Set();
  for (const m of (c.options && c.options.medications) || []) {
    for (const raw of String(m.label || '').toLowerCase().match(/[a-z][a-z0-9-]{2,}/g) || []) {
      for (const part of raw.split('-')) if (part.length >= 4) set.add(part);
    }
  }
  return set;
}
const DYNAMIC_KEEP = new Set(['heart', 'failure', 'sleep', 'pain', 'cough', 'fever', 'hypertension', 'diabetes', 'anemia', 'infection', 'asthma', 'ulcer', 'cancer', 'crisis', 'shock', 'stroke', 'block', 'disease', 'syndrome', 'insufficiency', 'deficiency', 'dose', 'daily', 'with', 'plus', 'alone', 'avoid', 'strictly', 'complete', 'full', 'course', 'even', 'feeling', 'better', 'first', 'line', 'reassurance', 'trigger', 'reduction', 'modification', 'optional', 'low', 'high', 'sodium', 'fluid', 'salt', 'restriction', 'weight', 'tracking']);

function slugRawParts(caseData) {
  let parts = String(caseData.conditionSlug || '').split('-').map((p) => p.trim()).filter(Boolean);
  if (caseData.specialty === 'Infectious Disease' && parts.slice(0, 3).join(' ') === 'acute pulmonary edema' && parts.length > 3) {
    parts = parts.slice(3);
  }
  return parts;
}

function slugCore(caseData) {
  let parts = slugRawParts(caseData);
  if (parts.length > 2 && parts[0].toLowerCase() === 'syndrome' && parts[1].toLowerCase() === 'of') {
    parts = parts.slice(2);
  }
  const core = [];
  for (const raw of parts) {
    const w = raw.toLowerCase();
    if (/^\d+$/.test(raw)) {
      if (core.length >= 2) break;
      continue;
    }
    if (CONNECTORS.has(w)) {
      if (core.length >= 2) break;
      continue;
    }
    if (SLUG_SCAFFOLD.has(w) || SLUG_DRUG_WORDS.has(w)) continue;
    if (core.length >= 5) break;
    if (core.length >= 2 && SLUG_TAIL_STOP.has(w)) break;
    if (core.length >= 1 && ACRONYMS[w] && !HEAD_WORD_RE.test(raw)) continue;
    core.push(raw);
  }
  while (core.length > 1 && CONNECTORS.has(core[core.length - 1].toLowerCase())) core.pop();
  // Truncate trailing descriptors after the first clear head noun (from the 2nd word onward).
  for (let i = 1; i < core.length; i++) {
    if (HEAD_WORD_RE.test(core[i])) {
      core.length = i + 1;
      break;
    }
  }
  return core;
}

function slugTitle(caseData) {
  const core = slugCore(caseData);
  if (!core.length) return '';
  let title = stripEdges(titleCasePhrase(core));
  if (caseData.specialty === 'Ayurveda' && core.length >= 2 && AYURVEDA_TERMS.has(core[0].toLowerCase()) && !AYURVEDA_DOSHA.has(core[0].toLowerCase())) {
    const rest = titleCasePhrase(core.slice(1));
    title = `${titleCasePhrase([core[0]])} (${rest})`;
  }
  if (title.length > 48) {
    const trimmed = title.slice(0, 48);
    const lastSpace = trimmed.lastIndexOf(' ');
    title = (lastSpace > 12 ? trimmed.slice(0, lastSpace) : trimmed).trim();
  }
  return title;
}

function shortenPrefix(pre, maxLen) {
  if (pre.length <= maxLen) return pre;
  for (const sep of [' with ', ' in ', ' from ', ' due to ', ' after ', ' without ', ' for ', ' / ']) {
    const idx = pre.toLowerCase().indexOf(sep);
    if (idx > 0) {
      const head = stripEdges(pre.slice(0, idx));
      if (head.length >= 2 && head.length <= maxLen && head.split(/\s+/).length >= 2) return head;
    }
  }
  return '';
}

function pearlEnPrefix(caseData) {
  let text = normalizeText(caseData.clinicalPearl || '');
  text = text.replace(/^In Ayurveda,\s*/i, '');
  text = text.replace(/^In (?:patients|a patient|someone|an adult|a child|adults|children|pregnant women)\s+with\s+/i, '');
  text = text.replace(/^In (?:men|women|adults|children|people)\s+with\s+(?:both\s+)?/i, '');
  text = text.replace(/^(?:Adults|Patients|Children|Women|Men|Individuals)\s+with\s+/i, '');
  text = text.replace(/^(?:Most|Classic)\s+(?=[A-Za-z])/i, '');
  // Remove parenthetical clarifications from the leading disease name:
  // "Vasospastic (Prinzmetal) angina" -> "Vasospastic angina";
  // "Primary AL (Light-Chain) Amyloidosis" -> "Primary AL Amyloidosis".
  text = text.replace(/\([^()]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  text = text.replace(/^In\s+(?!pregnancy\b|pregnant\b|patients\b|a\s+patient\b|someone\b|adults\b|children\b|women\b|men\b)/i, '');
  text = text.replace(/^For\s+(?:a\s+|an\s+)?/i, '');
  const cutRe = /[(:—;,]|\s+(?:is|are|was|were|occur|occurs|result|results|present|presents|cause|causes|refer|refers|develop|develops|feature|features|require|requires|show|shows|reflect|reflects|correlate|correlates|need|needs|suggest|suggests|begin|begins|start|starts|act|acts|respond|responds|remain|remains|become|becomes|represent|represents|involve|involves|affect|affects|follow|follows|complicate|complicates|managed|treated|defined|characterized|diagnosed|has|have|include|includes|means|indicates|worsen|worsens|improve|improves|help|helps|prevent|prevents|reduce|reduces|restore|restores|support|supports|cure|cures|administered|must|should|such\s+as|requiring|because|when|if|lasting|between|within|complicated|aggravate|inhibits|stimulates|usually|most|typically|classic|characteristic|after|before|due\s+to|presenting|presents|results\s+from|caused\s+by|in\s+(?:a|an|the|patients?|someone|adults?|children|pregnancy|pregnant|women|men|elderly|infants?)\b)\s+/i;
  const idx = text.search(cutRe);
  let pre = idx >= 0 ? text.slice(0, idx) : text;
  pre = stripEdges(pre);
  if (/^[a-z]/.test(pre)) pre = pre.charAt(0).toUpperCase() + pre.slice(1);
  return pre;
}

function preCoreTokens(p) {
  return p.toLowerCase().replace(/[^a-z0-9\s/']/g, ' ').split(/\s+/).filter((w) => w && !CONNECTORS.has(w) && !EN_QUALIFIERS.has(w));
}

function isValidEnPrefix(p, c) {
  if (!p) return false;
  if (p.length < 2) return false;
  if (/^[a-z]/.test(p)) return false;
  if (/^\d/.test(p)) return false;
  if (p.split(/\s+/).length > 7) return false;
  if (/[.;:!?><=]/.test(p)) return false;
  if (/[,]/.test(p)) return false;
  if (/^(?:When|If|For|In|Most|All|Among|Any|Always|Confirm|This|These|The|A|An|It|Patients|Patient|Adults|Adult|Older|Younger|Children|Pregnant|Pregnancy|Post|With|After|Before|During|Because|Although|Suspected|Confirmed|Initial|Early|First|Second|Third|Sudden|Classic)\b/i.test(p)) return false;
  if (/\b(?:treatment|therapy|management|screening|diagnosis|guideline|prophylaxis|prevention|requires|should|must|consider|patients|relatives|exposure|administered|churna|tablet|tablets|capsule|capsules|injection|syrup|ointment|drops|spray|inhaler|dose|dosing)\b/i.test(p)) return false;
  if (/\b(?:causes|presents|results|occurs|develops|refers|features|requires|shows|reflects|correlates|needs|suggests|begins|starts|acts|responds|remains|becomes|represents|involves|affects|follows|complicates|managed|treated|defined|characterized|diagnosed|lasting|paired)\b/i.test(p)) return false;
  // relevance to condition slug
  const rawParts = slugRawParts(c).map((x) => x.toLowerCase());
  const slugTokens = new Set(rawParts);
  const core = preCoreTokens(p);
  if (!core.length) return false;
  const overlap = core.some((w) => slugTokens.has(w) || (w.length >= 5 && [...slugTokens].some((s) => s.startsWith(w) || w.startsWith(s))));
  const initials = rawParts.filter((x) => !['of', 'in', 'the', 'and', 'with', 'to', 'for', 'a', 'an'].includes(x)).map((x) => x.charAt(0)).join('');
  const acronymMatch = rawParts.length > 0 && /\s/.test(p) === false && initials === p.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!overlap && !acronymMatch) return false;
  if (!/\s/.test(p)) {
    const token = p.toLowerCase().replace(/[^a-z0-9]/g, '');
    const meds = (c.options && c.options.medications) || [];
    const isDrug = meds.some((m) => {
      const first = String(m.label || '').toLowerCase().match(/^[a-z][a-z0-9-]*/);
      const firstTwo = String(m.label || '').toLowerCase().match(/^[a-z][a-z0-9-]*(?:\s+[a-z][a-z0-9-]*)?/);
      const re = new RegExp(`\\b${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      return (first && re.test(first[0])) || (firstTwo && re.test(firstTwo[0]));
    });
    if (isDrug) return false;
    if (SLUG_DRUG_WORDS.has(token)) return false;
  }
  return true;
}

function slugFirstToken(caseData) {
  const parts = slugRawParts(caseData);
  return (parts[0] || '').toLowerCase();
}

function getDxEn(caseData) {
  const slug = slugTitle(caseData);
  let pre = pearlEnPrefix(caseData);
  const shortened = shortenPrefix(pre, 48);
  if (shortened) pre = shortened;
  if (pre.length <= 48 && isValidEnPrefix(pre, caseData)) {
    const preTitle = titleCaseMedical(pre);
    const preLower = preTitle.toLowerCase();
    const slugLower = slug.toLowerCase();
    if (!/\s/.test(pre)) {
      const token = preLower.replace(/[^a-z0-9]/g, '');
      const first = slugFirstToken(caseData);
      const isAyurTranslit = caseData.specialty === 'Ayurveda' && token === first;
      const isAcronym = /^[A-Z0-9]{2,}$/.test(pre);
      if (isAyurTranslit || isAcronym) {
        if (slug && slugLower.startsWith(preLower + ' (')) return slug;
        if (slug && slugLower !== preLower && !slugLower.startsWith(preLower + ' ')) {
          const combined = `${preTitle} (${slug})`;
          if (combined.length <= 48) return combined;
        }
        if (slug && slugLower !== preLower) return slug;
      } else if (slugLower.startsWith(preLower + ' ')) {
        // A single adjective-like prefix ("Vasospastic", "Preseptal") is only part of the
        // disease name; use the fuller slug title. Complete one-word diagnoses keep the prefix.
        if (/(?:ic|al|ar|ive|ous|ent|ant|ory|ed)$/i.test(pre) && slug && slug.length <= 48) return slug;
        return preTitle;
      } else if (slugLower.includes(token)) {
        return preTitle;
      } else if (slug && slugLower !== preLower) {
        const combined = `${preTitle} (${slug})`;
        if (combined.length <= 48) return combined;
      }
      return preTitle;
    }
    // If the prefix looks truncated (qualifier + adjective, e.g. "Acute Adrenal" or "Uncomplicated enteric"),
    // fall back to the fuller slug title.
    const core = preCoreTokens(preTitle);
    const slugCoreWords = slugCore(caseData).map((w) => w.toLowerCase());
    const slugCoreSet = new Set(slugCoreWords);
    const preWords = preTitle.split(/\s+/);
    const hasQualifier = preWords.some((w) => EN_QUALIFIERS.has(w.toLowerCase()));
    const allInSlug = core.length > 0 && core.every((w) => slugCoreSet.has(w));
    const lastPre = preTitle.split(/\s+/).pop().toLowerCase();
    const endsWithHead = core.length > 0 && HEAD_WORD_RE.test(core[core.length - 1]);
    const endsWithDescriptor = EN_QUALIFIERS.has(lastPre) || /(?:ic|al|ar|ive|ous|ent|ant|ory)$/i.test(lastPre) && !endsWithHead;
    if (hasQualifier && preWords.length <= 4 && allInSlug && slugCoreWords.length > preWords.length && (!endsWithHead || endsWithDescriptor) && slug && slug.length <= 48) {
      return slug;
    }
    // A prefix that is only a leading fragment of the slug and has no disease head word
    // (e.g. "Giant Cell" from "Giant Cell Arteritis") should use the full slug title.
    if (preWords.length <= 4 && !endsWithHead && allInSlug && slugCoreWords.length > core.length && slug && slug.length <= 48) {
      return slug;
    }
    return preTitle;
  }
  if (slug) return slug;
  return titleCaseMedical(pre) || 'Clinical condition';
}

function pearlNePrefix(caseData) {
  let text = normalizeText(caseData.pearl_ne || '');
  text = text.replace(/^आयुर्वेदमा\s+/, '');
  const cutRe = /[(:—]| भनेको| भन्नाले| हो| अवस्था/;
  const idx = text.search(cutRe);
  let pre = idx >= 0 ? text.slice(0, idx) : text;
  pre = stripEdges(pre);
  return pre;
}

const NE_QUALIFIERS = new Set([
  'तीव्र', 'साधारण', 'दीर्घकालीन', 'प्राइमरी', 'दोस्रो', 'तेस्रो', 'चौथो', 'हल्का', 'मध्यम', 'गम्भीर', 'जटिल',
  'अत्यधिक', 'उच्च', 'न्यून', 'नयाँ', 'पुरानो', 'सक्रिय', 'एक्युट', 'क्रोनिक', 'जन्मजात', 'वंशाणुगत',
  'संक्रामक', 'ब्याक्टेरियल', 'एलर्जीजन्य', 'भाइरल', 'सामान्य', 'लगातार', 'एकतर्फी', 'दुवैतर्फी',
  'प्राथमिक', 'अस्थायी', 'दैनिक', 'राति', 'प्रसवपछिको', 'कम', 'बढी', 'जमेको', 'सुख्खा', 'नन', 'प्युरुलेन्ट',
  'शारीरिक', 'परिस्थितिजन्य', 'माथिल्लो', 'तल्लो', 'पूर्वसूचना', 'बाक्लो', 'अस्थिर', 'स्थिर', 'जटिलता',
  'नभएको', 'दुवै', 'छोटो', 'लामो', 'हल्का', 'गम्भीर', 'दीर्घकालीन', 'कमी', 'तनावजन्य', 'सामान्यीकृत',
  'मुख', 'दोहोरिने', 'स्थितिजन्य'
]);

const NE_CONTEXT_SKIP = new Set([
  'अधिकांश', 'शरीरमा', 'उभिएको', 'इकोमा', 'इको', 'ओमेप्राजोलजस्ता', 'औषधिको', 'ज्येष्ठ',
  'हृदयघातपछि', 'गर्भावस्थाको', '५५', 'कार्डियाक', 'एक्कासि', 'मुटुमा', 'कानमा', 'गर्भ',
  'नरहेका', 'दमका', 'बस्ने', 'रोगपछिको', 'गैर', 'वृद्धमा', 'सिरोसिसमा', 'पिसाबमा', 'रगतमा',
  'बाहिर', 'बाहिरी', 'आन्तरिक', 'अन्ननलीमा', 'थक्का', 'पुरुष', 'महिला', 'बालबालिका', 'वयस्क',
  'बिरामी', 'रोगी', 'यो', 'यी', 'त्यो', 'सामान्यतया', 'प्रायः', 'लक्षण', 'लक्षणहरू', 'अवस्था', 'उपचार',
  'निदान', 'जाँच', 'परीक्षण', 'औषधि', 'औषधिहरू', 'खाना', 'दिन', 'हप्ता', 'महिना', 'वर्ष',
  'पानी', 'बढेको', 'दुवै', 'पछि', 'अगाडि', 'बेला', 'समय', 'साथै', 'तर', 'ईसीजीमा', 'भोल्टेज',
  'पूर्वसूचना', 'आराम', 'गोलीगाँठाको', 'छाती', 'रक्तचाप', 'स्थिर'
]);

const NE_DRUG_WORDS = new Set([
  'त्रिफला', 'सितोपलादि', 'तालिसादि', 'अविपत्तिकर', 'यष्टिमधु', 'त्रिकटु', 'अश्वगन्धा', 'ब्राह्मी',
  'पीपीआई', 'बिटा', 'ल्याक्टाम', 'ओमेप्राजोलजस्ता', 'ओमेप्राजोल', 'प्यारासिटामोल', 'आइबुप्रोफेन',
  'एमोक्सिसिलिन', 'सेफ्ट्रिएक्सोन', 'मेटफर्मिन', 'इन्सुलिन', 'लोसार्टान', 'एम्लोडिपिन', 'एन्टिबायोटिक',
  'औषधि', 'औषधिहरू', 'औषधिको', 'औषधिले', 'ट्याब्लेट', 'क्याप्सुल', 'इन्जेक्सन', 'सिरप', 'आइरन', 'भिटामिन',
  'क्याल्सियम', 'ओआरएस', 'जिंक', 'फोलिक', 'स्टाटिन', 'एस्पिरिन', 'क्लोपिडोग्रेल', 'फ्युरोसेमाइड',
  'एपिक्साबान', 'वार्फारिन', 'डाइक्लोफेनाक', 'सेफालिक्सिन', 'नाइट्रोफुरान्टोइन', 'एजिथ्रोमाइसिन',
  'क्लारिथ्रोमाइसिन', 'डोक्सिसाइक्लिन', 'सिप्रोफ्लोक्सासिन', 'मेट्रोनिडाजोल', 'एल्बेन्डाजोल',
  'आइभर्मेक्टिन', 'प्रेड्निसोलोन', 'डेक्सामेथासोन', 'हाइड्रोकर्टिसोन', 'लेभोथाइरोक्सिन', 'मेथिमाजोल',
  'कार्बिमाजोल', 'ग्लिबेन्क्लामाइड', 'एटोर्भास्टाटिन', 'रोसुभास्टाटिन', 'रामिप्रिल', 'टेल्मिसार्टान',
  'बिसोप्रोलोल', 'मेटोप्रोलोल', 'एमिओडारोन', 'डिगोक्सिन', 'एल्डोस्टेरोन', 'स्पाइरोनोल्याक्टोन',
  'क्लोराम्फेनिकोल', 'फ्युसिडिक', 'टोब्रामाइसिन', 'जेन्टामाइसिन', 'भ्यानकोमाइसिन', 'मेरोपेनेम',
  'सेफ्टाजिडिम', 'सेफेपिम', 'सेफुरोक्सिम', 'सेफिक्सिम', 'सेफाजोलिन', 'एज्ट्रेओनाम', 'कोलिस्टिन',
  'लाइनजोलिड', 'टाइजिसाइक्लिन', 'डाप्टोमाइसिन', 'क्लिन्डामाइसिन', 'क्लेरिथ्रोमाइसिन', 'मोक्सिफ्लोक्सासिन',
  'लिभोफ्लोक्सासिन', 'ओफ्लोक्सासिन', 'निटाजोक्सानाइड', 'प्राजिक्वान्टेल', 'मेबेन्डाजोल', 'टिनिडाजोल',
  'फ्लुकोनाजोल', 'इट्राकोनाजोल', 'टर्बिनाफाइन', 'एसाइक्लोभिर', 'भ्यालासाइक्लोभिर', 'ओसेल्टामिभिर',
  'क्लोट्रिमाजोल', 'निस्टाटिन', 'माइकोनाजोल', 'किटोकोनाजोल', 'सेलेनियम', 'सल्फर', 'क्यालामाइन',
  'हाइड्रोक्सिजिन', 'सेटिरिजिन', 'लोराटाडिन', 'फेक्सोफेनाडिन', 'क्लोरफेनिरामाइन', 'प्रोमेथाजिन',
  'ओन्डान्सेट्रोन', 'मेटोक्लोप्रामाइड', 'लोपेरामाइड', 'डाइओस्मेक्टाइट', 'रेसिन', 'क्यापेक्टाबिन',
  'क्लाभुलानेट', 'पेनिसिलिन', 'फेनोक्सिमेथाइल', 'बेन्जाथिन', 'प्रोकेन', 'प्रिमाक्विन',
  'क्लोरोक्विन', 'आर्टेमेथर', 'लुमेफान्ट्रिन', 'सल्बुटामोल', 'आइप्राट्रोपियम', 'बुडेसोनाइड', 'फ्लुटिकासोन',
  'मोन्टेलुकास्ट', 'ग्लिक्लाजाइड', 'एम्पाग्लिफ्लोजिन', 'डापाग्लिफ्लोजिन',
  'सिटाग्लिप्टिन', 'फेनोफिब्रेट', 'निफेडिपिन', 'ल्याबेटालोल', 'मेथाइलडोपा', 'एनालाप्रिल', 'लिसिनोप्रिल',
  'कार्भेडिलोल', 'प्रोप्रानोलोल', 'एटेनोलोल', 'हाइड्रोक्लोरोथायाजाइड', 'रिभारोक्साबान', 'डाबिगाट्रान',
  'इनोक्सापारिन', 'हेपारिन', 'टिकाग्रेलर', 'प्रासुग्रेल', 'एडेनोसिन', 'डिल्टियाजेम',
  'भेरापामिल', 'आइभाब्राडिन', 'नाइट्रोग्लिसरिन', 'आइसोसोर्बाइड', 'सिल्डेनाफिल', 'टाडालाफिल',
  'रियोसिग्वाट', 'प्रोकाइनामाइड', 'म्याग्नेसियम', 'क्याल्सिट्रियोल', 'एलेन्ड्रोनेट', 'जोलेड्रोनिक',
  'सिनाकाल्सेट', 'क्याबर्गोलिन', 'ब्रोमोक्रिप्टिन', 'अक्ट्रेओटाइड', 'डेस्मोप्रेसिन', 'फ्लुड्रोकर्टिसोन',
  'लेभोडोपा', 'कार्बिडोपा', 'फ्लुअक्सेटिन', 'सेर्ट्रालिन', 'रिस्पेरिडोन', 'ह्यालोपेरिडोल', 'ओलान्जापिन',
  'डायाजेपाम', 'लोराजेपाम', 'अमिट्रिप्टिलिन', 'ग्याबापेन्टिन', 'प्रेगाबालिन', 'ट्रामाडोल', 'मोर्फिन',
  'क्याप्टोप्रिल', 'इनालाप्रिल', 'क्लोर्थालिडोन', 'टोर्सेमाइड',
  'बुमेटानाइड', 'मेटोलाजोन', 'रानोलाजिन', 'ट्राइमेटाजिडिन',
  'टिक्लोपिडिन', 'डिपिरिडामोल', 'सिलोस्टाजोल', 'पेन्टोक्सिफिलिन', 'स्ट्रेप्टोकाइनेज',
  'अल्टेप्लाज', 'टेन्क्टेप्लाज', 'प्रमेलिनटाइड', 'लिराग्लुटाइड', 'ओरलिस्टाट', 'ओर्लिस्टाट', 'थायरोक्सिन',
  'लिओथाइरोनिन', 'आइओडिन', 'पोटासियम', 'सोडियम', 'क्लोराइड', 'बाइकार्बोनेट', 'ग्लुकोज', 'डेक्सट्रोज',
  'सालाइन', 'रिङ्गर', 'ल्याक्टेट', 'म्यानिटोल', 'फ्रुसेमाइड', 'एसिटाजोलामाइड', 'इन्डोमेथासिन',
  'कोल्चिसिन', 'अलोप्युरिनोल', 'फेबुक्सोस्टाट', 'प्रोबेनेसिड', 'लेफ्लुनोमाइड', 'मेथोट्रेक्सेट',
  'हाइड्रोक्सिक्लोरोक्विन', 'सुल्फासालाजिन', 'एजाथायोप्रिन', 'माइकोफेनोलेट', 'टाक्रोलिमस', 'साइक्लोस्पोरिन',
  'टोसिलिजुमाब', 'इन्फ्लिक्सिमाब', 'एडालिमुमाब', 'सेटोलिजुमाब', 'रिटुक्सिमाब', 'ट्रास्टुजुमाब',
  'इमेटिनिब', 'इरलोटिनिब', 'जेफिटिनिब', 'सोराफेनिब', 'सुनिटिनिब', 'रिगोराफेनिब', 'भेमुराफेनिब',
  'ओसिमेर्टिनिब', 'कार्बोप्लाटिन', 'सिस्प्लाटिन', 'डोक्सोरुबिसिन', 'पाक्लिटाक्सेल', 'डोसेटाक्सेल',
  'भिन्क्रिस्टिन', 'भिन्ब्लास्टिन', 'साइक्लोफोस्फामाइड', 'इफोस्फामाइड', 'इटोपोसाइड', 'टोपोटेकान',
  'इरिनोटेकान', 'जेम्सिटाबिन', 'फ्लोरोयुरासिल', 'क्यापेसिटाबिन', 'टेमोजोलोमाइड', 'प्रोकार्बाजिन',
  'मेल्फालान', 'क्लोराम्बुसिल', 'साइटाराबिन', 'मर्क्याप्टोप्युरिन', 'थायोग्वानिन',
  'एस्पाराजिनेज', 'ट्रेटिनोइन', 'आर्सेनिक', 'इमाटिनिब', 'निलोटिनिब', 'डासाटिनिब',
  'रिभरोक्साबान', 'एडोक्साबान', 'फोन्डापारिनुक्स', 'डाल्टेपारिन', 'टिन्जापारिन',
  'प्रोटामिन', 'ट्रानेक्सामिक', 'एमिनोक्याप्रोइक', 'फाइटोमेनाडियोन', 'प्रोथ्रोम्बिन', 'फिब्रिनोजेन',
  'क्रायोप्रिसिपिटेट', 'इम्युनोग्लोबुलिन', 'एन्टिथाइमोसाइट', 'एन्टिडि', 'टिग', 'रेबिज', 'टिटानस',
  'टोक्सोइड', 'इन्फ्लुएन्जा', 'निमोकोकल', 'पोलियो', 'खोप', 'भ्याक्सिन', 'एन्टिभेनम',
  'एन्टिटक्सिन', 'बोटुलिनम', 'एन्टिफंगल', 'एन्टिभाइरल', 'एन्टिपारासाइटिक',
  'एनाल्जेसिक', 'एन्टिपाइरेटिक', 'एन्टिहिस्टामिन', 'एन्टिएमेटिक', 'एन्टिस्पास्मोडिक', 'एन्टिसेक्रेटरी',
  'ब्लकर', 'सप्रेसन', 'इन्हिबिटर', 'एगोनिस्ट', 'एन्टागोनिस्ट', 'डाइयुरेटिक',
  'स्टेरोइड', 'हार्मोन', 'एन्जाइम', 'प्रोबायोटिक', 'प्रिबायोटिक', 'अनुपान', 'चूर्ण', 'काढा',
  'क्वाथ', 'लेह्य', 'घृत', 'तैल', 'भस्म', 'गुटिका', 'वटी', 'अरिष्ट', 'आसव', 'हिम', 'फान्ट',
  'स्वरस', 'क्षीर', 'मधु', 'मह', 'सेवन', 'मात्रा', 'खुराक', 'थेरापी', 'उपचार', 'औषध', 'औषधी'
]);

const NE_REJECT_WORDS = new Set([
  'अनुपात', 'आराम', 'छाती', 'चिरिए', 'भित्ता', 'मुटुको', 'मुटु', 'शरीर', 'फोक्सो', 'कलेजो', 'मिर्गौला',
  'आन्द्रा', 'छाला', 'आँखा', 'कान', 'नाक', 'हड्डी', 'जोर्नी', 'मांसपेशी', 'स्नायु', 'रक्त', 'पिसाब',
  'दुखाइ', 'ज्वरो', 'खोकी', 'थकान', 'वाकवाकी', 'पखाला', 'कमजोरी', 'सुन्निने', 'सुन्निएको'
]);

const NE_VERB_EXACT = new Set([
  'हो', 'छ', 'थियो', 'पछि', 'अघि', 'बेला', 'समय', 'लक्षण', 'लक्षणहरू', 'संकेत', 'कारण', 'उपचार', 'निदान',
  'गरेर', 'भई', 'जस्तो', 'देखिन्छ', 'हुन्छ', 'गर्छ', 'बनेर', 'गरी', 'तर', 'र', 'वा', 'पनि', 'हुन्', 'छन्',
  'देखिन्छन्', 'रहेको', 'गरिरहेको', 'भएको', 'भएका', 'भएर', 'हुने', 'गर्दा'
]);
const NE_VERB_SUFFIX_RE = /(?:गरेर|भएर|हुने|गर्दा|दिँदा|खाँदा|लिँदा|रहेको|चिरिए|नआउने|नभएको|नरहेको|आउने|जाने|बढ्ने|घट्ने|रोक्ने|गर्ने|दिने|लिने|पाउने|भएको|भएका|भन्ने|देखिने|भन्दा)$/;

const NE_GENERIC_SKIP = new Set([
  'बिरामीमा', 'बिरामी', 'रोगीमा', 'व्यक्तिमा', 'व्यक्ति', 'मानिसमा', 'महिलामा', 'पुरुषमा', 'बालबालिकामा',
  'वयस्कमा', 'वृद्धमा', 'गर्भवतीमा', 'गर्भवती', 'प्रसूतिमा', 'शिशुमा', 'नवजातमा', 'किशोरमा'
]);

const NE_COMPOUND_TAIL = new Set([
  'कमी', 'रोग', 'सिन्ड्रोम', 'विकार', 'संक्रमण', 'ज्वरो', 'दुखाइ', 'पिसाब', 'शोथ', 'कोष', 'ग्रन्थि', 'पथरी',
  'अवस्था', 'आक्रमण', 'बाइट', 'फोलिक', 'निमोनिया', 'अस्थि', 'भंग', 'घात', 'संकट'
]);

function cleanNeWord(w) {
  const out = w;
  if (/^[\u0900-\u097F]+$/.test(out) && out.length >= 8) {
    if (out === 'गर्भावस्थामा') return out;
    if (/[ोौ]मा$/.test(out)) return out; // keep -oma words (लिम्फोमा, मेलानोमा)
    if (/मा$/.test(out)) return out.slice(0, -2);
    if (out.length >= 12 && /को$/.test(out)) return out.slice(0, -2);
    if (out.length >= 10 && /ले$/.test(out)) return out.slice(0, -2);
  }
  return out;
}

function getDxNe(caseData, enLabel) {
  const isAyur = caseData.specialty === 'Ayurveda';
  let pre = pearlNePrefix(caseData);
  pre = pre.split(/[;।,]/)[0].trim();
  let words = pre.split(/\s+/).filter(Boolean).map(cleanNeWord);
  const fallback = () => (enLabel || '').slice(0, 55);

  // Drop leading context/generic words.
  let skipped = 0;
  while (words.length > 1 && skipped < 3 && (NE_CONTEXT_SKIP.has(words[0]) || NE_GENERIC_SKIP.has(words[0]))) {
    if (words[0] === 'उच्च' || words[0] === 'अत्यधिक' || words[0] === 'गर्भावस्थामा' || words[0] === 'बहिरंग' || words[0] === 'रक्तचाप') break;
    words = words.slice(1);
    skipped++;
  }
  if (words.length > 1 && words[0] === 'बहिरंग') words = words.slice(1);
  while (words.length > 1 && NE_GENERIC_SKIP.has(words[0])) words = words.slice(1);

  // Pregnancy prefix: keep the full phrase if short; otherwise drop the context word.
  if (words[0] === 'गर्भावस्थामा') {
    const full = words.join(' ');
    if (!(full.length <= 28 && words.length <= 3)) words = words.slice(1);
  }

  // Drop leading numeric / Latin-only tokens (e.g. "२१", "LDL" in some prefixes).
  while (words.length > 1 && (/^[0-9०-९.,%/]+$/.test(words[0]) || !/[\u0900-\u097F]/.test(words[0]))) {
    words = words.slice(1);
  }

  const isDrug = (w) => NE_DRUG_WORDS.has(w) || NE_DRUG_WORDS.has(w.replace(/मा$/, ''));
  const isQual = (w) => NE_QUALIFIERS.has(w);
  const isVerb = (w) => NE_VERB_EXACT.has(w) || NE_VERB_SUFFIX_RE.test(w);
  const badWord = (w) => isDrug(w) || isVerb(w) || NE_REJECT_WORDS.has(w);
  // Skip leading verb-like words and numeric/Latin-only tokens (e.g. "नआउने" in "पूर्वसूचना नआउने माइग्रेन").
  let trimmed = 0;
  while (trimmed < 6 && words.length > 1) {
    const w = words[0];
    if (isVerb(w) && !isDrug(w)) { words = words.slice(1); trimmed++; continue; }
    if (/^[0-9०-९.,%/]+$/.test(w) || !/[\u0900-\u097F]/.test(w)) { words = words.slice(1); trimmed++; continue; }
    break;
  }
  const first = words[0] || '';
  if (!first || badWord(first)) return fallback();

  const cleaned = words.join(' ');
  let candWords = [];
  if (first === 'उच्च' && words[1] === 'रक्तचाप') {
    candWords = ['उच्च', 'रक्तचाप'];
  } else if (!isAyur && cleaned.length >= 2 && cleaned.length <= 28 && words.length <= 3 && !words.some(badWord)) {
    candWords = words.slice();
    if (candWords.length >= 3) {
      while (candWords.length > 1 && isQual(candWords[candWords.length - 1])) candWords.pop();
    }
  } else {
    // Long or Ayurvedic prefix: take 1-2 words. If the first word is a qualifier,
    // combine it with the next meaningful word.
    let idx = 0;
    while (idx < words.length - 1 && idx < 2 && (isQual(words[idx]) || NE_CONTEXT_SKIP.has(words[idx]) || NE_GENERIC_SKIP.has(words[idx]))) idx++;
    const meaningful = words[idx];
    if (!meaningful || badWord(meaningful)) return fallback();
    if (/को$/.test(meaningful) && meaningful.length < 12 && meaningful !== 'टाउको') return fallback();
    if (idx > 0 && isQual(words[0])) {
      candWords = [words[0], meaningful];
    } else if (isQual(words[0]) && !isQual(meaningful)) {
      candWords = [words[0], meaningful];
    } else if (NE_COMPOUND_TAIL.has(words[1] || '') && !isQual(words[0]) && !badWord(words[1])) {
      candWords = [words[0], words[1]];
    } else {
      candWords = [meaningful];
    }
  }
  candWords = candWords.filter((w) => w && !badWord(w) && !(NE_CONTEXT_SKIP.has(w) && !['उच्च', 'रक्तचाप'].includes(w)));
  if (!candWords.length || candWords.every(isQual)) return fallback();
  if (candWords.length === 1 && /को$/.test(candWords[0]) && candWords[0].length > 3) return fallback();
  const label = candWords.join(' ');
  if (!/[\u0900-\u097F]/.test(label)) return fallback();

  const shouldPair = isAyur || pre.length > 28 || label.length > 28;
  if (!shouldPair) return label;

  const en = enLabel || '';
  let term = en;
  const pm = en.match(/^([^()]+?)\s*\(([^()]+)\)\s*$/);
  if (pm && pm[1].trim().split(/\s+/).length <= 1) term = pm[2].trim();
  term = term ? titleCaseMedical(term) : '';
  const enCore = term.split(/\s+/).slice(0, 3).join(' ');
  const altCands = [label];
  if (candWords.length === 2 && isQual(candWords[0])) altCands.push(candWords[1]);
  if (candWords[0] !== label) altCands.push(candWords[0]);
  for (const c of altCands) {
    if (!c) continue;
    const a = `${c} (${term})`;
    if (term && a.length <= 55) return a;
    const b = `${c} (${enCore})`;
    if (enCore && b.length <= 55) return b;
  }
  if (term && term.length <= 55) return term;
  return term ? term.slice(0, 55).trim() : label.slice(0, 55).trim();
}

const DX_OVERRIDE = {
  en: {
    gp_021: 'Herpes Zoster (Shingles)',
    card_003: 'Stable Angina Pectoris',
    card_011: 'Moderate Hyperkalemia',
    card_012: 'Statin Induced Myalgia',
    card_015: 'Hypertension in Pregnancy',
    card_016: 'Hypertension with CKD and Proteinuria',
    card_023: 'Acute Unstable Angina',
    card_025: 'Drug Induced Sinus Bradycardia',
    card_029: 'Stable Angina Beta Blocker Intolerance',
    card_030: 'Post MI Secondary Prevention',
    card_032: 'Pregnancy with Mechanical Heart Valve',
    card_046: 'Acute WPW Syndrome',
    card_050: 'Primary Severe Hypercholesterolemia',
    endo_017: 'SIADH (Inappropriate Antidiuretic Hormone)',
    endo_026: 'Pituitary Apoplexy',
    endo_031: 'Thyroid Nodule',
    endo_038: 'Nephrogenic Diabetes Insipidus',
    endo_048: 'Myxedema Ascites',
    ent_007: 'Sudden Sensorineural Hearing Loss',
    ent_010: 'Anterior Epistaxis',
    ent_017: 'Rhinitis Medicamentosa',
    ent_034: 'Hordeolum (Stye)',
    ent_035: 'Preseptal Cellulitis',
    ent_040: 'Herpes Simplex Keratitis',
    ent_045: 'Infectious Mononucleosis Tonsillar Hypertrophy',
    ent_046: 'Posterior Epistaxis',
    gi_005: 'Acute Gallstone Pancreatitis',
    gi_006: 'Acute Biliary Colic',
    gi_008: 'Irritable Bowel Syndrome',
    gi_009: 'Constipation Predominant IBS',
    gi_018: 'Acute Anal Fissure',
    gi_019: 'Internal Hemorrhoids',
    gi_022: 'Staphylococcal Food Poisoning',
    gi_029: 'Acute Perianal Abscess',
    gi_031: 'Acute Alcoholic Pancreatitis',
    gi_032: 'Uninvestigated Dyspepsia',
    gi_035: 'Progressive Mechanical Dysphagia',
    gi_036: "Barrett's Esophagus",
    gi_043: 'Cirrhosis with Esophageal Varices',
    gi_045: 'Small Intestinal Bacterial Overgrowth',
    gi_046: 'Ischemic Colitis',
    gi_048: 'Upper GI Foreign Body (Button Battery)',
    gi_049: 'Colorectal Cancer Screening',
    heme_001: 'Iron Deficiency Anemia',
    heme_002: 'Iron Deficiency Anemia in Older Adults',
    heme_015: 'Thrombotic Thrombocytopenic Purpura',
    heme_022: 'Polycythemia Vera',
    heme_040: 'Lead Poisoning',
    id_004: 'Enteric Fever (Typhoid)',
    id_007: 'Scrub Typhus',
    id_016: 'Herpes Zoster (Shingles)',
    id_017: 'Infectious Mononucleosis',
    id_018: 'Rabies Post Exposure Prophylaxis',
    id_020: 'Primary Syphilis',
    id_021: 'Cutaneous Anthrax',
    id_027: 'Cutaneous Larva Migrans',
    id_032: 'Hepatitis B Needlestick Exposure',
    id_033: 'HIV Post Exposure Prophylaxis',
    id_034: 'Tetanus Prone Wound',
    id_042: 'Trichomoniasis',
    id_049: 'Tinea Corporis',
    peds_001: 'Acute Asthma Exacerbation',
    peds_013: 'Roseola Infantum',
    peds_014: 'Erythema Infectiosum',
    peds_016: 'Iron Deficiency Anemia',
    peds_029: 'Varicella (Chickenpox)',
    peds_034: "Cow's Milk Protein Allergy",
    peds_041: 'Pediatric Lead Poisoning',
    peds_045: 'Wilms Tumor (Nephroblastoma)',
    peds_048: 'Ophthalmia Neonatorum',
    peds_049: 'Breath Holding Spells',
    peds_050: 'Enterobiasis (Pinworm)',
    ayur_001: 'Amlapitta (Hyperacidity)',
    ayur_002: 'Vata Kapha Kasa',
    ayur_003: 'Vibandha (Constipation)',
    ayur_005: 'Amlapitta (Reflux Predominant)',
    ayur_006: 'Grahani with Diarrhea',
    ayur_007: 'Chronic Grahani with Malabsorption',
    ayur_008: 'Vataja Grahani',
    ayur_009: 'Vibandha (Sedentary Constipation)',
    ayur_010: 'Arsha (Bleeding Internal Piles)',
    ayur_011: 'Arsha (Thrombosed External Pile)',
    ayur_012: 'Raktarshas (Bleeding Piles)',
    ayur_013: 'Kamala (Acute Viral Hepatitis)',
    ayur_014: 'Kamala (Alcoholic Hepatitis)',
    ayur_015: 'Sthaulya (Obesity Metabolic Syndrome)',
    ayur_016: 'Sthaulya (Obesity with Dyslipidemia)',
    ayur_017: 'Kapha Pitta Prameha',
    ayur_018: 'Prameha (Prediabetes)',
    ayur_019: 'Pramehapidaka (Diabetic Foot Ulcer)',
    ayur_020: 'Agnimandya (Functional Dyspepsia)',
    ayur_021: 'Mandagni',
    ayur_022: 'Vataja Udarashoola',
    ayur_023: 'Udarashoola (Vatakapha Colic)',
    ayur_024: 'Atisara (Acute Watery Diarrhea)',
    ayur_025: 'Raktatisara (Bloody Dysentery)',
    ayur_026: 'Ajirna (Acute Indigestion)',
    ayur_027: 'Yakrit Vikara (Fatty Liver)',
    ayur_028: 'Yakrit Vikara (Chronic Liver Disease)',
    ayur_029: 'Sandhivata (Knee Osteoarthritis)',
    ayur_030: 'Amavata (Rheumatoid Arthritis)',
    ayur_031: 'Gridhrasi (Sciatica)',
    ayur_032: 'Katishoola (Lumbar Spondylosis)',
    ayur_033: 'Manyastambha (Cervical Spondylosis)',
    ayur_034: 'Avabahuka (Frozen Shoulder)',
    ayur_035: 'Vatarakta (Gout Arthritis)',
    ayur_036: 'Vatakantaka (Plantar Fasciitis)',
    ayur_037: 'Ardhavabhedaka (Migraine)',
    ayur_038: 'Anidra (Insomnia)',
    ayur_039: 'Ardita (Facial Palsy)',
    ayur_040: 'Kampavata (Parkinsonian Tremor)',
    ayur_041: 'Tamaka Shwasa (Bronchial Asthma)',
    ayur_042: 'Vataja Kasa (Dry Cough)',
    ayur_043: 'Kaphaja Kasa (Productive Cough)',
    ayur_044: 'Shirashoola (Tension Headache)',
    ayur_045: 'Bhrama (Vertigo)',
    ayur_046: 'Pakshaghata (Post Stroke Hemiparesis)',
    ayur_047: 'Mamsagata Vata',
    ayur_048: 'Asthikshaya (Osteoporosis)',
    ayur_049: 'Pittaja Kasa (Acute Bronchitis)',
    ayur_050: 'Smritibhramsha (Mild Cognitive Impairment)',
  },
  ne: {
    gp_004: 'माइग्रेन',
    gp_006: 'तीव्र भाइरल URTI',
    gp_008: 'तीव्र कम्मर दुखाइ (Acute Low Back Pain)',
    gp_009: 'तनावजन्य टाउको दुखाइ (Tension Type Headache)',
    gp_011: 'घुँडाको गठिया (Knee Osteoarthritis Flares)',
    gp_015: 'घाँटीको तीव्र संक्रमण (Acute Tonsillopharyngitis)',
    gp_018: 'तीव्र घाँटी दुखाइ (Acute Mechanical Neck Pain)',
    gp_020: 'प्रिपटेलर बर्साइटिस (Prepatellar Bursitis)',
    gp_021: 'हर्पिस जोस्टर (Herpes Zoster)',
    gp_023: 'ओरोफेरिन्जियल क्यान्डिडियासिस',
    gp_026: 'भिटामिन बी१२ कमी (Vitamin B12 Deficiency)',
    gp_027: 'भिटामिन डी कमी (Vitamin D Deficiency)',
    gp_030: 'तीव्र मूत्राशय संक्रमण (Acute Cystitis)',
    gp_037: 'सम्पर्क डर्माटाइटिस (Allergic Contact Dermatitis)',
    gp_042: 'तीव्र ओटाइटिस एक्सटर्ना (Acute Otitis Externa)',
    gp_043: 'कानमा मैन जम्ने समस्या (Cerumen Impaction)',
    gp_044: 'आइरन कमीजन्य रक्तक्षय (Iron Deficiency Anemia)',
    gp_046: 'भल्भोभजाइनल क्यान्डिडियासिस',
    gp_049: 'टाइप २ मधुमेह (Type 2 Diabetes)',
    gp_051: 'जटिलता नभएको GERD (Uncomplicated GERD)',
    card_003: 'स्थिर एन्जाइना पेक्टोरिस',
    card_006: 'युभोलेमिक HFrEF (Euvolemic HFrEF)',
    card_007: 'एट्रियल फिब्रिलेसन (Atrial Fibrillation)',
    card_008: 'स्थिर SVT (Stable Supraventricular Tachycardia)',
    card_010: 'अर्थोस्ट्याटिक हाइपोटेन्सन (Orthostatic Hypotension)',
    card_011: 'मध्यम हाइपरकालिमिया (Moderate Hyperkalemia)',
    card_012: 'स्टाटिनजन्य मांसपेशी दुखाइ (Statin Induced Myalgia)',
    card_013: 'एक्युट पल्मोनरी एम्बोलिज्म (Acute Pulmonary Embolism)',
    card_014: 'एक्युट डीभीटी (Acute Deep Vein Thrombosis)',
    card_015: 'गर्भावस्थामा उच्च रक्तचाप (Hypertension in Pregnancy)',
    card_016: 'मिर्गौला रोगसहित उच्च रक्तचाप (Hypertension with CKD)',
    card_017: 'आइसोलेटेड सिस्टोलिक उच्च रक्तचाप (ISH)',
    card_018: 'इन्फेक्टिभ इन्डोकार्डाइटिस',
    card_019: 'प्रिमेच्योर भेन्ट्रिकुलर कन्ट्र्याक्सन',
    card_020: 'कार्डियाक एमाइलोइडोसिस',
    card_021: 'अब्स्ट्रक्टिभ हाइपरट्रोफिक कार्डियोमायोप्याथी',
    card_022: 'पेरिफेरल आर्टरी डिजिज (PAD)',
    card_023: 'एक्युट अस्टेबल एन्जाइना (Acute Unstable Angina)',
    card_024: 'गम्भीर एओर्टिक स्टेनोसिस',
    card_025: 'औषधिजन्य साइनस ब्राडिकार्डिया',
    card_027: 'हाइपरटेन्सिभ इमर्जेन्सी (Hypertensive Emergency)',
    card_028: 'भासोस्पास्टिक एन्जाइना (Vasospastic Angina)',
    card_029: 'बिटा ब्लकर असहिष्णु एन्जाइना',
    card_030: 'हृदयघातपछिको दोस्रो रोकथाम',
    card_031: 'हाइपरट्रोफिक कार्डियोमायोप्याथी',
    card_032: 'गर्भावस्थामा मेकानिकल मुटु भल्भ',
    card_033: 'एक्युट रुम्याटिक ज्वरो र कार्डाइटिस',
    card_034: 'उच्च रक्तचाप र गाउट (Hypertension and Gout)',
    card_035: 'उच्च रक्तचाप र BPH (Hypertension and BPH)',
    card_036: 'कार्डियोजेनिक सक (Cardiogenic Shock)',
    card_038: 'प्राथमिक उच्च रक्तचाप (Essential Hypertension)',
    card_039: 'एक्युट थोरासिक एओर्टिक डिसेक्सन',
    card_040: 'पल्मोनरी आर्टेरियल हाइपरटेन्सन (PAH)',
    card_041: 'थाइरोटक्सिक टाचीकार्डिया र ट्रेमर',
    card_042: 'पेरिपार्टम कार्डियोमायोप्याथी',
    card_043: 'सुप्राथेराप्युटिक वारफारिन INR',
    card_044: 'क्रोनिक भेनस इन्सफिसियन्सी',
    card_046: 'WPW सिन्ड्रोम (Acute WPW Syndrome)',
    card_047: 'रुम्याटिक माइट्रल स्टेनोसिस',
    card_049: 'कार्डियाक ट्याम्पोनेड (Cardiac Tamponade)',
    card_050: 'उच्च LDL कोलेस्ट्रोल',
    endo_005: 'सबएक्युट थाइरोइडाइटिस',
    endo_007: 'एक्युट एड्रेनल क्राइसिस (Acute Adrenal Crisis)',
    endo_017: 'SIADH (Inappropriate Antidiuretic Hormone)',
    endo_020: 'प्याजेट रोग (Paget Disease of Bone)',
    endo_024: 'मेटफर्मिनजन्य ल्याक्टिक एसिडोसिस',
    endo_031: 'थाइरोइड नोड्युल (Thyroid Nodule)',
    endo_034: 'युथाइरोइड सिक सिन्ड्रोम',
    endo_038: 'नेफ्रोजेनिक डायबिटिज इन्सिपिडस',
    endo_040: 'औषधिजन्य हाइपरप्रोल्याक्टिनेमिया',
    endo_041: 'फिजियोलोजिक गाइनेकोमास्टिया',
    endo_042: 'हाइपोग्लाइसेमिया अनअवेयरनेस',
    endo_044: 'टाइप ४ रेनल ट्युबुलर एसिडोसिस',
    endo_045: 'सेकेन्डरी/टर्सियरी एड्रेनल इन्सफिसियन्सी',
    endo_047: 'CKD मा सेकेन्डरी हाइपरपाराथाइरोइडिज्म',
    endo_048: 'मिक्सिडेमा एसाइटिस (Myxedema Ascites)',
    endo_049: 'कन्जेनिटल एड्रेनल हाइपरप्लासिया',
    ent_001: 'एक्युट ब्याक्टेरियल फ्यारिन्जाइटिस',
    ent_007: 'अचानक सेन्सरिन्युरल श्रवणह्रास',
    ent_010: 'एन्टेरियर एपिस्ट्याक्सिस',
    ent_016: 'अनजटिल एक्युट भाइरल राइनोसाइनुसाइटिस',
    ent_027: 'ओटाइटिस मिडिया विथ इफ्युजन',
    ent_029: 'क्रोनिक राइनोसाइनुसाइटिस र नेजल पोलिप्स',
    ent_031: 'अनजटिल एक्युट ब्याक्टेरियल कन्जङ्क्टिभाइटिस',
    ent_032: 'ब्याक्टेरियल केराटाइटिस (Bacterial Keratitis)',
    ent_033: 'एक्युट एङ्गल क्लोजर ग्लाउकोमा',
    ent_034: 'आनो (Hordeolum)',
    ent_035: 'प्रिसेप्टल सेलुलाइटिस (Preseptal Cellulitis)',
    ent_037: 'सेन्ट्रल रेटिनल आर्टरी अक्लुजन',
    ent_038: 'जायन्ट सेल आर्टराइटिस (Giant Cell Arteritis)',
    ent_040: 'हर्पिज सिम्प्लेक्स केराटाइटिस',
    ent_045: 'टन्सिलर हाइपरट्रोफीसहितको मोनोन्युक्लियोसिस',
    ent_047: 'दीर्घकालीन स्वरभंग (Chronic Hoarseness)',
    ent_049: 'प्राइमरी हर्पेटिक जिन्जिभोस्टोमाटाइटिस',
    gi_001: 'NSAID जन्य ग्यास्ट्राइटिस',
    gi_003: 'एच पाइलोरी पेप्टिक अल्सर',
    gi_004: 'माथिल्लो GI रक्तस्राव',
    gi_005: 'एक्युट ग्यालस्टोन प्यान्क्रियाटाइटिस',
    gi_006: 'बिलियरी कोलिक',
    gi_009: 'कब्जियत प्रधान IBS',
    gi_011: 'अल्सरेटिभ कोलाइटिस (Ulcerative Colitis)',
    gi_013: 'एक्युट इसोफेजियल भेराइसियल रक्तस्राव',
    gi_014: 'ओभर्ट हेपाटिक इन्सेफलोप्याथी',
    gi_015: 'सिरोसिसजन्य पोर्टल हाइपरटेन्सन',
    gi_017: 'एक्युट अनजटिल सिग्मोइड डाइभर्टिकुलाइटिस',
    gi_019: 'आन्तरिक पाइल्स (Internal Hemorrhoids)',
    gi_022: 'स्टाफिलोकोकल फूड पोइजनिङ',
    gi_024: 'गैर मदिराजन्य फ्याटी लिभर',
    gi_025: 'हाइपरट्राइग्लिसराइडेमियाजन्य प्यान्क्रियाटाइटिस',
    gi_029: 'पेरिएनल एब्सेस',
    gi_031: 'मदिराजन्य एक्युट प्यान्क्रियाटाइटिस',
    gi_032: 'अनुसन्धान नगरिएको डिस्पेप्सिया',
    gi_033: 'अलार्म लक्षणसहित डिस्पेप्सिया',
    gi_034: 'एकलासिया (Achalasia)',
    gi_035: 'प्रोग्रेसिभ मेकानिकल डिस्फेजिया',
    gi_041: 'प्राइमरी बिलियरी कोलान्जाइटिस',
    gi_042: 'प्राइमरी स्क्लेरोजिङ कोलान्जाइटिस',
    gi_043: 'सिरोसिससँगै इसोफेजियल भेराइसिस',
    gi_045: 'सानो आन्द्राको ब्याक्टेरियल ओभरग्रोथ',
    gi_048: 'अन्ननलीमा बटन ब्याट्री',
    gi_049: 'कोलोरेक्टल क्यान्सर स्क्रिनिङ',
    gi_050: 'एक्युट अनजटिल भाइरल ग्यास्ट्रोएन्टेराइटिस',
    heme_001: 'आइरन कमीजन्य रक्तक्षय (Iron Deficiency Anemia)',
    heme_002: 'वृद्ध वयस्कमा आइरन कमी रक्तक्षय',
    heme_003: 'भिटामिन बी१२ कमी / पर्निसियस एनिमिया',
    heme_005: 'दीर्घकालीन रोगजन्य एनिमिया',
    heme_006: 'बिटा थैलेसिमिया माइनर (Beta Thalassemia Trait)',
    heme_007: 'G6PD डेफिसियन्सी',
    heme_011: 'सिकल सेल पेन क्राइसिस',
    heme_015: 'थ्रम्बोटिक थ्रम्बोसाइटोपेनिक पर्पुरा',
    heme_017: 'हेपारिनजन्य थ्रम्बोसाइटोपेनिया',
    heme_035: 'एक्युट हेमोलाइटिक ट्रान्सफ्युजन रिएक्सन',
    heme_036: 'ट्रान्सफ्युजनसम्बन्धी एक्युट लङ इन्जुरी',
    heme_038: 'प्यारोक्सिस्मल नोक्टर्नल हेमोग्लोबिनुरिया',
    heme_040: 'सिसा विषाक्तता (Lead Poisoning)',
    heme_043: 'सुपिरियर भेना काभा सिन्ड्रोम (SVC Syndrome)',
    heme_044: 'क्यान्सरजन्य हाइपरक्याल्सेमिया',
    heme_045: 'म्यालिग्नेन्ट स्पाइनल कर्ड कम्प्रेसन',
    heme_046: 'वारफारिन मेजर ब्लिडिङ रिभर्सल',
    heme_047: 'एक्युट डीभीटी (Acute Deep Vein Thrombosis)',
    id_001: 'गिआर्डियासिस',
    id_003: 'नन प्युरुलेन्ट सेलुलाइटिस',
    id_004: 'एन्टेरिक ज्वरो (Typhoid Fever)',
    id_005: 'अनजटिल डेंगु ज्वरो (Dengue Fever)',
    id_006: 'प्लाज्मोडियम भाइभ्याक्स मलेरिया',
    id_009: 'औषधि संवेदनशील क्षयरोग (Pulmonary TB)',
    id_010: 'हल्का एनिक्टेरिक लेप्टोस्पाइरोसिस',
    id_012: 'ज्वरोसहित आक्रामक ब्यासिलरी डिसेन्ट्री',
    id_013: 'दायाँ लोब अमिबिक लिभर एब्सेस',
    id_014: 'अनजटिल एक्युट पायलोनेफ्राइटिस',
    id_015: 'अनजटिल एक्युट ब्याक्टेरियल सिस्टाइटिस',
    id_016: 'हर्पिस जोस्टर (Herpes Zoster)',
    id_017: 'इन्फेक्सियस मोनोन्युक्लियोसिस',
    id_018: 'रेबिज पोस्ट एक्सपोजर (Rabies Prophylaxis)',
    id_019: 'गोनोकोकल युरेथ्राइटिस/सर्भिसाइटिस',
    id_023: 'क्लोस्ट्रिडियोइड्स डिफिसाइल कोलाइटिस',
    id_024: 'एसिम्प्टोम्याटिक ब्याक्टेर्युरिया',
    id_025: 'ओरल क्यान्डिडियासिस',
    id_026: 'एक्युट स्ट्रेप्टोकोकल फ्यारिन्जाइटिस',
    id_027: 'क्युटेनियस लार्भा माइग्रान्स',
    id_028: 'प्लाज्मोडियम फाल्सिपारम मलेरिया',
    id_032: 'हेपाटाइटिस बी निडलस्टिक एक्सपोजर',
    id_033: 'एचआइभी पोस्ट एक्सपोजर प्रोफिल्याक्सिस',
    id_034: 'टिटानस प्रोन घाउ (Tetanus Prone Wound)',
    id_038: 'एक्युट हेपाटाइटिस ए (Hepatitis A)',
    id_040: 'एक्युट एपिडिडिमो ओर्काइटिस',
    id_042: 'ट्राइकोमोनिएसिस (Trichomoniasis)',
    id_044: 'एक्युट सेप्टिक आर्थराइटिस',
    id_046: 'स्पोन्टेनियस ब्याक्टेरियल पेरिटोनाइटिस',
    id_047: 'ओर्बिटल सेलुलाइटिस (Orbital Cellulitis)',
    peds_001: 'तीव्र दम आक्रमण',
    peds_004: 'बालबालिकाको एक्युट भाइरल ग्यास्ट्रोएन्टेराइटिस',
    peds_008: 'हाइपरट्रफिक पाइलोरिक स्टेनोसिस',
    peds_009: 'इन्टस्टाइनल मालरोटेसन र मिडगट भोल्भुलस',
    peds_015: 'हात खुट्टा र मुखको रोग (HFMD)',
    peds_016: 'आइरन कमीजन्य रक्तक्षय (Iron Deficiency Anemia)',
    peds_017: 'बालबालिकाको ब्याक्टेरियल निमोनिया',
    peds_018: 'नवजात शिशुको सेप्सिस',
    peds_021: 'ट्रान्जिएन्ट साइनोभाइटिस (Transient Synovitis)',
    peds_026: 'एक्युट पोस्ट स्ट्रेप्टोकोकल ग्लोमेरुलोनेफ्राइटिस',
    peds_027: 'बालबालिकामा ज्वरोसहित मूत्रमार्ग संक्रमण',
    peds_032: 'बालबालिकाको एटोपिक डर्माटाइटिस',
    peds_034: 'गाईको दूध प्रोटिन एलर्जी',
    peds_038: 'मोनोसिम्प्टोम्याटिक नोक्टर्नल इन्युरेसिस',
    peds_040: 'बालबालिकामा एक्युट आइरन ओभरडोज',
    peds_044: 'कन्जेनिटल एड्रेनल हाइपरप्लासिया',
    peds_045: 'विल्म्स ट्युमर (Wilms Tumor)',
    peds_047: 'बालबालिकाको एक्युट इम्युन थ्रम्बोसाइटोपेनिया',
    peds_048: 'नवजात ओप्थाल्मिया नियोनेटोरम',
    peds_049: 'ब्रेथ होल्डिङ स्पेल्स (Breath Holding Spells)',
    peds_050: 'चुर्ना (Enterobiasis)',
    ayur_001: 'अम्लपित्त (Hyperacidity)',
    ayur_002: 'वात कफ कास',
    ayur_003: 'विबन्ध (Constipation)',
    ayur_004: 'दीर्घकालीन अम्लपित्त (Chronic Gastritis)',
    ayur_005: 'रिफ्लक्स प्रधान अम्लपित्त',
    ayur_006: 'पखाला प्रधान ग्रहणी',
    ayur_007: 'दीर्घकालीन मालएब्जर्प्सनसहित ग्रहणी',
    ayur_008: 'वातज ग्रहणी',
    ayur_009: 'बस्ने जीवनशैलीजन्य विबन्ध',
    ayur_010: 'रक्तस्रावी आन्तरिक अर्श',
    ayur_011: 'थक्का परेको बाह्य अर्श (Arsha)',
    ayur_012: 'रक्तार्श (रगत बग्ने पाइल्स)',
    ayur_013: 'कमला (Acute Viral Hepatitis)',
    ayur_014: 'मदिराजन्य कमला (Kamala)',
    ayur_015: 'स्थौल्य (Obesity Metabolic Syndrome)',
    ayur_016: 'स्थौल्य (Obesity with Dyslipidemia)',
    ayur_017: 'कफ पित्त प्रमेह',
    ayur_018: 'प्रमेहपूर्व (Prediabetes)',
    ayur_019: 'प्रमेहजन्य पादघाउ (Diabetic Foot Ulcer)',
    ayur_020: 'अग्निमान्द्य (Functional Dyspepsia)',
    ayur_021: 'मन्दाग्नि',
    ayur_022: 'वातज उदरशूल',
    ayur_023: 'उदरशूल (Vatakapha Colic)',
    ayur_024: 'तीव्र अतिसार (Acute Watery Diarrhea)',
    ayur_025: 'रक्तातिसार (Bloody Dysentery)',
    ayur_026: 'अजीर्ण (Acute Indigestion)',
    ayur_027: 'यकृत विकार (Fatty Liver)',
    ayur_028: 'यकृत विकार (Chronic Liver Disease)',
    ayur_029: 'सन्धिवात (घुँडाको गठिया)',
    ayur_030: 'आमवात (Rheumatoid Arthritis)',
    ayur_031: 'गृध्रसी (Sciatica)',
    ayur_032: 'कटिशूल (Lumbar Spondylosis)',
    ayur_033: 'मन्यास्तम्भ (Cervical Spondylosis)',
    ayur_034: 'अवबाहुक (Frozen Shoulder)',
    ayur_035: 'वातरक्त (Gout Arthritis)',
    ayur_036: 'वातकण्टक (Plantar Fasciitis)',
    ayur_037: 'अर्धावभेदक (Migraine)',
    ayur_038: 'अनिद्रा (Insomnia)',
    ayur_039: 'अर्दित (Facial Palsy)',
    ayur_040: 'कम्पवात (Parkinsonian Tremor)',
    ayur_041: 'तमक श्वास (Bronchial Asthma)',
    ayur_042: 'वातज कास (Dry Cough)',
    ayur_043: 'कफज कास (Productive Cough)',
    ayur_044: 'शिरशूल (Tension Headache)',
    ayur_045: 'भ्रम (Vertigo)',
    ayur_046: 'पक्षाघात (Post Stroke Hemiparesis)',
    ayur_047: 'मांसगत वात',
    ayur_048: 'अस्थिक्षय (Osteoporosis)',
    ayur_049: 'पित्तज कास (Acute Bronchitis)',
    ayur_050: 'स्मृतिभ्रंश (Mild Cognitive Impairment)',
  },
};

/**
 * Returns a clean, learner-friendly working-diagnosis label (2-55 chars) for a case.
 * @param {object} caseData
 * @param {"en"|"ne"|string} lang
 */
export function extractDiagnosisLabel(caseData, lang = 'en') {
  if (!caseData || typeof caseData !== 'object') return '';
  const isNe = String(lang || 'en').toLowerCase().startsWith('ne');
  const table = DX_OVERRIDE[isNe ? 'ne' : 'en'] || {};
  const override = caseData.id ? table[caseData.id] : null;
  if (override) return override;
  const en = getDxEn(caseData);
  return isNe ? getDxNe(caseData, en) || en : en;
}

export const getDiagnosisLabel = extractDiagnosisLabel;
