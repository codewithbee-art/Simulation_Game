#!/usr/bin/env python3
"""Audit Nepali vitals translations for all Phase <= 1 cases.

Checks:
1. Every English history bullet with negation ("No ...", "Not ...",
   "Without ...", "Denies ...", "Negative for ...", or an internal negation)
   has a Nepali negation in the corresponding history_ne item.
2. history_ne / history and allergies_ne / allergies have equal lengths (and
   non-empty text) for every Phase <= 1 case.
3. No raw English words remain outside an allowlist of standard lab
   abbreviations, units, clinical acronyms/score names, gene/protein symbols,
   ECG leads, and similar standard medical notation.

Usage:
    python scripts/audit_vitals_ne.py
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPECIALTIES_DIR = ROOT / "data" / "specialties"

# Standard lab abbreviations, units, clinical acronyms, score names, gene/protein
# nomenclature, ECG leads, and similar standard medical notation allowed in
# Latin script inside otherwise Nepali text.
ALLOWED_ABBREVIATIONS = set(
    """
    A A16 A2 AAP Ab ABI ABL1 ABO AC ACTH ADAMTS13 Ag AIHA AL ALA ALL ALP ALT
    AMA AML ANA ANC ANOS1 AP APL APS aPTT ARDS Arg506Gln ARR ASCVD ASMA ASO
    AST AV aVF AVNRT B B12 B19 B27 B6 BC BCL6 BCR BID BLL BMI BNP BP bpm BPPV
    BRAF BUN C c C282Y C3 C3d C4 CAH CALLA CALR CBC CD10 CD103 CD11c CD13
    CD15 CD19 CD20 CD23 CD25 CD30 CD33 CD34 CD4 CD5 CD55 CD59 CDI CEA CFU CGM
    CHA2DS2 CK CKD Cl CLL cm cm2 CML CN COPD cP CRAB CRAO CRP CRSwNP CT CURB
    CYP21A2 CYP2C9 D DAF DASH DAT DDAVP DEXA DIC DKA dL DNase DOAC DVT E EBV
    ECG EGD eGFR ELISA EMA EPI EPO ER ESR FABER FFP FGFR1 FHH FIB FISH fL FNA
    FOBT FSH g G6PD GCS GDM GERD GGT GI GLP GnRH GPI GTN h H2O HAV Hb HbA1c
    HBeAg HbF HBs HBsAg HbSS hCG HCM HCO3 HCV HDL HFE HHS HHV HINTS HIT HIV
    HLA HPA HPF hpf HR hr HSV Hz I IBD IBS ICS ICU IgA IGF IgG IgM II IIa III
    IL INH INR ITP IV JAK2 JVP K kg Ki KOH L L265P L3 L4 LAD LAP LDH LDL LES
    LFT LH LV LVEF LVH LVOT M m2 M3 M4 M5 MALA mcg MCHC MCP MCV MEN MEN1 mEq
    MESCC mg Mg2 min MIRL mIU mL mm mm3 MMA mmHg mmol mOsm mPAP MPO MRCP MRI
    MRSA ms MTB MTP MYC MYD88 Na NAAT NEC ng NS1 NSAID NYHA O O1 OGTT OH OHP
    ORS P PAC PaCO2 PAWP PCI PCOS PCR PEF PF4 PFA pg pH PIGA PIP PML PMN pmol
    PPI ppm PR PRA PSGN PT PTH PTHrP PVC PVR q11 q21 q24 q34 QRS QT QTc R RADS
    RADT RAIU RARA RBC RDT RDW RET RIF rK39 RNA RPR RR RSV RT rT3 RV S1 S2 S3
    SAAG SAM SBP SCFE sec SGLT2 SIADH SIBO SLE SPEP sPESI SpO2 SSRI ST STEMI
    SVC T t T3 T4 T6 T8 TdT TI TIBC TPMT TPO TPPA TRAb TRALI TRAP TSB TSH TSI
    tTG TTP U uACR uIU uL ULN V V1 V4 V4R V6 V600E V617F Va VASc VII VIII vWF
    VZV wAIHA WBC WHO WPW X XX XXY
    """.split()
)

NEGATION_TOKENS = (
    "छैन",
    "नभएको",
    "नगरेको",
    "नलिने",
    "रहित",
)
EXTRA_NEGATION_TOKENS = NEGATION_TOKENS + (
    "छैनन्",
    "थिएन",
    "थिएनन्",
    "हुँदैन",
    "गर्दैन",
    "दिँदैन",
    "देखिँदैन",
    "आउँदैन",
    "लाग्दैन",
    "पर्दैन",
    "मिल्दैन",
    "नकारात्मक",
    "बिना",
    "निषेध",
    "विहीन",
    "अस्वीकार",
    "होइन",
    "होइनन्",
)
NEGATED_WORD_RE = re.compile(
    r"न(?:भए|भई|गरे|गरी|गई|गए|लिने|लिए|लिई|लिइ|लाग|देखि|पाइ|रह|बढ|मिल|"
    r"थिए|रोक|राख|गर्न|जान|आउ|बने|दिए|हेर|खुल|पुग|चाहि|सक|पर्ने|परे|"
    r"पर्दा|पर्छ|हुने|हो|गर्छ|दिन्छ|पाउँ|नभई|नगई)"
)


def has_text(value) -> bool:
    return isinstance(value, str) and bool(value.strip())


def has_negation(value: str) -> bool:
    return any(tok in value for tok in EXTRA_NEGATION_TOKENS) or bool(
        NEGATED_WORD_RE.search(value)
    )


def case_phase(case: dict):
    raw = case.get("phase", 1)
    if isinstance(raw, bool):
        return None
    if isinstance(raw, int):
        return raw if raw >= 1 else None
    if isinstance(raw, str) and raw.strip().isdigit():
        value = int(raw.strip())
        return value if value >= 1 else None
    return None


def main() -> int:
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError):
        pass

    errors = []
    warnings = []
    phase1_count = 0
    history_items = 0
    negation_items = 0
    files = sorted(SPECIALTIES_DIR.glob("*.json"))
    if not files:
        print("ERROR: no specialty JSON files found")
        return 1

    token_re = re.compile(r"[A-Za-z][A-Za-z0-9]*")

    for path in files:
        cases = json.loads(path.read_text(encoding="utf-8-sig"))
        if not isinstance(cases, list):
            errors.append(f"{path.name}: root is not a JSON array")
            continue
        for case in cases:
            if not isinstance(case, dict):
                continue
            phase = case_phase(case)
            if phase is None or phase > 1:
                continue
            phase1_count += 1
            case_id = str(case.get("id") or f"#{phase1_count}")
            vitals = case.get("vitals")
            if not isinstance(vitals, dict):
                errors.append(f"{case_id}: missing vitals object")
                continue

            for en_key, ne_key in (("history", "history_ne"), ("allergies", "allergies_ne")):
                en_vals = vitals.get(en_key)
                ne_vals = vitals.get(ne_key)
                if not isinstance(en_vals, list):
                    errors.append(f"{case_id}: vitals.{en_key} is not a list")
                    continue
                if not isinstance(ne_vals, list):
                    errors.append(f"{case_id}: vitals.{ne_key} is missing/not a list")
                    continue
                if len(en_vals) != len(ne_vals):
                    errors.append(
                        f"{case_id}: vitals.{ne_key} length {len(ne_vals)} != "
                        f"vitals.{en_key} length {len(en_vals)}"
                    )
                    continue
                for index, (en_item, ne_item) in enumerate(zip(en_vals, ne_vals), start=1):
                    if not has_text(ne_item):
                        errors.append(f"{case_id}: vitals.{ne_key}[{index}] is empty")
                        continue
                    if not has_text(en_item):
                        continue

                    if en_key == "history":
                        history_items += 1
                        stripped = en_item.strip()
                        lower = f" {stripped.lower()} "
                        starts_required = stripped.startswith(
                            ("No ", "Not ", "Without ", "Denies ", "Negative for ")
                        )
                        has_internal_negation = any(
                            marker in lower
                            for marker in (" no ", " not ", " without ", " denies ", " negative for ")
                        )
                        if starts_required:
                            negation_items += 1
                            if not has_negation(ne_item):
                                errors.append(
                                    f"{case_id}: missing negation in history_ne[{index}] "
                                    f"for {en_item!r} -> {ne_item!r}"
                                )
                        elif has_internal_negation and not has_negation(ne_item):
                            errors.append(
                                f"{case_id}: possible missing negation in history_ne[{index}] "
                                f"for {en_item!r} -> {ne_item!r}"
                            )

                    # Raw Latin-script token audit.
                    bad_tokens = sorted(
                        {
                            token
                            for token in token_re.findall(ne_item)
                            if token not in ALLOWED_ABBREVIATIONS
                        }
                    )
                    if bad_tokens:
                        warnings.append(
                            f"{case_id}: untranslated Latin token(s) {bad_tokens} in "
                            f"{ne_key}[{index}]: {ne_item!r}"
                        )

    print(f"Specialty files scanned: {len(files)}")
    print(f"Phase <= 1 cases checked: {phase1_count}")
    print(f"History bullets checked: {history_items}")
    print(f"English 'No '/'Not ' bullets checked for negation: {negation_items}")
    print(f"Errors: {len(errors)}")
    print(f"Warnings: {len(warnings)}")
    if errors:
        print("\nERRORS:")
        for item in errors[:100]:
            print(f"  - {item}")
        if len(errors) > 100:
            print(f"  ... (+{len(errors) - 100} more)")
    if warnings:
        print("\nWARNINGS:")
        for item in warnings[:100]:
            print(f"  - {item}")
        if len(warnings) > 100:
            print(f"  ... (+{len(warnings) - 100} more)")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
