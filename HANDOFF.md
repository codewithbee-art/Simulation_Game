# Project Handoff: Clinical Consultation Simulator ("Dr. Bishnu's Clinic")

## 1. Project Overview & Current Status
A browser-based 2D bilingual (**English & Nepali**) medical consultation simulation game built with Vanilla HTML5, CSS3, ES6+ JavaScript, and SVG animations. Designed to launch in a dedicated popup window from Dr. Bishnu Acharya's website.

### Completed & Verified Features
- **Doctor Roster & Specialties (`js/data/doctors.js`):**
  - **Dr. Bishnu Acharya** (Default, locked name, covers `ALL` specialties including `Ayurveda`; drop a custom photo at `assets/dr-bishnu.png` to replace the default SVG avatar).
  - 4 customizable doctors (`Young Female`, `Senior Female`, `Young Male`, `Senior Male`), each pre-assigned a default specialty with a manual **Specialty Override dropdown** on the start screen.
- **Medical Dataset (`js/data/cases.json`):**
  - 18 medically verified cases (`case_001`–`case_015` across Allopathy specialties + `case_016`–`case_018` in `Ayurveda` with Nepali `dialogue_ne` and `pearl_ne`).
- **Scoring & Game Over Review (`js/app.js` & `css/styles.css`):**
  - **Scoring Matrix:** `+10% / +$200` Optimal, `+6% / +$120` Valid Alternative, `-5% / +$40` Partial/Missed Care Plan, `-12% / -$100` Wrong, `-25% / -$300` Fatal.
  - **Game Over Post-Mortem Cards:** Color-coded with green `✓`, `✓ Valid Alternative`, amber `⚠`, and red `✗` component badges.
  - **Right Sidebar Tracker:** Fixed-height scrollable cards (`flex-shrink: 0`) tracking real-time patient recovery (`4 seconds = 1 treatment day`).
- **Bilingual Audio & Bulk Scaling Pipeline (`js/audio.js` & `scripts/sync_cases.py`):**
  - `js/audio.js` plays pre-generated MP3s from `assets/audio/{lang}/{caseId}.mp3` with automatic fallback to `window.speechSynthesis`.
  - `scripts/sync_cases.py` is written and ready to auto-translate missing English cases into Nepali (via DeepSeek API) and generate age/gender-matched neural MP3s via `edge-tts`.

---

## 2. Exact Next Steps on Home Laptop

### Step 1: Install Python
Download Python from [python.org/downloads](https://python.org) and **check "Add python.exe to PATH"** on the first installer screen.

### Step 2: Install Libraries & Run Bulk Translation + Audio Generator
Open a terminal inside the `DOC_TEST` folder and run:

**Windows (Command Prompt / `cmd`):**
```cmd
pip install edge-tts openai
set DEEPSEEK_API_KEY=your_api_key_here
python scripts/sync_cases.py
```

**Windows (PowerShell):**
```powershell
pip install edge-tts openai
\$env:DEEPSEEK_API_KEY="your_api_key_here"
python scripts/sync_cases.py
```

**Mac / Linux:**
```bash
pip3 install edge-tts openai
export DEEPSEEK_API_KEY="your_api_key_here"
python3 scripts/sync_cases.py
```
*(Note: If you run `python scripts/sync_cases.py` without setting `DEEPSEEK_API_KEY`, it will skip translation and still generate all available English and Nepali MP3 audio files.)*

### Step 3: Test Locally via Local Server
*(Do not double-click `index.html` directly, as browsers block `fetch('js/data/cases.json')` on `file://` URLs.)*
```bash
python -m http.server 8000
```
Open **`http://localhost:8000`** in Chrome or Edge to test both English and Nepali voices.

---

## 3. Website Deployment & Embed Snippet
1. Drop Dr. Bishnu Acharya's portrait image at **`assets/dr-bishnu.png`**.
2. Upload the entire `DOC_TEST` folder (renamed to `clinic-game`) to your website host.
3. Paste this HTML button snippet anywhere on your doctor website to open the game in a clean popup window:

```html
<a href="/clinic-game/index.html" target="_blank" rel="noopener noreferrer" onclick="window.open(this.href, 'DrBishnuClinicGame', 'width=1280,height=820,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes'); return false;" style="display:inline-block;padding:12px 24px;background:#0f766e;color:#ffffff;font-family:sans-serif;font-weight:600;text-decoration:none;border-radius:8px;">🩺 Play Clinic Consultation Simulator</a>
```

---

## 4. Prompt to Resume Work in OpenCode (or a New AI Chat)
> "Read `HANDOFF.md`, `PLAN.md`, and `js/data/cases.json` to understand our current progress. Keep all existing game logic, bilingual UI, SVG animations, scoring math, and Game Over review styling intact. Help me with the next task: [DESCRIBE YOUR NEXT FEATURE OR FIX HERE]."
