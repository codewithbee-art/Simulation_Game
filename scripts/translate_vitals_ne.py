#!/usr/bin/env python3
"""One-time helper: populate Nepali vitals translations for Phase 1 cases.

Uses ``deep_translator.GoogleTranslator(source='en', target='ne')`` (via a
small JSON-endpoint subclass because deep-translator's default HTML endpoint is
rate-limited in some environments) to fill ``vitals.history_ne`` and
``vitals.allergies_ne`` in ``data/specialties/*.json`` for every case with
``phase <= 1`` that lacks them. Existing Nepali fields are left untouched.

Translations are cached in the OS temp directory so interrupted runs resume
without re-requesting already translated strings.

Usage:
    python scripts/translate_vitals_ne.py
"""

from __future__ import annotations

import json
import os
import random
import sys
import tempfile
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests
from deep_translator import GoogleTranslator

ROOT = Path(__file__).resolve().parents[1]
SPECIALTIES_DIR = ROOT / "data" / "specialties"
CACHE_PATH = Path(tempfile.gettempdir()) / "clinic_vitals_ne_cache.json"
JSON_ENDPOINT = "https://translate.googleapis.com/translate_a/single"


class NepaliGoogleTranslator(GoogleTranslator):
    """GoogleTranslator(source='en', target='ne') using Google's JSON endpoint."""

    def __init__(self) -> None:
        super().__init__(source="en", target="ne")
        self._request_lock = threading.Lock()
        self._last_request = 0.0
        self._min_interval = 0.12

    def translate(self, text: str, **kwargs) -> str:
        if text is None:
            return ""
        text = str(text).strip()
        if not text:
            return ""
        last_error: Exception | None = None
        for attempt in range(1, 7):
            try:
                with self._request_lock:
                    wait = self._min_interval - (time.monotonic() - self._last_request)
                    if wait > 0:
                        time.sleep(wait)
                    self._last_request = time.monotonic()
                response = requests.get(
                    JSON_ENDPOINT,
                    params={
                        "client": "gtx",
                        "sl": self._source,
                        "tl": self._target,
                        "dt": "t",
                        "q": text,
                    },
                    timeout=30,
                )
                if response.status_code == 429:
                    raise RuntimeError("HTTP 429 rate limited")
                response.raise_for_status()
                data = response.json()
                translated = "".join(
                    segment[0]
                    for segment in (data[0] or [])
                    if segment and segment[0]
                ).strip()
                if not translated:
                    raise ValueError("empty translation")
                return translated
            except Exception as exc:  # retry transient network / rate-limit errors
                last_error = exc
                if attempt < 6:
                    time.sleep(min(12.0, 1.2 * (2 ** (attempt - 1))) + random.random() * 0.4)
        raise RuntimeError(f"translation failed for {text[:60]!r}: {last_error}")


def has_text(value) -> bool:
    return isinstance(value, str) and bool(value.strip())


def load_json(path: Path):
    with path.open("r", encoding="utf-8-sig") as handle:
        return json.load(handle)


def save_json_atomic(path: Path, data) -> None:
    temp_path = path.with_name(path.name + ".tmp")
    with temp_path.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(data, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    os.replace(temp_path, path)


def load_cache() -> dict:
    if not CACHE_PATH.is_file():
        return {}
    try:
        data = load_json(CACHE_PATH)
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def save_cache(cache: dict) -> None:
    CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
    temp_path = CACHE_PATH.with_name(CACHE_PATH.name + ".tmp")
    with temp_path.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(cache, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    os.replace(temp_path, CACHE_PATH)


def needs_fill(case: dict) -> bool:
    if not isinstance(case, dict):
        return False
    phase = case.get("phase", 1)
    try:
        if int(phase) > 1:
            return False
    except (TypeError, ValueError):
        return False
    vitals = case.get("vitals")
    if not isinstance(vitals, dict):
        return False
    history = vitals.get("history") if isinstance(vitals.get("history"), list) else []
    allergies = vitals.get("allergies") if isinstance(vitals.get("allergies"), list) else []
    hist_ne = vitals.get("history_ne")
    allerg_ne = vitals.get("allergies_ne")
    missing_hist = bool(history) and not (
        isinstance(hist_ne, list) and len(hist_ne) == len(history) and all(has_text(x) for x in hist_ne)
    )
    missing_allerg = bool(allergies) and not (
        isinstance(allerg_ne, list) and len(allerg_ne) == len(allergies) and all(has_text(x) for x in allerg_ne)
    )
    return missing_hist or missing_allerg


def main() -> int:
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError):
        pass

    translator = NepaliGoogleTranslator()
    cache = load_cache()
    # Keep "None" aligned with the app's Nepali label for absent allergies.
    cache["None"] = "छैन"

    datasets = []
    pending = set()
    for path in sorted(SPECIALTIES_DIR.glob("*.json")):
        data = load_json(path)
        if not isinstance(data, list):
            raise ValueError(f"{path.name} must contain a JSON array")
        datasets.append((path, data))
        for case in data:
            if not needs_fill(case):
                continue
            vitals = case["vitals"]
            for key in ("history", "allergies"):
                values = vitals.get(key)
                if not isinstance(values, list):
                    continue
                for value in values:
                    if has_text(value) and value not in cache:
                        pending.add(value)

    print(f"Specialty files: {len(datasets)} | strings still to translate: {len(pending)}")
    if pending:
        ordered = sorted(pending)
        completed = 0
        failures = []
        with ThreadPoolExecutor(max_workers=4) as pool:
            future_map = {pool.submit(translator.translate, text): text for text in ordered}
            for future in as_completed(future_map):
                text = future_map[future]
                try:
                    translated = future.result()
                    cache[text] = translated
                    completed += 1
                except Exception as exc:
                    failures.append((text, str(exc)))
                    print(f"  ! {text[:50]!r}: {exc}")
                if completed and completed % 25 == 0:
                    save_cache(cache)
                    print(f"  translated {completed}/{len(ordered)}")
        save_cache(cache)
        if failures:
            print(f"ERROR: {len(failures)} string(s) failed; cache saved for retry.")
            return 1

    updated_files = 0
    updated_cases = 0
    for path, data in datasets:
        changed = False
        for case in data:
            if not needs_fill(case):
                continue
            vitals = case["vitals"]
            history = vitals.get("history") if isinstance(vitals.get("history"), list) else []
            allergies = vitals.get("allergies") if isinstance(vitals.get("allergies"), list) else []
            if history:
                vitals["history_ne"] = [
                    cache.get(item, item) if has_text(item) else item for item in history
                ]
            if allergies:
                vitals["allergies_ne"] = [
                    cache.get(item, item) if has_text(item) else item for item in allergies
                ]
            changed = True
            updated_cases += 1
        if changed:
            save_json_atomic(path, data)
            updated_files += 1

    print(f"Updated {updated_cases} case(s) across {updated_files} specialty file(s).")
    print(f"Cache: {CACHE_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
