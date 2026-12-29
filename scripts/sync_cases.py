#!/usr/bin/env python3
"""Bulk Nepali translation + neural voice generation for Dr. Bishnu's Clinic.

What this script does
---------------------
1. Reads the modular 9-specialty dataset under ``data/specialties/*.json``.
2. Validates every case across all phases: duplicate ids, duplicate
   ``conditionSlug`` values, missing Nepali text, canonical dosing strings, and
   structural problems.
3. Compiles only cases with ``phase <= --max-phase`` (default 1) into
   ``js/data/cases.json`` so Phase 2 cases stay out of a Phase 1 release.
4. Fills missing ``dialogue_ne`` / ``pearl_ne`` fields by calling an
   OpenAI-compatible chat-completions endpoint (DeepSeek by default).
   Nepali vitals arrays (``vitals.history_ne`` / ``vitals.allergies_ne``) are
   preserved from the specialty modules into ``js/data/cases.json`` when
   present, including on ``--no-translate`` runs.
5. Generates patient-voice MP3s for compiled cases only:
   - ``assets/audio/en/{id}.mp3``
   - ``assets/audio/ne/{id}.mp3``
6. Saves the source specialty JSON and compiled ``cases.json`` atomically after
   every translated case so a long run never loses completed translations.
7. Skips existing non-empty MP3s so interrupted bulk runs resume without
   regenerating finished audio.
8. Retries transient edge-tts failures with exponential backoff, paces requests,
   and bounds concurrent TTS connections.
9. Prints per-specialty phase counts plus an actionable summary
   (generated/skipped/recovered/failed) at the end.

Environment variables
---------------------
``DEEPSEEK_API_KEY``
    Required only when translations are missing. If it is not set, the script
    logs a warning and continues with audio generation for existing text.

``DEEPSEEK_BASE_URL``
    Optional. Defaults to ``https://api.deepseek.com/v1``. A full
    ``.../chat/completions`` URL is also accepted.

``DEEPSEEK_MODEL``
    Optional. Defaults to ``deepseek-chat``.

Install the audio dependency with::

    pip install edge-tts

Usage
-----
::

    python scripts/sync_cases.py
    python scripts/sync_cases.py --max-phase 2
    python scripts/sync_cases.py --limit 5
    python scripts/sync_cases.py --force-audio
"""

from __future__ import annotations

import argparse
import asyncio
import functools
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

# ``edge_tts`` is imported lazily (see load_edge_tts) so runs that only skip
# already-complete cases or do translation finish almost instantly.
edge_tts = None
_EDGE_TTS_LOADED = False


def load_edge_tts():
    """Import edge-tts on first use. Keeps resumable skip runs fast."""
    global edge_tts, _EDGE_TTS_LOADED
    if not _EDGE_TTS_LOADED:
        _EDGE_TTS_LOADED = True
        try:
            import edge_tts as _module
        except ImportError:  # Keep translation usable even if audio deps are absent.
            edge_tts = None
        else:
            edge_tts = _module
    return edge_tts


# ---------------------------------------------------------------------------
# Paths and constants
# ---------------------------------------------------------------------------

ROOT = Path(__file__).resolve().parents[1]
CASES_PATH = ROOT / "js" / "data" / "cases.json"
SPECIALTIES_DIR = ROOT / "data" / "specialties"
EN_AUDIO_DIR = ROOT / "assets" / "audio" / "en"
NE_AUDIO_DIR = ROOT / "assets" / "audio" / "ne"

# Canonical specialty modules, in release order. IDs use the matching prefix.
SPECIALTY_CONFIG = (
    {"file": "general_practice.json", "label": "General Practice", "prefix": "gp_"},
    {"file": "cardiology.json", "label": "Cardiology", "prefix": "card_"},
    {"file": "endocrinology.json", "label": "Endocrinology", "prefix": "endo_"},
    {"file": "ent_primary_care.json", "label": "ENT / Primary Care", "prefix": "ent_"},
    {"file": "gastroenterology.json", "label": "Gastroenterology", "prefix": "gi_"},
    {"file": "hematology.json", "label": "Hematology", "prefix": "heme_"},
    {"file": "infectious_disease.json", "label": "Infectious Disease", "prefix": "id_"},
    {"file": "pediatrics.json", "label": "Pediatrics", "prefix": "peds_"},
    {"file": "ayurveda.json", "label": "Ayurveda", "prefix": "ayur_"},
)

# Editorial target shown in the per-specialty progress line.
SPECIALTY_TARGET_CASES = 100

# Canonical values shared with js/data/i18n.js. Case data must use these exact
# strings so the prescription pad can translate them.
CANONICAL_FREQUENCIES = (
    "Once daily",
    "Twice daily",
    "Three times daily",
    "Every 6 hours as needed",
    "Single stat dose",
)
CANONICAL_MEAL_TIMINGS = (
    "Before food / Empty stomach",
    "With or after food",
    "Regardless of meals",
)
CANONICAL_DURATIONS = (
    "Single dose",
    "3 days",
    "5 days",
    "7 days",
    "14 days",
    "Ongoing / Refer to ER",
)

DEFAULT_BASE_URL = "https://api.deepseek.com/v1"
DEFAULT_MODEL = "deepseek-chat"

VOICE_FEMALE_EN = "en-US-JennyNeural"
VOICE_GIRL_EN = "en-US-AnaNeural"
VOICE_MALE_EN = "en-US-GuyNeural"
VOICE_SENIOR_MALE_EN = "en-US-ChristopherNeural"
VOICE_FEMALE_NE = "ne-NP-HemkalaNeural"
VOICE_MALE_NE = "ne-NP-SagarNeural"

TARGET_KEYS = {
    "dialogue": "dialogue_ne",
    "clinicalPearl": "pearl_ne",
}

# edge-tts resilience / pacing settings.
RETRY_ATTEMPTS = 4
RETRY_DELAYS = (1.5, 3.0, 6.0)
TTS_PACE_SECONDS = 0.35
TTS_MAX_CONCURRENCY = 3

_TTS_SEMAPHORE = None

SYSTEM_PROMPT = (
    "You are a professional English-to-Nepali medical translator for a clinical "
    "consultation training simulator. Translate the provided English clinical text "
    "into natural, fluent, medically accurate Nepali written in Devanagari script. "
    "Preserve every medical fact, symptom, number, dose, duration, warning, and "
    "instruction exactly; do not add, omit, or soften anything. Keep the patient's "
    "plain-language tone in dialogue and the concise teaching tone in clinical pearls. "
    "Return ONLY a valid JSON object with exactly the requested target keys. Do not "
    "wrap the JSON in markdown or add commentary."
)


# ---------------------------------------------------------------------------
# File helpers
# ---------------------------------------------------------------------------


def configure_stdout() -> None:
    """Avoid Windows console encoding crashes when logging Unicode text."""
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass


def has_text(value) -> bool:
    return isinstance(value, str) and bool(value.strip())


def load_json_array(path: Path) -> list:
    with path.open("r", encoding="utf-8-sig") as handle:
        data = json.load(handle)
    if not isinstance(data, list):
        raise ValueError(f"{path.name} must contain a JSON array")
    return data


def load_cases() -> list:
    return load_json_array(CASES_PATH)


def load_specialty_datasets() -> tuple:
    """Read all 9 specialty modules. Returns (datasets, errors, warnings)."""
    datasets = []
    errors = []
    warnings = []
    known_files = {config["file"] for config in SPECIALTY_CONFIG}

    for config in SPECIALTY_CONFIG:
        path = SPECIALTIES_DIR / config["file"]
        if not path.is_file():
            errors.append(f"missing specialty file: {_display_path(path)}")
            continue
        try:
            cases = load_json_array(path)
        except (OSError, ValueError, json.JSONDecodeError) as exc:
            errors.append(f"could not read {_display_path(path)}: {exc}")
            continue
        datasets.append({"config": config, "path": path, "cases": cases})

    if SPECIALTIES_DIR.is_dir():
        extras = sorted(
            path.name
            for path in SPECIALTIES_DIR.glob("*.json")
            if path.name not in known_files
        )
        if extras:
            warnings.append(
                "unmapped specialty file(s) ignored: " + ", ".join(extras)
            )

    return datasets, errors, warnings


def save_json_atomic(path: Path, data) -> None:
    """Atomically rewrite a JSON file so a crash cannot leave a partial file."""
    path.parent.mkdir(parents=True, exist_ok=True)
    temp_path = path.with_name(path.name + ".tmp")
    with temp_path.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(data, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    os.replace(temp_path, path)


def save_cases(cases: list) -> None:
    save_json_atomic(CASES_PATH, cases)


def save_specialty_dataset(dataset: dict) -> None:
    save_json_atomic(dataset["path"], dataset["cases"])


def _display_path(path: Path) -> Path:
    try:
        return path.relative_to(ROOT)
    except ValueError:
        return path


def case_phase(case: dict):
    """Return a positive integer phase, or None when the value is invalid."""
    raw = case.get("phase", 1)
    if isinstance(raw, bool):
        return None
    if isinstance(raw, int):
        return raw if raw >= 1 else None
    if isinstance(raw, str) and raw.strip().isdigit():
        value = int(raw.strip())
        return value if value >= 1 else None
    return None


def compile_case_for_release(case: dict) -> dict:
    """Return a source case for cases.json, keeping Nepalized vitals arrays."""
    vitals = case.get("vitals")
    if isinstance(vitals, dict):
        # Keep the same case object so live translation updates stay reflected
        # in the compiled release, while copying the optional Nepali arrays.
        for ne_key in ("history_ne", "allergies_ne"):
            if isinstance(vitals.get(ne_key), list):
                vitals[ne_key] = list(vitals[ne_key])
    return case


def select_compiled_cases(datasets: list, max_phase: int) -> list:
    """Flatten eligible cases in specialty release order."""
    compiled = []
    for dataset in datasets:
        for case in dataset["cases"]:
            if not isinstance(case, dict):
                continue
            phase = case_phase(case)
            if phase is not None and phase <= max_phase:
                compiled.append(compile_case_for_release(case))
    return compiled


def print_specialty_breakdown(datasets: list) -> None:
    print("\nSpecialty dataset breakdown:")
    for dataset in datasets:
        label = dataset["config"]["label"]
        cases = [case for case in dataset["cases"] if isinstance(case, dict)]
        phase_1 = sum(1 for case in cases if case_phase(case) == 1)
        phase_2 = sum(1 for case in cases if case_phase(case) == 2)
        total = len(cases)
        print(
            f"  {label}: {phase_1} Phase 1 | {phase_2} Phase 2 "
            f"({total}/{SPECIALTY_TARGET_CASES})"
        )


def is_audio_file(path: Path) -> bool:
    try:
        return path.is_file() and path.stat().st_size > 0
    except OSError:
        return False


def translations_complete(case: dict) -> bool:
    """True when every source field that exists has its Nepali counterpart."""
    dialogue_ok = not has_text(case.get("dialogue")) or has_text(case.get("dialogue_ne"))
    pearl_ok = not has_text(case.get("clinicalPearl")) or has_text(case.get("pearl_ne"))
    return dialogue_ok and pearl_ok


def missing_translation_fields(case: dict) -> dict:
    fields = {}
    if not has_text(case.get("dialogue_ne")) and has_text(case.get("dialogue")):
        fields["dialogue"] = case["dialogue"].strip()
    if not has_text(case.get("pearl_ne")) and has_text(case.get("clinicalPearl")):
        fields["clinicalPearl"] = case["clinicalPearl"].strip()
    return fields


def _sample_ids(ids: list, limit: int = 10) -> str:
    shown = ", ".join(ids[:limit])
    if len(ids) > limit:
        shown += f", … (+{len(ids) - limit} more)"
    return shown


def validate_cases(cases: list) -> list:
    """Pre-flight checks across all phases. Returns human-readable warnings."""
    warnings = []
    seen_ids = {}
    seen_slugs = {}
    duplicate_ids = []
    duplicate_slugs = []
    structural = []
    missing_dialogue = []
    missing_dialogue_ne = []
    missing_pearl_ne = []
    missing_vitals_ne = []
    missing_slugs = []
    missing_optimal = []
    invalid_phases = []
    bad_frequency = []
    bad_meal = []
    bad_duration = []

    for index, case in enumerate(cases, start=1):
        if not isinstance(case, dict):
            structural.append(f"entry #{index} is not a JSON object")
            continue

        raw_id = case.get("id")
        case_id = str(raw_id).strip() if raw_id is not None else ""
        if not case_id:
            structural.append(f"entry #{index} has a missing/empty id")
            label = f"#{index}"
        else:
            if case_id in seen_ids:
                duplicate_ids.append(case_id)
            else:
                seen_ids[case_id] = index
            label = case_id

        if "phase" in case and case_phase(case) is None:
            invalid_phases.append(label)

        raw_slug = case.get("conditionSlug")
        condition_slug = str(raw_slug).strip() if raw_slug is not None else ""
        if not condition_slug:
            missing_slugs.append(label)
        else:
            slug_key = condition_slug.lower()
            if slug_key in seen_slugs:
                duplicate_slugs.append(condition_slug)
            else:
                seen_slugs[slug_key] = index

        if not has_text(case.get("dialogue")):
            missing_dialogue.append(label)
        if not has_text(case.get("dialogue_ne")):
            missing_dialogue_ne.append(label)
        if not has_text(case.get("pearl_ne")):
            missing_pearl_ne.append(label)
        if case_phase(case) == 1:
            vitals = case.get("vitals")
            if isinstance(vitals, dict):
                for en_key, ne_key in (("history", "history_ne"), ("allergies", "allergies_ne")):
                    source_values = vitals.get(en_key)
                    ne_values = vitals.get(ne_key)
                    if not isinstance(source_values, list) or not source_values:
                        continue
                    if not (
                        isinstance(ne_values, list)
                        and len(ne_values) == len(source_values)
                        and all(has_text(item) for item in ne_values)
                    ):
                        missing_vitals_ne.append(f"{label}.{ne_key}")
                        break

        options = case.get("options")
        if not isinstance(options, dict):
            missing_optimal.append(label)
            continue

        medications = options.get("medications")
        if not isinstance(medications, list) or not medications:
            missing_optimal.append(label)
        else:
            tiers = {
                str(med.get("tier") or "").strip().lower()
                for med in medications
                if isinstance(med, dict)
            }
            if "optimal" not in tiers:
                missing_optimal.append(label)

        frequency = options.get("correctFrequency")
        if frequency not in CANONICAL_FREQUENCIES:
            bad_frequency.append(f"{label} ({frequency!r})")
        meal = options.get("correctMealTiming")
        if meal not in CANONICAL_MEAL_TIMINGS:
            bad_meal.append(f"{label} ({meal!r})")
        duration = options.get("correctDuration")
        if duration not in CANONICAL_DURATIONS:
            bad_duration.append(f"{label} ({duration!r})")

    if structural:
        warnings.append("structural issues: " + "; ".join(structural[:10]) + (
            f" … (+{len(structural) - 10} more)" if len(structural) > 10 else ""
        ))
    if duplicate_ids:
        unique_dupes = sorted(set(duplicate_ids))
        warnings.append(
            f"{len(unique_dupes)} duplicate case id(s): {_sample_ids(unique_dupes)}"
        )
    if duplicate_slugs:
        unique_dupes = sorted(set(duplicate_slugs))
        warnings.append(
            f"{len(unique_dupes)} duplicate conditionSlug(s): {_sample_ids(unique_dupes)}"
        )
    if missing_slugs:
        warnings.append(
            f"{len(missing_slugs)} case(s) missing conditionSlug: "
            f"{_sample_ids(missing_slugs)}"
        )
    if missing_dialogue:
        warnings.append(
            f"{len(missing_dialogue)} case(s) missing English dialogue: "
            f"{_sample_ids(missing_dialogue)}"
        )
    if missing_dialogue_ne:
        warnings.append(
            f"{len(missing_dialogue_ne)} case(s) missing dialogue_ne: "
            f"{_sample_ids(missing_dialogue_ne)}"
        )
    if missing_pearl_ne:
        warnings.append(
            f"{len(missing_pearl_ne)} case(s) missing pearl_ne: "
            f"{_sample_ids(missing_pearl_ne)}"
        )
    if missing_vitals_ne:
        warnings.append(
            f"{len(missing_vitals_ne)} Phase 1 vitals field(s) missing Nepali arrays: "
            f"{_sample_ids(missing_vitals_ne)}"
        )
    if missing_optimal:
        warnings.append(
            f"{len(missing_optimal)} case(s) missing an optimal medication tier: "
            f"{_sample_ids(missing_optimal)}"
        )
    if invalid_phases:
        warnings.append(
            f"{len(invalid_phases)} case(s) have an invalid phase: "
            f"{_sample_ids(invalid_phases)}"
        )
    if bad_frequency:
        warnings.append(
            f"{len(bad_frequency)} non-canonical correctFrequency value(s): "
            f"{_sample_ids(bad_frequency)}"
        )
    if bad_meal:
        warnings.append(
            f"{len(bad_meal)} non-canonical correctMealTiming value(s): "
            f"{_sample_ids(bad_meal)}"
        )
    if bad_duration:
        warnings.append(
            f"{len(bad_duration)} non-canonical correctDuration value(s): "
            f"{_sample_ids(bad_duration)}"
        )
    return warnings


# ---------------------------------------------------------------------------
# Voice selection
# ---------------------------------------------------------------------------


def voice_profile(case: dict) -> dict:
    """Choose English/Nepali voices and age-appropriate pitch/rate tuning."""
    patient = case.get("patient")
    if not isinstance(patient, dict):
        patient = {}

    try:
        age = int(patient.get("age"))
    except (TypeError, ValueError):
        age = 30

    sex = str(patient.get("sex") or "").strip().lower()
    is_female = sex.startswith("f")

    if age < 14:
        pitch, rate = "+12Hz", "+5%"
    elif age >= 60:
        pitch, rate = "-8Hz", "-8%"
    else:
        pitch, rate = "+0Hz", "+0%"

    if is_female:
        en_voice = VOICE_GIRL_EN if age < 14 else VOICE_FEMALE_EN
        ne_voice = VOICE_FEMALE_NE
    else:
        en_voice = VOICE_SENIOR_MALE_EN if age >= 60 else VOICE_MALE_EN
        ne_voice = VOICE_MALE_NE

    return {
        "age": age,
        "sex": "Female" if is_female else "Male",
        "en_voice": en_voice,
        "ne_voice": ne_voice,
        "pitch": pitch,
        "rate": rate,
    }


# ---------------------------------------------------------------------------
# Translation (OpenAI-compatible chat completions)
# ---------------------------------------------------------------------------


def chat_endpoint(base_url: str) -> str:
    base = (base_url or DEFAULT_BASE_URL).rstrip("/")
    if base.endswith("/chat/completions"):
        return base
    return base + "/chat/completions"


def build_user_prompt(fields: dict, case: dict) -> str:
    target_keys = [TARGET_KEYS[key] for key in fields]
    patient = case.get("patient")
    if not isinstance(patient, dict):
        patient = {}
    context = (
        f"Patient context: {patient.get('age', 'unknown')}-year-old "
        f"{patient.get('sex', 'unknown')} patient; specialty: "
        f"{case.get('specialty', 'unknown')}."
    )
    mapping = "; ".join(f'"{source}" -> "{TARGET_KEYS[source]}"' for source in fields)
    payload = json.dumps(fields, ensure_ascii=False, indent=2)
    return (
        f"{context}\n\n"
        "Translate these fields into Nepali. "
        f"Use exactly these target keys: {', '.join(target_keys)}. "
        f"Key mapping: {mapping}.\n"
        f"Input:\n{payload}"
    )


def post_chat(api_key: str, base_url: str, model: str, user_prompt: str, timeout: int = 120) -> str:
    endpoint = chat_endpoint(base_url)
    payload = {
        "model": model or DEFAULT_MODEL,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.2,
        "max_tokens": 1800,
        "response_format": {"type": "json_object"},
    }
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    request = urllib.request.Request(
        endpoint,
        data=body,
        method="POST",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        raw = response.read().decode("utf-8")
    data = json.loads(raw)
    try:
        content = data["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError) as exc:
        raise ValueError("unexpected chat-completions response") from exc
    if not has_text(content):
        raise ValueError("chat-completions returned empty content")
    return content


def parse_translation(content: str, source_fields: dict) -> dict:
    text = content.strip().lstrip("\ufeff")
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
        text = re.sub(r"\s*```$", "", text)

    try:
        parsed = json.loads(text)
    except json.JSONDecodeError:
        start = text.find("{")
        end = text.rfind("}")
        if start == -1 or end <= start:
            raise
        parsed = json.loads(text[start:end + 1])

    if not isinstance(parsed, dict):
        raise ValueError("translation response was not a JSON object")

    result = {}
    for source_key in source_fields:
        target_key = TARGET_KEYS[source_key]
        value = parsed.get(target_key)
        if not has_text(value):
            # Tolerate a model that echoes the source key instead of the target key.
            value = parsed.get(source_key)
        if not has_text(value):
            raise ValueError(f"missing translated key: {target_key}")
        result[target_key] = value.strip()
    return result


async def translate_fields(fields: dict, case: dict, api_key: str, base_url: str, model: str) -> dict:
    if not fields:
        return {}

    user_prompt = build_user_prompt(fields, case)
    loop = asyncio.get_running_loop()
    last_error = "unknown error"

    for attempt in range(1, 4):
        try:
            content = await loop.run_in_executor(
                None,
                functools.partial(post_chat, api_key, base_url, model, user_prompt),
            )
            return parse_translation(content, fields)
        except urllib.error.HTTPError as exc:
            detail = ""
            try:
                detail = exc.read().decode("utf-8", "replace")[:300]
            except Exception:
                pass
            last_error = f"HTTP {exc.code}: {detail or exc.reason}"
            # Retry rate limits and server errors; don't hammer auth/prompt errors.
            if exc.code != 429 and not (500 <= exc.code < 600):
                break
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            last_error = f"network error: {exc}"
        except (ValueError, json.JSONDecodeError) as exc:
            last_error = f"invalid response: {exc}"

        if attempt < 3:
            delay = 2 ** (attempt - 1)
            print(f"    retrying translation in {delay}s ({last_error})")
            await asyncio.sleep(delay)

    print(f"    translation failed: {last_error}")
    return {}


# ---------------------------------------------------------------------------
# Audio generation (edge-tts)
# ---------------------------------------------------------------------------


def _get_tts_semaphore() -> asyncio.Semaphore:
    global _TTS_SEMAPHORE
    if _TTS_SEMAPHORE is None:
        _TTS_SEMAPHORE = asyncio.Semaphore(TTS_MAX_CONCURRENCY)
    return _TTS_SEMAPHORE


def _reset_tts_semaphore() -> None:
    global _TTS_SEMAPHORE
    _TTS_SEMAPHORE = asyncio.Semaphore(TTS_MAX_CONCURRENCY)


def _remove_file(path: Path) -> None:
    try:
        if path.exists():
            path.unlink()
    except OSError:
        pass


async def _synthesize_once(text: str, voice: str, pitch: str, rate: str, temp_path: Path) -> None:
    if edge_tts is None:
        raise RuntimeError("edge-tts is not installed")
    async with _get_tts_semaphore():
        # Gentle pacing so bulk jobs (500–1,000+ cases) don't trip rate limits.
        await asyncio.sleep(TTS_PACE_SECONDS)
        communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
        await communicate.save(str(temp_path))


async def synthesize(text: str, voice: str, pitch: str, rate: str, target: Path) -> int:
    """Generate one MP3 with retries. Returns the number of attempts used."""
    if edge_tts is None:
        raise RuntimeError("edge-tts is not installed")

    target.parent.mkdir(parents=True, exist_ok=True)
    temp_path = target.with_suffix(".part.mp3")
    last_error = "unknown error"

    for attempt in range(1, RETRY_ATTEMPTS + 1):
        # Always start clean and remove any 0-byte/partial file before retrying.
        _remove_file(temp_path)
        try:
            await _synthesize_once(text, voice, pitch, rate, temp_path)
            if not is_audio_file(temp_path):
                raise RuntimeError("edge-tts produced an empty file")
            os.replace(temp_path, target)
            if attempt > 1:
                print(
                    f"    + recovered {target.name} on attempt "
                    f"{attempt}/{RETRY_ATTEMPTS}"
                )
            return attempt
        except Exception as exc:  # keep retrying transient network/server drops
            last_error = exc
            _remove_file(temp_path)
            if attempt < RETRY_ATTEMPTS:
                delay = RETRY_DELAYS[attempt - 1]
                print(
                    f"    ! {target.name} attempt {attempt}/{RETRY_ATTEMPTS} failed "
                    f"({exc}); retrying in {delay:g}s"
                )
                await asyncio.sleep(delay)

    raise RuntimeError(f"{last_error} (after {RETRY_ATTEMPTS} attempts)")


async def ensure_case_audio(case: dict, profile: dict, force: bool = False) -> dict:
    """Create missing MP3s for one case.

    Returns counters: ``created``, ``skipped``, ``recovered`` and a list of
    ``failures`` as ``(lang, target, detail)`` tuples.
    """
    stats = {"created": 0, "skipped": 0, "recovered": 0, "failures": []}
    if load_edge_tts() is None:
        return stats

    case_id = str(case.get("id") or "").strip()
    if not case_id:
        print("  ! case has no id; skipped audio")
        stats["failures"].append(("audio", "", "case has no id"))
        return stats

    en_path = EN_AUDIO_DIR / f"{case_id}.mp3"
    ne_path = NE_AUDIO_DIR / f"{case_id}.mp3"
    jobs = []

    # Resumable: skip any existing non-empty MP3 unless --force-audio was passed.
    if not force and is_audio_file(en_path):
        stats["skipped"] += 1
    elif has_text(case.get("dialogue")):
        jobs.append(("en", en_path, case["dialogue"].strip(), profile["en_voice"]))
    else:
        print(f"  ! {case_id}: English dialogue is empty; skipped English MP3")

    if not force and is_audio_file(ne_path):
        stats["skipped"] += 1
    elif has_text(case.get("dialogue_ne")):
        jobs.append(("ne", ne_path, case["dialogue_ne"].strip(), profile["ne_voice"]))
    else:
        print(f"  - {case_id}: Nepali translation missing; skipped Nepali MP3")

    if not jobs:
        return stats

    tasks = [
        synthesize(text, voice, profile["pitch"], profile["rate"], target)
        for _, target, text, voice in jobs
    ]
    results = await asyncio.gather(*tasks, return_exceptions=True)

    for (lang, target, _text, voice), result in zip(jobs, results):
        if isinstance(result, Exception):
            stats["failures"].append((lang, target, str(result)))
            print(f"  ! {case_id}: {lang} MP3 failed ({voice}): {result}")
        else:
            stats["created"] += 1
            if isinstance(result, int) and result > 1:
                stats["recovered"] += 1
            try:
                shown_path = target.relative_to(ROOT)
            except ValueError:
                shown_path = target
            print(
                f"  + {case_id}: {lang} MP3 -> {shown_path} "
                f"({voice}, pitch {profile['pitch']}, rate {profile['rate']})"
            )
    return stats


# ---------------------------------------------------------------------------
# Main workflow
# ---------------------------------------------------------------------------


async def run(args) -> int:
    datasets, load_errors, load_warnings = load_specialty_datasets()
    if load_errors:
        print("ERROR: could not load the 9-specialty dataset:")
        for error in load_errors:
            print(f"  ! {error}")
        return 1

    all_items = [
        (dataset, case)
        for dataset in datasets
        for case in dataset["cases"]
    ]
    all_cases = [case for _dataset, case in all_items]
    compiled_cases = select_compiled_cases(datasets, args.max_phase)

    # Pre-flight validation across all phases: log warnings, keep valid data.
    validation_warnings = load_warnings + validate_cases(all_cases)
    if validation_warnings:
        print("Pre-flight validation warnings:")
        for warning in validation_warnings:
            print(f"  ! {warning}")
    else:
        print(f"Pre-flight validation OK: {len(all_cases)} case(s).")

    print_specialty_breakdown(datasets)

    # Compile before doing work so even a skip-only run refreshes the release.
    try:
        save_cases(compiled_cases)
    except OSError as exc:
        print(f"ERROR: could not write {CASES_PATH}: {exc}")
        return 1
    print(
        f"\nCompiled {len(compiled_cases)} case(s) with phase <= {args.max_phase} "
        f"-> {_display_path(CASES_PATH)}"
    )

    _reset_tts_semaphore()

    api_key = os.environ.get("DEEPSEEK_API_KEY", "").strip()
    base_url = os.environ.get("DEEPSEEK_BASE_URL", DEFAULT_BASE_URL).strip() or DEFAULT_BASE_URL
    model = os.environ.get("DEEPSEEK_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL

    can_translate = bool(api_key) and not args.no_translate
    can_generate_audio = not args.no_audio

    if not api_key and not args.no_translate:
        print("! DEEPSEEK_API_KEY is not set; missing Nepali translations will be left unchanged.")

    total = len(all_items)
    out_of_phase = sum(
        1
        for case in all_cases
        if isinstance(case, dict) and (case_phase(case) or 0) > args.max_phase
    )
    invalid_phase = sum(
        1
        for case in all_cases
        if isinstance(case, dict) and case_phase(case) is None
    )
    processed = 0
    skipped = 0
    translated_fields = 0
    audio_created = 0
    audio_skipped = 0
    audio_recovered = 0
    translation_failures = 0
    audio_failures = 0
    translation_failure_details = []
    audio_failure_details = []
    edge_tts_warning_shown = False

    for index, (dataset, case) in enumerate(all_items, start=1):
        if not isinstance(case, dict):
            print(f"[{index}/{total}] ! skipped non-object case")
            continue

        case_id = str(case.get("id") or "").strip()
        if not case_id:
            print(f"[{index}/{total}] ! skipped case without id")
            continue

        phase = case_phase(case)
        if phase is None:
            print(f"[{index}/{total}] ! {case_id}: invalid phase; not compiled")
            continue
        if phase > args.max_phase:
            # Phase 2 cases are validated but never compiled or voiced in a
            # Phase 1 release.
            continue

        en_path = EN_AUDIO_DIR / f"{case_id}.mp3"
        ne_path = NE_AUDIO_DIR / f"{case_id}.mp3"
        en_exists = is_audio_file(en_path)
        ne_exists = is_audio_file(ne_path)
        existing_audio = int(en_exists) + int(ne_exists)
        translations_done = translations_complete(case)
        audio_done = en_exists and ne_exists

        # Fast path for already-finished cases (resumable bulk runs).
        if translations_done and audio_done and not args.force_audio:
            audio_skipped += existing_audio
            skipped += 1
            continue

        missing = missing_translation_fields(case)
        needs_translation = bool(missing) and can_translate
        needs_en_audio = (
            can_generate_audio
            and (args.force_audio or not en_exists)
            and has_text(case.get("dialogue"))
        )
        needs_ne_audio = (
            can_generate_audio
            and (args.force_audio or not ne_exists)
            and has_text(case.get("dialogue_ne"))
        )

        # Import edge-tts only when there is real audio work to do.
        if (needs_en_audio or needs_ne_audio) and edge_tts is None:
            if load_edge_tts() is None:
                if not edge_tts_warning_shown:
                    print("! edge-tts is not installed; MP3 generation will be skipped.")
                    print("  Install it with: pip install edge-tts")
                    edge_tts_warning_shown = True
                can_generate_audio = False
                needs_en_audio = False
                needs_ne_audio = False

        # Nothing this run can do (for example: no API key and the audio is done).
        if not needs_translation and not needs_en_audio and not needs_ne_audio:
            audio_skipped += existing_audio
            skipped += 1
            continue

        if args.limit is not None and processed >= args.limit:
            print(f"Reached --limit {args.limit}; stopping.")
            break

        processed += 1
        patient = case.get("patient")
        if not isinstance(patient, dict):
            patient = {}
        print(
            f"[{index}/{total}] {case_id} "
            f"(age {patient.get('age', '?')}, {patient.get('sex', '?')})"
        )

        if missing:
            if not can_translate:
                # A single warning is printed above; avoid spamming one line per case.
                pass
            else:
                translated = await translate_fields(missing, case, api_key, base_url, model)
                if translated:
                    for key, value in translated.items():
                        case[key] = value
                    # Source of truth is the specialty module; then refresh the
                    # compiled release with the same case object.
                    save_specialty_dataset(dataset)
                    save_cases(compiled_cases)
                    translated_fields += len(translated)
                    print(f"  + saved Nepali translation: {', '.join(translated.keys())}")
                else:
                    translation_failures += 1
                    translation_failure_details.append(
                        (case_id, "ne", f"translation failed for {', '.join(missing.keys())}")
                    )
                    print("  ! translation failed; continuing with audio")

        if can_generate_audio:
            stats = await ensure_case_audio(
                case,
                voice_profile(case),
                force=args.force_audio,
            )
            audio_created += stats["created"]
            audio_skipped += stats["skipped"]
            audio_recovered += stats["recovered"]
            for lang, _target, detail in stats["failures"]:
                audio_failures += 1
                audio_failure_details.append((case_id, lang, detail))
        elif not args.force_audio:
            # No TTS this run: existing valid MP3s are preserved/skipped.
            audio_skipped += existing_audio

    print("\n" + "=" * 54)
    print("Sync summary")
    print("=" * 54)
    print(f"Scanned cases: {total}")
    print(f"Compiled cases (phase <= {args.max_phase}): {len(compiled_cases)}")
    print(f"Skipped (phase > {args.max_phase}): {out_of_phase}")
    if invalid_phase:
        print(f"Skipped (invalid phase): {invalid_phase}")
    print(f"Cases processed: {processed}")
    print(f"Cases skipped (complete): {skipped}")
    print(f"Newly generated MP3s: {audio_created}")
    print(f"Skipped existing MP3s: {audio_skipped}")
    print(f"Retried/recovered files: {audio_recovered}")
    print(f"Nepali field(s) saved: {translated_fields}")
    print(f"Translation failures: {translation_failures}")
    print(f"Audio failures: {audio_failures}")
    if translation_failure_details or audio_failure_details:
        print("Remaining failures:")
        for failed_case, lang, detail in translation_failure_details:
            print(f"  - {failed_case} [{lang}]: {detail}")
        for failed_case, lang, detail in audio_failure_details:
            print(f"  - {failed_case} [{lang}]: {detail}")
    else:
        print("Remaining failures: none")
    print("=" * 54)
    return 1 if (translation_failures or audio_failures) else 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description=(
            "Translate missing Nepali case text and generate missing patient "
            "voice MP3s for Dr. Bishnu's Clinic."
        )
    )
    parser.add_argument(
        "--max-phase",
        type=int,
        default=1,
        help="Compile cases with phase <= N (default: 1).",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Process at most N cases that still need work.",
    )
    parser.add_argument(
        "--force-audio",
        action="store_true",
        help="Regenerate MP3s even when the target file already exists.",
    )
    parser.add_argument(
        "--no-audio",
        action="store_true",
        help="Skip edge-tts MP3 generation.",
    )
    parser.add_argument(
        "--no-translate",
        action="store_true",
        help="Skip missing-text translation (audio for existing text still runs).",
    )
    return parser


def main() -> int:
    configure_stdout()
    parser = build_parser()
    args = parser.parse_args()
    if args.limit is not None and args.limit < 1:
        parser.error("--limit must be at least 1")
    if args.max_phase < 1:
        parser.error("--max-phase must be at least 1")

    try:
        return asyncio.run(run(args))
    except KeyboardInterrupt:
        print("\nInterrupted. Completed translations were saved incrementally.")
        return 130
    except Exception as exc:  # Keep the CLI failure readable.
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
