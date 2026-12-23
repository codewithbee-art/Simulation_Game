# Project Blueprint: Clinical Consultation Simulator ("Dr. Bishnu's Clinic")

## 1. Project Overview & Purpose
An interactive, browser-based 2D medical consultation simulation game designed to be launched in a new window from a physician's website. It entertains general visitors while providing genuine, guideline-accurate clinical learning for medical students.

- **Tech Stack:** Vanilla HTML5, CSS3 (modern responsive layout), and modular ES6+ JavaScript (no heavy build tools required so it runs instantly in any browser or iframe/new tab).
- **Audio:** Browser-native `window.speechSynthesis` (Web Speech API) for patient voiceovers matched to patient age/gender, paired with synchronized text subtitles.
- **Medical Disclaimer:** Display a clear, non-intrusive educational disclaimer on the start screen.

---

## 2. Screen Flow & UI Architecture

### Screen A: Title & Doctor Selection Screen
- **Header:** Game title + brief disclaimer (*"Educational simulation only — not a substitute for professional medical advice."*).
- **Doctor Roster (Loaded from `src/data/doctors.js`):**
  1. **Dr. Bishnu Acharya** (Default selection; name locked; includes `customImage` slot with crisp SVG fallback so an image file like `assets/dr-bishnu.png` can be dropped in easily).
  2. **Young Female Doctor** (Editable name input).
  3. **Senior Female Doctor** (Editable name input).
  4. **Young Male Doctor** (Editable name input).
  5. **Senior Male Doctor** (Editable name input).
- **Start Button:** Launches the main clinic view with the chosen doctor's name and avatar.

### Screen B: Main Clinic Consultation Room (3-Zone Layout)
1. **Top HUD Bar:**
   - Doctor Name, Avatar & Rank Title (*Resident → Attending → Senior Consultant → Chief of Medicine*).
   - **Reputation Meter (0–100%, starts at 50%)**
   - **Clinic Funds (\$)**
   - **Stats Counter:** Cured vs. Complications vs. Fatalities + Mute/Audio Toggle.
2. **Center Stage: Interactive 2D Vector/SVG Clinic:**
   - **Doctor Seated Facing Camera:** Renders the chosen doctor behind a clinic desk with a computer monitor, notepad, stethoscope, and mug.
   - **Idle Animations (When no patient is active or while waiting):** Smooth SVG/CSS animation loop alternating between writing in a notepad and typing on the keyboard.
   - **Patient Chair:** Empty during the brief 3–5 second pause between patients; animated patient walks/fades in, sits, and displays facial expressions matching their condition (distressed, feverish, relieved).
   - **Dialogue & Vitals Overlay:**
     - Speech bubble / subtitle box displaying patient's complaint + Replay Voice button.
     - **"Inspect Chart & Vitals" Drawer/Tab:** Shows Age, Sex, Weight, Temperature, Blood Pressure, Heart Rate, Allergies, and Past Medical History (PMH).
3. **Right Sidebar: Live Patient Outcome Tracker:**
   - Displays all discharged patients currently undergoing their treatment course.
   - Each card shows: Patient Portrait, Name, Prescribed Drug, Live Progress Bar (`Day 1` to `Day X` ticking every few seconds of real time), and Status Badge:
     - **Improving (Green):** Correct treatment + proper care instructions.
     - **Adverse Reaction / Worsening (Yellow):** Suboptimal drug or missed contraindication (e.g., alcohol interaction, wrong meal timing).
     - **Critical / Fatal (Red):** Dangerous drug choice, severe allergy ignored, or untreated life-threatening emergency.
   - **Clinical Pearl Modal:** Clicking any completed patient card opens an educational breakdown explaining the pathophysiology, pharmacology, and why the outcome occurred.

### Screen C: Game Over / Review Screen
- **Triggers:** Reputation drops to `0%`, OR `3` patient fatalities occur, OR fatalities exceed cured patients after at least 5 consultations.
- **Outcome:** "Medical License Suspended" screen with full case-by-case post-mortem review and a "Play Again" button.

---

## 3. Consultation & Prescription Mechanics
When a patient finishes explaining their symptoms, the **Digital Prescription Pad** unlocks with 4 structured inputs:
1. **Primary Medication / Intervention (4–5 choices):**
   - Includes 1–2 clinically appropriate options, 1–2 ineffective/wrong options, and 1 dangerous/contraindicated option.
2. **Dosing Frequency:** (`Once daily`, `Twice daily`, `Three times daily`, `Every 6 hours as needed`, `Single stat dose`).
3. **Meal / Administration Timing:** (`Before food / Empty stomach`, `With or after food`, `Regardless of meals`).
4. **Course Duration:** (`Single dose`, `3 days`, `5 days`, `7 days`, `14 days`, `Ongoing / Refer to ER`).
5. **Crucial Contraindication / Lifestyle Warning (Multi-select checkboxes):**
   - e.g., `Strictly avoid alcohol`, `Avoid NSAIDs/Aspirin`, `Complete full course even if feeling better`, `Avoid driving/operating machinery`, `Increase fluid intake`, `Avoid dairy/antacids within 2 hours`.

---

## 4. Scalable Medical Dataset Schema (`src/data/cases.json`)
Design the game engine to be 100% data-driven from `cases.json` so new cases can be added without modifying JS logic. Include **15 medically accurate starter cases** across General Practice, Infectious Disease, Gastroenterology, Cardiology, and Pediatrics (e.g., *Acute Bacterial Tonsillitis with Penicillin Allergy*, *Anaerobic Infection requiring Metronidazole + Alcohol Avoidance*, *Peptic Ulcer Disease aggravated by NSAIDs*, *Uncomplicated UTI*, *Acute Asthma Exacerbation*, *Hypertensive Urgency*, *Iron Deficiency Anemia*, *Bacterial Conjunctivitis*, *GERD*, *Community-Acquired Pneumonia*).

Each entry in `cases.json` must follow this exact JSON schema:
```json
{
  "id": "case_001",
  "specialty": "Infectious Disease",
  "difficulty": "Medium",
  "patient": {
    "name": "Ramesh Thapa",
    "age": 34,
    "sex": "Male",
    "voicePitch": 0.9,
    "voiceRate": 1.0,
    "avatarSeed": "adult_male_1"
  },
  "vitals": {
    "temp": "37.8°C",
    "bp": "122/78 mmHg",
    "hr": "88 bpm",
    "allergies": ["None"],
    "history": ["Social drinker (attending a wedding tonight)", "No chronic illness"]
  },
  "dialogue": "Doctor, I have had severe watery diarrhea and stomach cramps for 3 days after eating street food. I also have a family wedding tonight so I want to feel better fast.",
  "options": {
    "medications": [
      { "id": "med_a", "label": "Metronidazole 400mg", "tier": "optimal" },
      { "id": "med_b", "label": "Tinidazole 2g", "tier": "acceptable" },
      { "id": "med_c", "label": "Amoxicillin 500mg", "tier": "wrong" },
      { "id": "med_d", "label": "Loperamide 4mg stat (high dose) alone", "tier": "dangerous" },
      { "id": "med_e", "label": "Ibuprofen 400mg", "tier": "wrong" }
    ],
    "correctFrequency": "Three times daily",
    "correctMealTiming": "With or after food",
    "correctDuration": "5 days",
    "requiredWarnings": ["Strictly avoid alcohol", "Increase fluid intake"]
  },
  "outcomes": {
    "optimal": "Patient completes the 5-day Metronidazole course with ORS hydration and avoids alcohol at the wedding. Symptoms fully resolve.",
    "interactionWarning": "Patient takes Metronidazole as prescribed but drinks alcohol at the wedding, triggering a severe Disulfiram-like reaction (flushing, violent vomiting, palpitations)!",
    "wrong": "Antibiotic choice is ineffective against protozoal amoebiasis/giardiasis; patient returns dehydrated and worsening.",
    "dangerous": "Anti-motility monotherapy traps infectious organisms in the gut, causing toxic megacolon and severe sepsis."
  },
  "clinicalPearl": "Metronidazole inhibits aldehyde dehydrogenase. Consuming alcohol during therapy and for 48 hours afterward causes a severe disulfiram-like reaction. Always counsel patients explicitly on alcohol abstinence."
}
```

---

## 5. Folder Structure
```text
/
├── index.html
├── PLAN.md
├── assets/
│   └── README.txt (Instructions: Drop dr-bishnu.png here to override default SVG)
├── css/
│   └── styles.css
└── js/
    ├── app.js           (Main state machine, scoring, timer loop)
    ├── audio.js         (Web Speech API voice synthesis + subtle UI chimes)
    ├── renderer.js      (Layered SVG generator for doctor animations & patients)
    └── data/
        ├── doctors.js   (Doctor roster & custom image configuration)
        └── cases.json   (Medically accurate dataset following the schema above)
```

## 6. Scoring Math, Rank Progression & Game Over Rules

### Starting Values
- **Reputation:** `50%` (Clamped between `0%` and `100%`)
- **Clinic Funds:** `$500`
- **Recovery Simulation Speed:** Each treatment day equals `4 seconds` of real time (e.g., a 5-day course completes in `20 seconds` while the player consults the next patient).

### Consultation Outcome Evaluation Matrix
When a patient's recovery timer finishes, evaluate the prescription against `cases.json` in this exact order:

1. **Fatal Outcome (Dangerous Drug Selected):**
   - Triggered if `selectedMedication.tier === "dangerous"`.
   - **Reputation:** `-25%`
   - **Funds:** `-$300` (Malpractice fine)
   - **Counter:** `fatalities + 1`

2. **Wrong Treatment / Deterioration:**
   - Triggered if `selectedMedication.tier === "wrong"`.
   - **Reputation:** `-12%`
   - **Funds:** `-$100` (Refund & follow-up cost)
   - **Counter:** `complications + 1`

3. **Adverse Reaction / Partial Recovery (Right Drug, Missed Care Plan):**
   - Triggered if `selectedMedication.tier` is `"optimal"` or `"acceptable"`, **AND** the player missed any `requiredWarnings` OR chose the wrong `correctMealTiming` / `correctDuration`.
   - **Reputation:** `-5%`
   - **Funds:** `+$40` (Consultation fee only, reduced due to side effects)
   - **Counter:** `complications + 1`

4. **Acceptable Cure (Acceptable Drug + Complete Care Plan):**
   - Triggered if `selectedMedication.tier === "acceptable"` AND all `requiredWarnings`, `correctMealTiming`, and `correctDuration` match.
   - **Reputation:** `+6%`
   - **Funds:** `+$120`
   - **Counter:** `cured + 1`

5. **Optimal Cure (Optimal Drug + Complete Care Plan):**
   - Triggered if `selectedMedication.tier === "optimal"` AND all `requiredWarnings`, `correctMealTiming`, and `correctDuration` match.
   - **Reputation:** `+10%`
   - **Funds:** `+$200` (Full fee + patient appreciation bonus)
   - **Counter:** `cured + 1`

### Doctor Rank Titles (Based on Current Reputation)
- `0% – 34%`: **Doctor on Probation**
- `35% – 59%`: **Junior Resident**
- `60% – 79%`: **Attending Physician**
- `80% – 94%`: **Senior Consultant**
- `95% – 100%`: **Chief of Medicine**

### Game Over Conditions ("Medical License Revoked")
Check immediately after any patient outcome resolves:
1. `reputation <= 0`
2. `fatalities >= 3`
3. `(cured + complications + fatalities >= 5) && (fatalities > cured)`

## 7. Bilingual Support (English / Nepali), Doctor Specialties & Ayurveda

### A. Language Toggle (`en` / `ne`)
- Add a prominent **`English | नेपाली`** language switcher on the Start Screen and Top HUD Bar.
- Store all UI labels in a `src/data/i18n.js` dictionary (`en` and `ne` keys).
- In `cases.json`, support bilingual fields (`dialogue_en` / `dialogue_ne`, `pearl_en` / `pearl_ne`, and localized option labels) so switching languages updates the screen immediately.
- Configure `audio.js` to select a `ne-NP` voice via `window.speechSynthesis` when Nepali is active (with graceful fallback to `hi-IN` or default voice if the user's OS lacks a Nepali TTS pack).

### B. Doctor Default Specialties & Flexible Filter (`src/data/doctors.js`)
- Each doctor entry defines a `defaultSpecialty`:
  1. **Dr. Bishnu Acharya** → `"ALL"` (Includes Allopathy + Ayurveda)
  2. **Young Female Doctor** → `"Pediatrics"`
  3. **Senior Female Doctor** → `"Cardiology"`
  4. **Young Male Doctor** → `"Infectious Disease"`
  5. **Senior Male Doctor** → `"Gastroenterology"`
- Selecting a doctor updates the **Specialty Filter Dropdown** automatically, while allowing the user to manually override it to `"ALL"`, `"Ayurveda"`, or any clinical category before starting.

### C. Ayurveda Category (`"specialty": "Ayurveda"`)
- Include dedicated **Ayurvedic medicine cases** in `cases.json` featuring classical Ayurvedic formulations, *Anupana* (administration timing/vehicle), and *Pathya-Apathya* (dietary contraindications) alongside accurate modern clinical safety checks.

