// Bilingual UI dictionary + helpers for Dr. Bishnu's Clinic (English / नेपाली).
// Canonical data values (specialties, dosing, warnings, medicine labels) stay in English
// so scoring and case logic never depend on the display language.

export const LANGUAGES = ['en', 'ne'];
export const DEFAULT_LANGUAGE = 'en';

export const STRINGS = {
  en: {
    'meta.title': "Dr. Bishnu's Clinic — Clinical Consultation Simulator",

    /* Language switcher */
    'lang.aria': 'Language',
    'lang.en': 'English',
    'lang.ne': 'नेपाली',

    /* Start screen */
    'brand.eyebrow': 'Interactive Clinical Simulation',
    'brand.title': "Dr. Bishnu's Clinic",
    'brand.sub': 'Take histories. Read vitals. Prescribe with confidence — then live with the outcome.',
    'start.disclaimerStrong': 'Educational simulation only',
    'start.disclaimerRest': ' — not a substitute for professional medical advice.',
    'start.rosterTitle': 'Choose your doctor',
    'start.rosterDesc': "Pick who will run today's clinic. You can personalise the name of any doctor except Dr. Bishnu.",
    'start.doctorCount': '{count} doctors',
    'start.doctorCountOne': '{count} doctor',
    'start.rosterAria': 'Doctor roster',
    'start.founder': 'Founder',
    'start.nameLocked': 'Name locked',
    'start.editNameAria': 'Editable name for {name}',
    'start.selectedDoctor': 'Selected doctor',
    'start.defaultSpecialty': 'Default specialty: {specialty}',
    'start.setupSr': 'Clinic setup',
    'start.specialtyLabel': 'Specialty Override',
    'start.filterHintAll': 'All specialties · {count} cases loaded',
    'start.filterHintOne': '{specialty} · {count} of {total} cases loaded',
    'start.allSpecialties': 'All specialties',
    'start.casesUnit': 'cases',
    'start.loadingCases': 'Loading cases…',
    'start.loadingStatus': 'Loading cases…',
    'start.factsAria': 'Clinic rules at a glance',
    'start.factCases': '{count} realistic cases',
    'start.factSpecialties': 'Across {specialties} specialties, {difficulties} difficulty levels',
    'start.factVoice': 'Voice + subtitles',
    'start.factVoiceSub': 'Every patient speaks their history aloud',
    'start.factOutcomes': 'Real outcomes',
    'start.factOutcomesSub': 'Track discharged patients day by day',
    'start.startBtn': 'Start Clinic Shift',
    'start.tipHtml': 'Tip: click <strong>Inspect Chart &amp; Vitals</strong> before prescribing. Allergies and PMH change everything.',
    'start.footer': 'Built for curious minds and medical students · By',
    'start.loadErrorTitle': 'Cases could not be loaded.',
    'start.loadErrorIntro': 'Could not load js/data/cases.json.',
    'start.loadErrorHelp': 'If you opened index.html directly from disk, browsers block ES modules and local file fetches. Run a tiny local server in this folder (for example python -m http.server 8000) and open http://localhost:8000/.',

    /* Doctor taglines */
    'doctor.bishnu.tagline': 'Consultant Physician · Founder of the Clinic',
    'doctor.young_female.tagline': 'Resident Physician · Quick thinker, gentle bedside manner',
    'doctor.senior_female.tagline': 'Senior Consultant · Decades of diagnostic wisdom',
    'doctor.young_male.tagline': 'Resident Physician · Energetic and evidence-driven',
    'doctor.senior_male.tagline': 'Senior Consultant · Calm in every crisis',

    /* Specialties + difficulty */
    'specialty.ALL': 'All specialties',
    'specialty.Infectious Disease': 'Infectious Disease',
    'specialty.ENT / Primary Care': 'ENT / Primary Care',
    'specialty.Gastroenterology': 'Gastroenterology',
    'specialty.Pulmonology': 'Pulmonology',
    'specialty.General Practice': 'General Practice',
    'specialty.Hematology': 'Hematology',
    'specialty.Pediatrics': 'Pediatrics',
    'specialty.Cardiology': 'Cardiology',
    'specialty.Endocrinology': 'Endocrinology',
    'specialty.Ayurveda': 'Ayurveda',
    'difficulty.Easy': 'Easy',
    'difficulty.Medium': 'Medium',
    'difficulty.Hard': 'Hard',
    'sex.Male': 'Male',
    'sex.Female': 'Female',
    'sex.Other': 'Other',

    /* Ranks */
    'rank.Chief of Medicine': 'Chief of Medicine',
    'rank.Senior Consultant': 'Senior Consultant',
    'rank.Attending Physician': 'Attending Physician',
    'rank.Junior Resident': 'Junior Resident',
    'rank.Doctor on Probation': 'Doctor on Probation',

    /* HUD */
    'hud.onDuty': 'On duty',
    'hud.reputation': 'Reputation',
    'hud.repTitle': 'Reputation falls with complications and fatalities. Reach 0% and your license is suspended.',
    'hud.funds': 'Clinic Funds',
    'hud.fundsTitle': 'Clinic funds earned from good outcomes, lost after malpractice.',
    'hud.statsAria': 'Patient statistics',
    'hud.cured': 'Cured',
    'hud.complications': 'Complications',
    'hud.fatalities': 'Fatalities',
    'hud.mute': 'Mute audio',
    'hud.unmute': 'Unmute audio',
    'hud.endShift': 'End Shift',
    'hud.endShiftTitle': 'End this shift and review your performance',

    /* Clinic stage + speech */
    'clinic.aria': 'Main clinic consultation room',
    'clinic.firstArriving': 'First patient arriving in {s}s…',
    'clinic.nextArriving': 'Next patient arriving in {s}s…',
    'clinic.speaking': 'Speaking…',
    'clinic.historyComplete': 'History complete',
    'clinic.replay': 'Replay voice',
    'clinic.replayTitle': "Replay the patient's voice",
    'clinic.inspectChart': 'Inspect Chart & Vitals',
    'clinic.chartVitals': 'Chart & Vitals',
    'clinic.chartAria': 'Patient chart and vitals',
    'clinic.closeChart': 'Close chart',
    'clinic.closeChartFull': 'Close Chart & Vitals',
    'clinic.leaveWarning': 'You are in the middle of an active clinic shift. Leaving now will abandon your patients and progress. Are you sure you want to leave?',

    /* Chart */
    'chart.meta': '{age} yrs · {sex} · {difficulty} case',
    'chart.age': 'Age',
    'chart.ageValue': '{age} years',
    'chart.sex': 'Sex',
    'chart.weight': 'Weight',
    'chart.notRecorded': 'Not recorded',
    'chart.temp': 'Temperature',
    'chart.bp': 'Blood Pressure',
    'chart.hr': 'Heart Rate',
    'chart.allergies': 'Allergies',
    'chart.none': 'None',
    'chart.pmh': 'Past Medical History / Clinical Notes',
    'chart.noHistory': 'No significant history recorded',
    'chart.note': '⚕ Always check allergies and PMH before choosing a drug, dose schedule and counselling points.',

    /* Prescription pad */
    'rx.padAria': 'Digital prescription pad',
    'rx.lockedTitle': 'Prescription pad locked',
    'rx.lockedDesc': "Listen carefully to the patient's history. The pad unlocks when they finish describing their symptoms.",
    'rx.title': 'Digital Prescription Pad',
    'rx.subtitle': 'Select the medication, dosing schedule and every warning this patient needs.',
    'rx.step1': 'Primary Medication / Intervention',
    'rx.step2': 'Dosing Frequency',
    'rx.step3': 'Meal / Administration Timing',
    'rx.step4': 'Course Duration',
    'rx.step5': 'Crucial Contraindication / Lifestyle Warnings',
    'rx.selectAll': '(select all that apply)',
    'rx.medAria': 'Primary medication or intervention',
    'rx.freqAria': 'Dosing frequency',
    'rx.mealAria': 'Meal or administration timing',
    'rx.durAria': 'Course duration',
    'rx.select': 'Select…',
    'rx.sign': 'Sign & Dispense Prescription',
    'rx.error.med': 'Choose a primary medication or intervention.',
    'rx.error.freq': 'Choose a dosing frequency.',
    'rx.error.meal': 'Choose a meal / administration timing.',
    'rx.error.dur': 'Choose a course duration.',
    'rx.error.warn': 'Select at least one counselling warning — these instructions keep the patient safe.',

    /* Tracker */
    'tracker.aria': 'Live patient outcome tracker',
    'tracker.title': 'Patient Outcome Tracker',
    'tracker.subHtml': 'Discharged patients are followed day by day. Click a <strong>completed</strong> card for its clinical pearl.',
    'tracker.emptyTitle': 'No patients discharged yet',
    'tracker.emptyDesc': 'Your first prescription will appear here and start its treatment course.',
    'tracker.dayOf': 'Day {day} of {total}',
    'tracker.progressAria': 'Treatment course progress',
    'tracker.inProgress': 'Treatment course in progress',
    'tracker.pearlLink': 'Clinical pearl →',
    'tracker.completeA11y': 'Treatment course complete. Open clinical pearl.',
    'tracker.progressA11y': 'Day {day} of {total}. Treatment course in progress.',
    'tracker.toastCured': '{name} completed treatment — recovered. Click the card for the clinical pearl.',
    'tracker.toastComp': "{name}'s course is complete with complications. Click the card to review why.",
    'tracker.toastFat': "{name}'s course ended fatally. Click the card to review the clinical pearl.",

    /* Toasts */
    'toast.padUnlocked': 'Prescription pad unlocked — inspect the chart, then prescribe.',
    'toast.muted': 'Audio muted. Subtitles remain on.',
    'toast.audioOn': 'Audio on.',
    'toast.langNe': 'Language switched to नेपाली.',
    'toast.langEn': 'Language switched to English.',

    /* Result panel */
    'result.discharged': 'Discharged · {specialty} · {med}',
    'result.title.optimal': 'Excellent prescription — patient improving',
    'result.title.acceptable': 'Acceptable alternative — patient improving',
    'result.acceptableOutcome': 'The patient improves on {med}. This is a clinically acceptable alternative to first-line therapy for this presentation.',
    'result.medication': 'Medication',
    'result.frequency': 'Frequency',
    'result.meal': 'Meal timing',
    'result.duration': 'Duration',
    'result.frequencyRecorded': 'Frequency recorded:',
    'result.guidelineFrequency': 'guideline frequency:',
    'result.correct': 'correct:',
    'result.warnings': 'Warnings:',
    'result.warningsAll': 'all essential counselling covered',
    'result.missedWarning': 'Missed warning:',
    'result.missedWarnings': 'Missed warnings:',
    'result.extraWarnings': 'Extra counselling selected:',
    'result.noRepPenalty': 'no reputation penalty',
    'result.coachingPenalty': 'Coaching tip: counselling gaps reduced reputation by {n}% — they do not change cure or complication status.',
    'result.optimalOutcome': 'The patient responded well to {med}: symptoms settled and follow-up confirmed recovery.',
    'result.wrongOutcome': 'The patient did not improve as expected and returned with a complication.',
    'result.dangerousOutcome': 'The patient deteriorated rapidly and died.',
    'result.scheduleWorseningOutcome': 'The correct medication was chosen, but the dosing plan had multiple errors: {detail}. The patient did not improve as expected and returned with a complication.',
    'result.note.minorSchedule': 'Minor schedule note: {detail}. This did not prevent recovery.',
    'result.note.warning': 'Coaching note: {detail}. This did not change the patient\'s recovery.',
    'result.note.missed': 'missed counselling: {list}',
    'result.note.extra': 'extra counselling: {list}',
    'result.curedPlus': 'Cured +1',
    'result.compPlus': 'Complication +1',
    'result.fatPlus': 'Fatality +1',
    'result.reputation': 'Reputation',
    'result.funds': 'Funds',
    'result.preparingReview': 'Preparing shift review…',
    'result.nextPatient': 'Next Patient',
    'result.clinicalPearl': 'Clinical Pearl',
    'tier.optimal': 'first-line choice',
    'tier.acceptable': 'acceptable alternative',
    'tier.wrong': 'ineffective for this condition',
    'tier.dangerous': 'dangerous / contraindicated',
    'status.improving.badge': 'Improving',
    'status.improving.full': 'Improving',
    'status.improving.resultTitle': 'Patient Improving',
    'status.worsening.badge': 'Worsening',
    'status.worsening.full': 'Adverse Reaction / Worsening',
    'status.worsening.resultTitle': 'Adverse Reaction / Worsening',
    'status.critical.badge': 'Critical',
    'status.critical.full': 'Critical / Fatal',
    'status.critical.resultTitle': 'Critical / Fatal Outcome',

    /* Result banner status tags (distinct from the main heading) */
    'result.tag.suboptimalPlan': 'Suboptimal Plan',
    'result.tag.wrongDrug': 'Wrong Drug',
    'result.tag.fatal': 'Fatal Error',

    /* Frequencies, meal timing, durations, warnings (canonical values stay English) */
    'freq.Once daily': 'Once daily',
    'freq.Twice daily': 'Twice daily',
    'freq.Three times daily': 'Three times daily',
    'freq.Every 6 hours as needed': 'Every 6 hours as needed',
    'freq.Single stat dose': 'Single stat dose',
    'meal.Before food / Empty stomach': 'Before food / Empty stomach',
    'meal.With or after food': 'With or after food',
    'meal.Regardless of meals': 'Regardless of meals',
    'dur.Single dose': 'Single dose',
    'dur.3 days': '3 days',
    'dur.5 days': '5 days',
    'dur.7 days': '7 days',
    'dur.14 days': '14 days',
    'dur.Ongoing / Refer to ER': 'Ongoing / Refer to ER',
    'warn.Strictly avoid alcohol': 'Strictly avoid alcohol',
    'warn.Avoid NSAIDs/Aspirin': 'Avoid NSAIDs/Aspirin',
    'warn.Complete full course even if feeling better': 'Complete full course even if feeling better',
    'warn.Avoid driving/operating machinery': 'Avoid driving/operating machinery',
    'warn.Increase fluid intake': 'Increase fluid intake',
    'warn.Avoid dairy/antacids within 2 hours': 'Avoid dairy/antacids within 2 hours',
    'warn.Avoid known triggers (smoke, dust, cold air)': 'Avoid known triggers (smoke, dust, cold air)',
    'warn.Avoid known triggers (stress, poor sleep, skipped meals)': 'Avoid known triggers (stress, poor sleep, skipped meals)',
    'warn.Rinse mouth after inhaler': 'Rinse mouth after inhaler',
    'warn.Seek emergency care if symptoms worsen': 'Seek emergency care if symptoms worsen',
    'warn.Monitor blood sugar closely': 'Monitor blood sugar closely',
    'warn.Avoid lying down within 3 hours of eating': 'Avoid lying down within 3 hours of eating',
    'warn.Do not wear contact lenses until cleared': 'Do not wear contact lenses until cleared',
    'warn.Avoid strenuous activity until reviewed': 'Avoid strenuous activity until reviewed',
    'warn.Do not stop therapy without medical advice': 'Do not stop therapy without medical advice',
    'warn.Avoid spicy/sour/fried foods (Pathya)': 'Avoid spicy/sour/fried foods (Pathya)',
    'warn.Avoid cold/fried foods (Pathya)': 'Avoid cold/fried foods (Pathya)',
    'warn.Take on an empty stomach with warm water': 'Take on an empty stomach with warm water',
    'warn.Avoid day-time sleeping and suppression of natural urges': 'Avoid day-time sleeping and suppression of natural urges',

    /* Clinical pearl modal */
    'pearl.close': 'Close clinical pearl',
    'pearl.kicker': 'Clinical Pearl · {specialty}',
    'pearl.meta': '{age} yrs · {sex} · {difficulty} case',
    'pearl.courseComplete': 'Course complete',
    'pearl.whatHappened': 'What happened',
    'pearl.yourMed': 'Your medication',
    'pearl.freq': 'Dosing frequency',
    'pearl.meal': 'Meal timing',
    'pearl.duration': 'Course duration',
    'pearl.counselling': 'Counselling given',
    'pearl.repChange': 'Reputation change',
    'pearl.firstLine': 'First-line approach',
    'pearl.essentialWarnings': 'Essential warnings:',
    'pearl.noneSelected': 'None selected',

    /* Review screen */
    'review.gameOverEyebrow': 'Game Over',
    'review.eyebrow': 'Shift Review',
    'review.title.suspended': 'Medical License Suspended',
    'review.title.shiftEnded': 'Clinic Shift Ended',
    'review.reason.quit': 'You ended the shift early. Here is how your patients fared — and what each case teaches.',
    'review.stat.rep': 'Final Reputation',
    'review.stat.funds': 'Clinic Funds',
    'review.stat.cured': 'Cured',
    'review.stat.comp': 'Complications',
    'review.stat.fat': 'Fatalities',
    'review.stat.consults': 'Consultations',
    'review.playAgain': 'Play Again',
    'review.hint': 'Every case is randomised — a new shift brings a new order of patients.',
    'review.postmortemTitle': 'Case-by-case post-mortem review',
    'review.subOne': '{prescribed} prescribed consultation · {seen} patient seen · listed in shift order',
    'review.subMany': '{prescribed} prescribed consultations · {seen} patients seen · listed in shift order',
    'review.empty': 'No prescriptions were written before the shift ended. The waiting room remains full of unanswered questions.',
    'review.correct': 'Correct',
    'review.incorrect': 'Incorrect',
    'review.rx.kicker': 'Your prescription',
    'review.rx.optimal': 'Cured — optimal prescription',
    'review.rx.validAlt': 'Cured — valid alternative',
    'review.rx.fatal': 'Fatal — dangerous choice',
    'review.rx.wrong': 'Wrong treatment — complication',
    'review.rx.partial': 'Partial care plan — complication',
    'review.verdict.correct': 'Correct',
    'review.verdict.validAlt': '✓ Valid Alternative',
    'review.verdict.fatal': 'Fatal',
    'review.verdict.wrong': 'Wrong',
    'review.verdict.partial': 'Partial',
    'review.first.kicker': 'Gold-standard reference',
    'review.first.title': 'First-line plan',
    'review.first.reference': 'Reference',
    'review.medNote.optimal': 'First-line choice',
    'review.medNote.acceptable': 'Acceptable alternative',
    'review.medNote.wrong': 'Ineffective for this case · first-line: {med}',
    'review.medNote.dangerous': 'Dangerous / contraindicated · first-line: {med}',
    'review.guideline': 'Guideline: {value}',
    'review.warningsSelected': 'Warnings you selected',
    'review.essentialWarnings': 'Essential warnings',
    'review.essentialCovered': '{covered}/{total} essential covered',
    'review.covered': '{total}/{total} covered',
    'review.chip.coveredTitle': 'Essential counselling covered',
    'review.chip.notRequiredTitle': "Not part of this case's essential counselling",
    'review.chip.extraTitle': 'Extra counselling — not required for this case; shown as a coaching tip only',
    'review.chip.missedTitle': 'Required counselling was not selected',
    'review.chip.notRequired': 'not required',
    'review.chip.extra': 'extra',
    'review.chip.missed': 'missed',
    'review.noWarningsSelected': 'No warnings selected',
    'review.minorMismatch': 'Minor schedule difference',
    'review.coachingPenalty': 'Coaching tips only — counselling gaps never cause a complication, but they reduced reputation by {n}%.',
    'review.coachingNoPenalty': 'Coaching tips only — this benign advice had no reputation penalty.',
    'review.pearl': 'Clinical Pearl',
    'review.meta': '{specialty} · {difficulty} · Discharged on {med}',
    'review.ageSex': '{age} yrs, {sex}',
    'review.planComponentsAria': 'Your four chosen components',
    'review.firstComponentsAria': 'First-line components',

    /* Game-over explanations */
    'gameover.rep': 'Your reputation fell to 0% after repeated unsafe or ineffective prescriptions. The Medical Council has suspended your license to practise.',
    'gameover.fat': 'Three patients died under your care. The Medical Council has suspended your license pending review.',
    'gameover.resolved': 'After {resolved} consultations, fatalities ({fatalities}) exceeded patients cured ({cured}). The Medical Council has suspended your license.'
  },

  ne: {
    'meta.title': "डा. विष्णुको क्लिनिक — क्लिनिकल परामर्श सिमुलेटर",

    /* Language switcher */
    'lang.aria': 'भाषा',
    'lang.en': 'English',
    'lang.ne': 'नेपाली',

    /* Start screen */
    'brand.eyebrow': 'अन्तरक्रियात्मक क्लिनिकल सिमुलेसन',
    'brand.title': 'डा. विष्णुको क्लिनिक',
    'brand.sub': 'इतिहास सुन्नुहोस्। भाइटल्स हेर्नुहोस्। आत्मविश्वासका साथ औषधि लेख्नुहोस् — अनि परिणाम आफैं भोग्नुहोस्।',
    'start.disclaimerStrong': 'शैक्षिक सिमुलेसन मात्र',
    'start.disclaimerRest': ' — व्यावसायिक चिकित्सा सल्लाहको विकल्प होइन।',
    'start.rosterTitle': 'आफ्नो डाक्टर छान्नुहोस्',
    'start.rosterDesc': 'आजको क्लिनिक कसले सञ्चालन गर्ने छान्नुहोस्। डा. विष्णुबाहेक अन्य डाक्टरको नाम तपाईं आफैं मिलाउन सक्नुहुन्छ।',
    'start.doctorCount': '{count} डाक्टर',
    'start.doctorCountOne': '{count} डाक्टर',
    'start.rosterAria': 'डाक्टर सूची',
    'start.founder': 'संस्थापक',
    'start.nameLocked': 'नाम लक गरिएको',
    'start.editNameAria': '{name} को नाम सम्पादन गर्नुहोस्',
    'start.selectedDoctor': 'छानिएको डाक्टर',
    'start.defaultSpecialty': 'पूर्वनिर्धारित विशेषज्ञता: {specialty}',
    'start.setupSr': 'क्लिनिक सेटअप',
    'start.specialtyLabel': 'विशेषज्ञता ओभरराइड',
    'start.filterHintAll': 'सबै विशेषज्ञता · {count} केस लोड भयो',
    'start.filterHintOne': '{specialty} · {total} मध्ये {count} केस लोड भयो',
    'start.allSpecialties': 'सबै विशेषज्ञता',
    'start.casesUnit': 'केस',
    'start.loadingCases': 'केस लोड हुँदैछ…',
    'start.loadingStatus': 'केस लोड हुँदैछ…',
    'start.factsAria': 'क्लिनिकका मुख्य नियमहरू',
    'start.factCases': '{count} वास्तविक केस',
    'start.factSpecialties': '{specialties} विशेषज्ञता र {difficulties} कठिनाई स्तरमा',
    'start.factVoice': 'आवाज + उपशीर्षक',
    'start.factVoiceSub': 'हरेक बिरामीले आफ्नो इतिहास बोलेर सुनाउँछन्',
    'start.factOutcomes': 'वास्तविक परिणाम',
    'start.factOutcomesSub': 'डिस्चार्ज भएका बिरामीलाई दिनदिनै ट्र्याक गर्नुहोस्',
    'start.startBtn': 'क्लिनिक सुरु गर्नुहोस्',
    'start.tipHtml': 'सुझाव: औषधि लेख्नुअघि <strong>चार्ट र भाइटल्स हेर्नुहोस्</strong>मा क्लिक गर्नुहोस्। एलर्जी र पुरानो रोग इतिहासले सबै कुरा बदल्छ।',
    'start.footer': 'जिज्ञासु मन र मेडिकल विद्यार्थीका लागि · निर्माण:',
    'start.loadErrorTitle': 'केसहरू लोड हुन सकेनन्।',
    'start.loadErrorIntro': 'js/data/cases.json लोड गर्न सकिएन।',
    'start.loadErrorHelp': 'यदि तपाईंले index.html सिधै डिस्कबाट खोल्नुभयो भने ब्राउजरले ES मोड्युल र स्थानीय फाइल फेच रोक्छ। यही फोल्डरमा सानो लोकल सर्भर चलाउनुहोस् (जस्तै python -m http.server 8000) र http://localhost:8000/ खोल्नुहोस्।',

    /* Doctor taglines */
    'doctor.bishnu.tagline': 'वरिष्ठ परामर्शदाता चिकित्सक · क्लिनिकका संस्थापक',
    'doctor.young_female.tagline': 'रेसिडेन्ट चिकित्सक · छिटो सोच्ने, कोमल व्यवहार',
    'doctor.senior_female.tagline': 'वरिष्ठ परामर्शदाता · दशकौंको निदान अनुभव',
    'doctor.young_male.tagline': 'रेसिडेन्ट चिकित्सक · ऊर्जावान र प्रमाणमा आधारित',
    'doctor.senior_male.tagline': 'वरिष्ठ परामर्शदाता · हरेक संकटमा शान्त',

    /* Specialties + difficulty */
    'specialty.ALL': 'सबै विशेषज्ञता',
    'specialty.Infectious Disease': 'संक्रामक रोग',
    'specialty.ENT / Primary Care': 'नाक–कान–घाँटी / प्राथमिक उपचार',
    'specialty.Gastroenterology': 'ग्यास्ट्रोएन्टेरोलोजी',
    'specialty.Pulmonology': 'फोक्सो रोग',
    'specialty.General Practice': 'सामान्य चिकित्सा',
    'specialty.Hematology': 'हेमाटोलोजी',
    'specialty.Pediatrics': 'बालरोग',
    'specialty.Cardiology': 'कार्डियोलोजी',
    'specialty.Endocrinology': 'इन्डोक्राइनोलोजी',
    'specialty.Ayurveda': 'आयुर्वेद',
    'difficulty.Easy': 'सजिलो',
    'difficulty.Medium': 'मध्यम',
    'difficulty.Hard': 'कठिन',
    'sex.Male': 'पुरुष',
    'sex.Female': 'महिला',
    'sex.Other': 'अन्य',

    /* Ranks */
    'rank.Chief of Medicine': 'मुख्य चिकित्सक (चिफ अफ मेडिसिन)',
    'rank.Senior Consultant': 'वरिष्ठ परामर्शदाता',
    'rank.Attending Physician': 'उपस्थित चिकित्सक',
    'rank.Junior Resident': 'जुनियर रेसिडेन्ट',
    'rank.Doctor on Probation': 'परिवीक्षामा रहेका डाक्टर',

    /* HUD */
    'hud.onDuty': 'ड्युटीमा',
    'hud.reputation': 'प्रतिष्ठा',
    'hud.repTitle': 'जटिलता र मृत्यु बढ्दा प्रतिष्ठा घट्छ। ०% पुगेमा इजाजतपत्र निलम्बन हुन्छ।',
    'hud.funds': 'क्लिनिक कोष',
    'hud.fundsTitle': 'राम्रो उपचारबाट क्लिनिक कोष बढ्छ, लापरवाहीबाट घट्छ।',
    'hud.statsAria': 'बिरामी तथ्याङ्क',
    'hud.cured': 'निको भएका',
    'hud.complications': 'जटिलता',
    'hud.fatalities': 'मृत्यु',
    'hud.mute': 'आवाज बन्द गर्नुहोस्',
    'hud.unmute': 'आवाज खोल्नुहोस्',
    'hud.endShift': 'शिफ्ट अन्त्य',
    'hud.endShiftTitle': 'यो शिफ्ट अन्त्य गरी आफ्नो प्रदर्शनको समीक्षा गर्नुहोस्',

    /* Clinic stage + speech */
    'clinic.aria': 'मुख्य क्लिनिक परामर्श कक्ष',
    'clinic.firstArriving': 'पहिलो बिरामी {s} सेकेन्डमा आउँदैछन्…',
    'clinic.nextArriving': 'अर्को बिरामी {s} सेकेन्डमा आउँदैछन्…',
    'clinic.speaking': 'बोल्दैछन्…',
    'clinic.historyComplete': 'इतिहास सकियो',
    'clinic.replay': 'आवाज फेरि सुन्नुहोस्',
    'clinic.replayTitle': 'बिरामीको आवाज फेरि सुन्नुहोस्',
    'clinic.inspectChart': 'चार्ट र भाइटल्स हेर्नुहोस्',
    'clinic.chartVitals': 'चार्ट र भाइटल्स',
    'clinic.chartAria': 'बिरामीको चार्ट र भाइटल्स',
    'clinic.closeChart': 'चार्ट बन्द गर्नुहोस्',
    'clinic.closeChartFull': 'चार्ट बन्द गर्नुहोस्',
    'clinic.leaveWarning': 'तपाईं सक्रिय क्लिनिक शिफ्टको बीचमा हुनुहुन्छ। अहिले छोड्नुभयो भने बिरामी र प्रगति गुम्नेछ। के तपाईं पक्का छोड्न चाहनुहुन्छ?',

    /* Chart */
    'chart.meta': '{age} वर्ष · {sex} · {difficulty} केस',
    'chart.age': 'उमेर',
    'chart.ageValue': '{age} वर्ष',
    'chart.sex': 'लिङ्ग',
    'chart.weight': 'तौल',
    'chart.notRecorded': 'अभिलेख छैन',
    'chart.temp': 'तापक्रम',
    'chart.bp': 'रक्तचाप',
    'chart.hr': 'मुटुको धड्कन',
    'chart.allergies': 'एलर्जी',
    'chart.none': 'छैन',
    'chart.pmh': 'पुरानो रोग इतिहास / क्लिनिकल नोट',
    'chart.noHistory': 'उल्लेखनीय इतिहास अभिलेख छैन',
    'chart.note': '⚕ औषधि, सेवन तालिका र परामर्श छान्नुअघि एलर्जी र पुरानो रोग इतिहास अवश्य जाँच्नुहोस्।',

    /* Prescription pad */
    'rx.padAria': 'डिजिटल प्रेस्क्रिप्शन प्याड',
    'rx.lockedTitle': 'प्रेस्क्रिप्शन प्याड लक छ',
    'rx.lockedDesc': 'बिरामीको इतिहास ध्यान दिएर सुन्नुहोस्। लक्षण बताइसकेपछि प्याड खुल्छ।',
    'rx.title': 'डिजिटल प्रेस्क्रिप्शन प्याड',
    'rx.subtitle': 'औषधि, सेवन तालिका र बिरामीलाई आवश्यक सबै सावधानी छान्नुहोस्।',
    'rx.step1': 'मुख्य औषधि / उपचार',
    'rx.step2': 'औषधि सेवन आवृत्ति',
    'rx.step3': 'खाना / सेवन समय',
    'rx.step4': 'उपचार अवधि',
    'rx.step5': 'महत्त्वपूर्ण सावधानी / जीवनशैली निर्देश',
    'rx.selectAll': '(लागू हुने सबै छान्नुहोस्)',
    'rx.medAria': 'मुख्य औषधि वा उपचार',
    'rx.freqAria': 'औषधि सेवन आवृत्ति',
    'rx.mealAria': 'खाना वा सेवन समय',
    'rx.durAria': 'उपचार अवधि',
    'rx.select': 'छान्नुहोस्…',
    'rx.sign': 'हस्ताक्षर गरी औषधि दिनुहोस्',
    'rx.error.med': 'मुख्य औषधि वा उपचार छान्नुहोस्।',
    'rx.error.freq': 'औषधि सेवन आवृत्ति छान्नुहोस्।',
    'rx.error.meal': 'खाना / सेवन समय छान्नुहोस्।',
    'rx.error.dur': 'उपचार अवधि छान्नुहोस्।',
    'rx.error.warn': 'कम्तीमा एक सावधानी छान्नुहोस् — यी निर्देशनले बिरामीलाई सुरक्षित राख्छन्।',

    /* Tracker */
    'tracker.aria': 'प्रत्यक्ष बिरामी परिणाम ट्र्याकर',
    'tracker.title': 'बिरामी परिणाम ट्र्याकर',
    'tracker.subHtml': 'डिस्चार्ज भएका बिरामीलाई दिनदिनै निगरानी गरिन्छ। क्लिनिकल पर्ल हेर्न <strong>पूरा भएको</strong> कार्डमा क्लिक गर्नुहोस्।',
    'tracker.emptyTitle': 'अहिलेसम्म कुनै बिरामी डिस्चार्ज भएको छैन',
    'tracker.emptyDesc': 'तपाईंको पहिलो प्रेस्क्रिप्शन यहाँ देखिनेछ र उपचार अवधि सुरु हुनेछ।',
    'tracker.dayOf': 'दिन {day} / {total}',
    'tracker.progressAria': 'उपचार अवधिको प्रगति',
    'tracker.inProgress': 'उपचार अवधि चलिरहेको छ',
    'tracker.pearlLink': 'क्लिनिकल पर्ल →',
    'tracker.completeA11y': 'उपचार अवधि पूरा भयो। क्लिनिकल पर्ल हेर्नुहोस्।',
    'tracker.progressA11y': 'दिन {day} / {total}। उपचार अवधि चलिरहेको छ।',
    'tracker.toastCured': '{name} को उपचार पूरा भयो — बिरामी निको भए। क्लिनिकल पर्लका लागि कार्डमा क्लिक गर्नुहोस्।',
    'tracker.toastComp': '{name} को उपचार अवधि जटिलतासहित पूरा भयो। कारण हेर्न कार्डमा क्लिक गर्नुहोस्।',
    'tracker.toastFat': '{name} को उपचार घातक रूपमा सम्पन्न भयो। क्लिनिकल पर्ल हेर्न कार्डमा क्लिक गर्नुहोस्।',

    /* Toasts */
    'toast.padUnlocked': 'प्रेस्क्रिप्शन प्याड खुल्यो — चार्ट हेरेर औषधि लेख्नुहोस्।',
    'toast.muted': 'आवाज बन्द। उपशीर्षक देखिनेछ।',
    'toast.audioOn': 'आवाज खुल्यो।',
    'toast.langNe': 'भाषा नेपालीमा परिवर्तन भयो।',
    'toast.langEn': 'भाषा अंग्रेजीमा परिवर्तन भयो।',

    /* Result panel */
    'result.discharged': 'डिस्चार्ज · {specialty} · {med}',
    'result.title.optimal': 'उत्कृष्ट प्रेस्क्रिप्शन — बिरामी सुधार हुँदै',
    'result.title.acceptable': 'स्वीकार्य विकल्प — बिरामी सुधार हुँदै',
    'result.acceptableOutcome': '{med} दिएपछि बिरामी सुधार हुन्छ। यो अवस्थाको पहिलो-पङ्क्तिको उपचारको तुलनामा चिकित्सकीय रूपमा स्वीकार्य विकल्प हो।',
    'result.medication': 'औषधि',
    'result.frequency': 'आवृत्ति',
    'result.meal': 'खाना समय',
    'result.duration': 'अवधि',
    'result.frequencyRecorded': 'अभिलेख गरिएको आवृत्ति:',
    'result.guidelineFrequency': 'दिशानिर्देश अनुसार आवृत्ति:',
    'result.correct': 'सही:',
    'result.warnings': 'सावधानी:',
    'result.warningsAll': 'सबै आवश्यक परामर्श समेटियो',
    'result.missedWarning': 'छुटेको सावधानी:',
    'result.missedWarnings': 'छुटेका सावधानीहरू:',
    'result.extraWarnings': 'थप छानिएको परामर्श:',
    'result.noRepPenalty': 'प्रतिष्ठामा कुनै कटौती छैन',
    'result.coachingPenalty': 'शिक्षण टिप्पणी: सावधानी छुटे/थपिएको कारण प्रतिष्ठा {n}% घट्यो — यसले निको हुने वा बिग्रने परिणाम परिवर्तन गर्दैन।',
    'result.optimalOutcome': '{med} ले राम्रो प्रतिक्रिया दियो: लक्षणहरू कम भए र पछिको जाँचले सुधार पुष्टि गर्‍यो।',
    'result.wrongOutcome': 'बिरामी अपेक्षित रूपमा सुधार भएन र जटिलता देखा पर्‍यो।',
    'result.dangerousOutcome': 'बिरामीको अवस्था छिट्टै बिग्रियो र उनको मृत्यु भयो।',
    'result.scheduleWorseningOutcome': 'सही औषधि छानिए पनि मात्रा तालिकामा धेरै त्रुटि थिए: {detail}। बिरामी अपेक्षित रूपमा सुधार भएन र जटिलता देखा पर्‍यो।',
    'result.note.minorSchedule': 'सानो तालिका टिप्पणी: {detail}। यसले निको हुन रोकेन।',
    'result.note.warning': 'शिक्षण टिप्पणी: {detail}। यसले बिरामीको निको हुने प्रक्रियामा असर गरेन।',
    'result.note.missed': 'छुटेको परामर्श: {list}',
    'result.note.extra': 'थप परामर्श: {list}',
    'result.curedPlus': 'निको +1',
    'result.compPlus': 'जटिलता +1',
    'result.fatPlus': 'मृत्यु +1',
    'result.reputation': 'प्रतिष्ठा',
    'result.funds': 'कोष',
    'result.preparingReview': 'शिफ्ट समीक्षा तयार हुँदैछ…',
    'result.nextPatient': 'अर्को बिरामी',
    'result.clinicalPearl': 'क्लिनिकल पर्ल',
    'tier.optimal': 'पहिलो-पङ्क्तिको छनोट',
    'tier.acceptable': 'स्वीकार्य विकल्प',
    'tier.wrong': 'यो अवस्थाका लागि अप्रभावी',
    'tier.dangerous': 'खतरनाक / निषेधित',
    'status.improving.badge': 'सुधार हुँदै',
    'status.improving.full': 'सुधार हुँदै',
    'status.improving.resultTitle': 'बिरामी सुधार हुँदै',
    'status.worsening.badge': 'बिग्रँदै',
    'status.worsening.full': 'प्रतिकूल प्रतिक्रिया / बिग्रँदै',
    'status.worsening.resultTitle': 'प्रतिकूल प्रतिक्रिया / बिग्रँदै',
    'status.critical.badge': 'गम्भीर',
    'status.critical.full': 'गम्भीर / घातक',
    'status.critical.resultTitle': 'गम्भीर / घातक परिणाम',

    /* Result banner status tags (distinct from the main heading) */
    'result.tag.suboptimalPlan': 'अपूर्ण उपचार योजना',
    'result.tag.wrongDrug': 'गलत औषधि',
    'result.tag.fatal': 'घातक भूल',

    /* Frequencies, meal timing, durations, warnings */
    'freq.Once daily': 'दिनको एक पटक',
    'freq.Twice daily': 'दिनको दुई पटक',
    'freq.Three times daily': 'दिनको तीन पटक',
    'freq.Every 6 hours as needed': 'आवश्यक परे ६–६ घण्टामा',
    'freq.Single stat dose': 'तत्काल एक मात्रा',
    'meal.Before food / Empty stomach': 'खाना अघि / खाली पेट',
    'meal.With or after food': 'खानासँग वा खाना पछि',
    'meal.Regardless of meals': 'खानासँग सम्बन्ध नभई',
    'dur.Single dose': 'एक मात्रा',
    'dur.3 days': '३ दिन',
    'dur.5 days': '५ दिन',
    'dur.7 days': '७ दिन',
    'dur.14 days': '१४ दिन',
    'dur.Ongoing / Refer to ER': 'निरन्तर / आकस्मिक कक्षमा पठाउनुहोस्',
    'warn.Strictly avoid alcohol': 'कडाइका साथ मदिरा सेवन नगर्नुहोस्',
    'warn.Avoid NSAIDs/Aspirin': 'NSAIDs/एस्पिरिन नलिनुहोस्',
    'warn.Complete full course even if feeling better': 'आराम महसुस भए पनि पूरा उपचार अवधि पूरा गर्नुहोस्',
    'warn.Avoid driving/operating machinery': 'सवारी चलाउनु वा मेसिनरी सञ्चालन नगर्नुहोस्',
    'warn.Increase fluid intake': 'तरल पदार्थको सेवन बढाउनुहोस्',
    'warn.Avoid dairy/antacids within 2 hours': '२ घण्टाभित्र दूध/एन्टासिड नलिनुहोस्',
    'warn.Avoid known triggers (smoke, dust, cold air)': 'ज्ञात ट्रिगर (धुवाँ, धुलो, चिसो हावा) बाट बच्नुहोस्',
    'warn.Avoid known triggers (stress, poor sleep, skipped meals)': 'ज्ञात ट्रिगर (तनाव, निद्रा कम, खाना छुटाउने) बाट बच्नुहोस्',
    'warn.Rinse mouth after inhaler': 'इनहेलर प्रयोगपछि मुख कुल्ला गर्नुहोस्',
    'warn.Seek emergency care if symptoms worsen': 'लक्षण बिग्रिए तुरुन्तै आकस्मिक उपचार लिनुहोस्',
    'warn.Monitor blood sugar closely': 'रक्तमा चिनीको नियमित निगरानी गर्नुहोस्',
    'warn.Avoid lying down within 3 hours of eating': 'खाना खाएको ३ घण्टाभित्र नसुत्नुहोस्',
    'warn.Do not wear contact lenses until cleared': 'डाक्टरले अनुमति नदिएसम्म कन्ट्याक्ट लेन्स नलगाउनुहोस्',
    'warn.Avoid strenuous activity until reviewed': 'पुनरावलोकन नभएसम्म कडा शारीरिक परिश्रम नगर्नुहोस्',
    'warn.Do not stop therapy without medical advice': 'चिकित्सकको सल्लाह बिना उपचार नरोक्नुहोस्',
    'warn.Avoid spicy/sour/fried foods (Pathya)': 'पिरो/अमिलो/चिल्लो खाना नखानुहोस् (पथ्य)',
    'warn.Avoid cold/fried foods (Pathya)': 'चिसो/चिल्लो खाना नखानुहोस् (पथ्य)',
    'warn.Take on an empty stomach with warm water': 'खाली पेटमा मनतातो पानीसँग लिनुहोस्',
    'warn.Avoid day-time sleeping and suppression of natural urges': 'दिउँसो सुत्ने र प्राकृतिक इच्छा दबाउने बानी नगर्नुहोस्',

    /* Clinical pearl modal */
    'pearl.close': 'क्लिनिकल पर्ल बन्द गर्नुहोस्',
    'pearl.kicker': 'क्लिनिकल पर्ल · {specialty}',
    'pearl.meta': '{age} वर्ष · {sex} · {difficulty} केस',
    'pearl.courseComplete': 'उपचार पूरा',
    'pearl.whatHappened': 'के भयो',
    'pearl.yourMed': 'तपाईंको औषधि',
    'pearl.freq': 'औषधि सेवन आवृत्ति',
    'pearl.meal': 'खाना समय',
    'pearl.duration': 'उपचार अवधि',
    'pearl.counselling': 'दिइएको परामर्श',
    'pearl.repChange': 'प्रतिष्ठा परिवर्तन',
    'pearl.firstLine': 'पहिलो-पङ्क्तिको उपचार',
    'pearl.essentialWarnings': 'आवश्यक सावधानीहरू:',
    'pearl.noneSelected': 'कुनै छानिएको छैन',

    /* Review screen */
    'review.gameOverEyebrow': 'खेल समाप्त',
    'review.eyebrow': 'शिफ्ट समीक्षा',
    'review.title.suspended': 'चिकित्सा इजाजतपत्र निलम्बित',
    'review.title.shiftEnded': 'क्लिनिक शिफ्ट समाप्त',
    'review.reason.quit': 'तपाईंले शिफ्ट छिटो अन्त्य गर्नुभयो। तपाईंका बिरामीलाई कस्तो भयो र हरेक केसले के सिकाउँछ, तल हेर्नुहोस्।',
    'review.stat.rep': 'अन्तिम प्रतिष्ठा',
    'review.stat.funds': 'क्लिनिक कोष',
    'review.stat.cured': 'निको भएका',
    'review.stat.comp': 'जटिलता',
    'review.stat.fat': 'मृत्यु',
    'review.stat.consults': 'परामर्श',
    'review.playAgain': 'फेरि खेल्नुहोस्',
    'review.hint': 'हरेक केस अनियमित क्रममा आउँछ — नयाँ शिफ्टमा बिरामीको क्रम फरक हुन्छ।',
    'review.postmortemTitle': 'केसअनुसार विस्तृत समीक्षा',
    'review.subOne': '{prescribed} प्रेस्क्रिप्शन · {seen} बिरामी हेरिए · शिफ्टको क्रममा',
    'review.subMany': '{prescribed} प्रेस्क्रिप्शन · {seen} बिरामी हेरिए · शिफ्टको क्रममा',
    'review.empty': 'शिफ्ट सकिँदासम्म कुनै प्रेस्क्रिप्शन लेखिएन। प्रतीक्षालयमा उत्तर नपाएका धेरै प्रश्न बाँकी छन्।',
    'review.correct': 'सही',
    'review.incorrect': 'गलत',
    'review.rx.kicker': 'तपाईंको प्रेस्क्रिप्शन',
    'review.rx.optimal': 'निको भयो — उत्कृष्ट प्रेस्क्रिप्शन',
    'review.rx.validAlt': 'निको भयो — मान्य विकल्प',
    'review.rx.fatal': 'घातक — खतरनाक छनोट',
    'review.rx.wrong': 'गलत उपचार — जटिलता',
    'review.rx.partial': 'अपूर्ण उपचार योजना — जटिलता',
    'review.verdict.correct': 'सही',
    'review.verdict.validAlt': '✓ मान्य विकल्प',
    'review.verdict.fatal': 'घातक',
    'review.verdict.wrong': 'गलत',
    'review.verdict.partial': 'आंशिक',
    'review.first.kicker': 'स्वर्ण मानक सन्दर्भ',
    'review.first.title': 'पहिलो-पङ्क्तिको योजना',
    'review.first.reference': 'सन्दर्भ',
    'review.medNote.optimal': 'पहिलो-पङ्क्तिको छनोट',
    'review.medNote.acceptable': 'स्वीकार्य विकल्प',
    'review.medNote.wrong': 'यो केसका लागि अप्रभावी · पहिलो छनोट: {med}',
    'review.medNote.dangerous': 'खतरनाक / निषेधित · पहिलो छनोट: {med}',
    'review.guideline': 'दिशानिर्देश: {value}',
    'review.warningsSelected': 'तपाईंले छानेका सावधानी',
    'review.essentialWarnings': 'आवश्यक सावधानीहरू',
    'review.essentialCovered': '{covered}/{total} आवश्यक समेटियो',
    'review.covered': '{total}/{total} समेटियो',
    'review.chip.coveredTitle': 'आवश्यक परामर्श समेटियो',
    'review.chip.notRequiredTitle': 'यो केसको आवश्यक परामर्श होइन',
    'review.chip.extraTitle': 'थप परामर्श — यो केसका लागि आवश्यक होइन; केवल शिक्षण टिप्पणी',
    'review.chip.missedTitle': 'आवश्यक परामर्श छानिएन',
    'review.chip.notRequired': 'आवश्यक छैन',
    'review.chip.extra': 'थप',
    'review.chip.missed': 'छुट्यो',
    'review.noWarningsSelected': 'कुनै सावधानी छानिएन',
    'review.minorMismatch': 'सानो तालिका भिन्नता',
    'review.coachingPenalty': 'केवल शिक्षण टिप्पणी — सावधानीको भिन्नताले जटिलता ल्याउँदैन, तर परामर्श छुटेकाले प्रतिष्ठा {n}% घट्यो।',
    'review.coachingNoPenalty': 'केवल शिक्षण टिप्पणी — यो सौम्य सल्लाहका लागि प्रतिष्ठामा कुनै कटौती भएन।',
    'review.pearl': 'क्लिनिकल पर्ल',
    'review.meta': '{specialty} · {difficulty} · {med} मा डिस्चार्ज',
    'review.ageSex': '{age} वर्ष, {sex}',
    'review.planComponentsAria': 'तपाईंले छानेका चार घटक',
    'review.firstComponentsAria': 'पहिलो-पङ्क्तिका घटक',

    /* Game-over explanations */
    'gameover.rep': 'बारम्बार असुरक्षित वा अप्रभावकारी प्रेस्क्रिप्शनका कारण तपाईंको प्रतिष्ठा ०% मा झर्‍यो। मेडिकल काउन्सिलले तपाईंको इजाजतपत्र निलम्बन गरेको छ।',
    'gameover.fat': 'तपाईंको उपचारका क्रममा तीन बिरामीको मृत्यु भयो। मेडिकल काउन्सिलले समीक्षा नसकिएसम्म तपाईंको इजाजतपत्र निलम्बन गरेको छ।',
    'gameover.resolved': '{resolved} परामर्शपछि मृत्यु ({fatalities}) निको भएका बिरामी ({cured}) भन्दा बढी भए। मेडिकल काउन्सिलले तपाईंको इजाजतपत्र निलम्बन गरेको छ।'
  }
};

/* ------------------------------------------------------------------ */
/*  Translation helpers                                                */
/* ------------------------------------------------------------------ */

export function translate(lang, key, vars = {}) {
  const table = STRINGS[lang] || STRINGS.en;
  let text = table[key];
  if (text === undefined) text = STRINGS.en[key];
  if (text === undefined) text = key;
  if (!vars || typeof text !== 'string') return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => (Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match));
}

export function normalizeLanguage(lang) {
  return LANGUAGES.includes(lang) ? lang : DEFAULT_LANGUAGE;
}

export function localizeSpecialty(value, lang) {
  if (!value) return '';
  return translate(lang, `specialty.${value}`);
}

export function localizeDifficulty(value, lang) {
  if (!value) return '';
  return translate(lang, `difficulty.${value}`);
}

export function localizeSex(value, lang) {
  if (!value) return '';
  return translate(lang, `sex.${value}`);
}

export function localizeRank(title, lang) {
  if (!title) return '';
  return translate(lang, `rank.${title}`);
}

export function localizeFrequency(value, lang) {
  if (!value) return '';
  return translate(lang, `freq.${value}`);
}

export function localizeMealTiming(value, lang) {
  if (!value) return '';
  return translate(lang, `meal.${value}`);
}

export function localizeDuration(value, lang) {
  if (!value) return '';
  return translate(lang, `dur.${value}`);
}

export function localizeWarning(value, lang) {
  if (!value) return '';
  const key = `warn.${value}`;
  const table = STRINGS[lang] || STRINGS.en;
  return table[key] !== undefined ? table[key] : value;
}

export function localizeStatus(status, field, lang) {
  return translate(lang, `status.${status}.${field}`);
}

function pickCaseField(caseData, lang, primary, alt, legacy) {
  if (!caseData) return '';
  if (lang === 'ne') {
    return caseData[primary] || caseData[alt] || caseData[legacy] || '';
  }
  return caseData[alt] || caseData[legacy] || caseData[primary] || '';
}

/** Patient dialogue in the active language. Falls back to English if `dialogue_ne` is absent. */
export function getCaseDialogue(caseData, lang) {
  return pickCaseField(caseData, lang, 'dialogue_ne', 'dialogue_en', 'dialogue');
}

/** Clinical pearl in the active language. Falls back to English if `pearl_ne` is absent. */
export function getCasePearl(caseData, lang) {
  return pickCaseField(caseData, lang, 'pearl_ne', 'pearl_en', 'clinicalPearl');
}
