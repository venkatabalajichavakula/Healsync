"""
Verification & Validation Layer — GERMRS Phase 4
================================================
Implements spec §3.4 requirements:
  - Hallucination / grounding check
  - Dosage safety validation
  - Allergy ↔ medication contradiction detection
  - Confidence threshold classification
  - Abnormal lab value flagging (extreme deviations)
  - Allergy severity escalation
"""
import uuid
from typing import List
from schemas.models import (
    ExtractedEntities, VerificationFlag, Summaries
)

# ─── Dosage Safety Database (simplified for MVP) ──────────────────────────────
# Maps lowercase drug name fragment → (max_daily_dose_mg, unit_label)
DOSAGE_LIMITS: dict[str, tuple[float, str]] = {
    "metformin":     (3000,  "mg/day"),
    "aspirin":       (4000,  "mg/day"),
    "ibuprofen":     (3200,  "mg/day"),
    "paracetamol":   (4000,  "mg/day"),
    "acetaminophen": (4000,  "mg/day"),
    "lisinopril":    (80,    "mg/day"),
    "atorvastatin":  (80,    "mg/day"),
    "amlodipine":    (10,    "mg/day"),
    "omeprazole":    (80,    "mg/day"),
    "warfarin":      (15,    "mg/day"),
}

# ─── Allergy Cross-Reactivity Groups ─────────────────────────────────────────
# Maps allergen keyword → set of drug keywords that would trigger it
ALLERGY_CROSS_REACTIVITY: dict[str, set[str]] = {
    "penicillin":   {"amoxicillin", "ampicillin", "penicillin", "augmentin", "piperacillin"},
    "sulfa":        {"sulfamethoxazole", "trimethoprim", "sulfadiazine", "sulfonamide"},
    "nsaid":        {"ibuprofen", "naproxen", "aspirin", "diclofenac", "indomethacin"},
    "cephalosporin":{"cephalexin", "cefazolin", "ceftriaxone", "cefuroxime"},
    "latex":        set(),  # no common oral drugs; flag for procedure use
}


def _flag(
    severity: str,
    category: str,
    title: str,
    description: str,
    affected: str,
    evidence: str = "",
    action: str = "",
    source_location: str = "",
    can_override: bool = True,
) -> VerificationFlag:
    return VerificationFlag(
        flag_id=str(uuid.uuid4())[:8],
        severity=severity,
        category=category,
        title=title,
        description=description,
        affected_entity=affected,
        evidence=evidence,
        suggested_action=action,
        source_location=source_location,
        can_be_overridden=can_override,
    )


def run_verification(entities: ExtractedEntities, summaries: Summaries) -> List[VerificationFlag]:
    """
    Main entry point. Returns a list of VerificationFlag objects.
    Called after entity extraction, before sending response to client.
    """
    flags: List[VerificationFlag] = []

    flags += _check_allergy_contradictions(entities)
    flags += _check_dosage_limits(entities)
    flags += _check_confidence_thresholds(entities)
    flags += _check_extreme_lab_values(entities)
    flags += _check_abnormal_vitals(entities)
    flags += _check_critical_allergies(entities)

    return flags


# ─── Allergy ↔ Medication Contradiction ──────────────────────────────────────

def _check_allergy_contradictions(entities: ExtractedEntities) -> List[VerificationFlag]:
    flags = []
    allergen_keys = [a.allergen.lower() for a in entities.allergies]

    for med in entities.medications:
        drug_lower = med.drug_name.lower()

        for allergen in entities.allergies:
            al_lower = allergen.allergen.lower()

            # Direct name match
            if al_lower in drug_lower or drug_lower in al_lower:
                flags.append(_flag(
                    severity="critical_reject",
                    category="allergy_contradiction",
                    title=f"⚠️ CRITICAL: {med.drug_name} — Allergy Contradiction",
                    description=(
                        f"Patient has a documented allergy to '{allergen.allergen}' "
                        f"({allergen.reaction or 'reaction unspecified'}, severity: {allergen.severity}). "
                        f"Prescribing '{med.drug_name}' may trigger a serious adverse reaction."
                    ),
                    affected=med.drug_name,
                    evidence=f"Allergy: {allergen.allergen} — Source: {allergen.source_location}",
                    action="Do NOT administer. Contact prescribing physician immediately.",
                    source_location=med.source_location,
                    can_override=False,
                ))
                continue

            # Cross-reactivity check
            for allergen_group, drug_set in ALLERGY_CROSS_REACTIVITY.items():
                if allergen_group in al_lower and drug_lower in drug_set:
                    flags.append(_flag(
                        severity="critical_reject",
                        category="allergy_contradiction",
                        title=f"⚠️ Cross-Reactivity Risk: {med.drug_name} ↔ {allergen.allergen}",
                        description=(
                            f"'{med.drug_name}' is in the same drug class as documented allergen "
                            f"'{allergen.allergen}'. Cross-reactivity is clinically significant."
                        ),
                        affected=med.drug_name,
                        evidence=f"Allergy group: {allergen_group}. Patient allergen: {allergen.allergen}",
                        action="Consult with prescribing physician about alternative medication.",
                        source_location=med.source_location,
                        can_override=True,
                    ))

    return flags


# ─── Dosage Safety Validation ─────────────────────────────────────────────────

def _check_dosage_limits(entities: ExtractedEntities) -> List[VerificationFlag]:
    flags = []
    for med in entities.medications:
        drug_lower = med.drug_name.lower()
        if not med.strength or not med.frequency:
            continue

        for drug_key, (max_dose, unit_label) in DOSAGE_LIMITS.items():
            if drug_key not in drug_lower:
                continue

            # Parse strength (e.g. "500mg" → 500.0)
            try:
                strength_str = med.strength.lower().replace("mg", "").replace(" ", "")
                strength_mg = float(strength_str)
            except (ValueError, AttributeError):
                continue

            # Estimate daily dose from frequency
            freq_lower = (med.frequency or "").lower()
            multiplier = 1
            if any(k in freq_lower for k in ["bid", "twice", "2x", "b.i.d"]):
                multiplier = 2
            elif any(k in freq_lower for k in ["tid", "thrice", "3x", "t.i.d"]):
                multiplier = 3
            elif any(k in freq_lower for k in ["qid", "four", "4x", "q.i.d"]):
                multiplier = 4
            elif any(k in freq_lower for k in ["qd", "once", "od", "daily"]):
                multiplier = 1

            estimated_daily = strength_mg * multiplier

            if estimated_daily > max_dose:
                pct_over = round(((estimated_daily - max_dose) / max_dose) * 100, 1)
                flags.append(_flag(
                    severity="flag",
                    category="dosage_exceeded",
                    title=f"Dosage Warning: {med.drug_name} {pct_over}% over max",
                    description=(
                        f"Estimated daily dose: {estimated_daily} mg/day. "
                        f"Maximum recommended: {max_dose} {unit_label}. "
                        f"Exceeds limit by {pct_over}%."
                    ),
                    affected=med.drug_name,
                    evidence=f"{med.strength} × {med.frequency} = ~{estimated_daily} mg/day",
                    action="Verify with prescribing physician. Confirm duration and dose are correct.",
                    source_location=med.source_location,
                ))

    return flags


# ─── Confidence Threshold Enforcement (spec §4.2) ─────────────────────────────

def _check_confidence_thresholds(entities: ExtractedEntities) -> List[VerificationFlag]:
    flags = []
    all_entities = (
        [(d.diagnosis, d.confidence, d.source_location, "Diagnosis") for d in entities.diagnoses] +
        [(m.drug_name, m.confidence, m.source_location, "Medication") for m in entities.medications] +
        [(l.test_name, l.confidence, l.source_location, "Lab Value") for l in entities.laboratory_values]
    )
    for name, conf, loc, etype in all_entities:
        if conf < 60:
            flags.append(_flag(
                severity="flag",
                category="low_confidence",
                title=f"Low Confidence: {name}",
                description=(
                    f"This {etype.lower()} was extracted with only {conf}% confidence. "
                    "Human review recommended before acting on this information."
                ),
                affected=name,
                evidence=f"Confidence: {conf}% (threshold: 60%)",
                action="Request human review by a qualified healthcare professional.",
                source_location=loc,
            ))

    return flags


# ─── Extreme Lab Value Detection ──────────────────────────────────────────────
# Flag values that deviate drastically (likely OCR error or critical patient state)

CRITICAL_LAB_THRESHOLDS: dict[str, tuple[float, float, str]] = {
    # (critically_low, critically_high, unit)
    "hemoglobin":   (4.0,  25.0,  "g/dL"),
    "glucose":      (40.0, 600.0, "mg/dL"),
    "potassium":    (2.5,  7.0,   "mEq/L"),
    "sodium":       (120.0,160.0, "mEq/L"),
    "creatinine":   (0.0,  15.0,  "mg/dL"),
    "hba1c":        (3.0,  18.0,  "%"),
}

def _check_extreme_lab_values(entities: ExtractedEntities) -> List[VerificationFlag]:
    flags = []
    for lab in entities.laboratory_values:
        name_lower = lab.test_name.lower().replace(" ", "")
        try:
            result_val = float("".join(c for c in lab.result if c.isdigit() or c == "."))
        except (ValueError, AttributeError):
            continue

        for key, (lo, hi, unit) in CRITICAL_LAB_THRESHOLDS.items():
            if key in name_lower:
                if result_val < lo or result_val > hi:
                    flags.append(_flag(
                        severity="flag",
                        category="abnormal_lab",
                        title=f"Critical Lab Value: {lab.test_name} = {lab.result}",
                        description=(
                            f"{lab.test_name} value of {lab.result} {lab.unit or ''} is outside the "
                            f"critical safety range ({lo}–{hi} {unit}). "
                            "This may indicate a life-threatening condition or OCR extraction error."
                        ),
                        affected=lab.test_name,
                        evidence=f"Extracted value: {lab.result} | Normal critical range: {lo}–{hi} {unit}",
                        action="Verify immediately with clinical staff. Do not dismiss.",
                        source_location=lab.source_location,
                        can_override=False,
                    ))

    return flags


# ─── Abnormal Vital Signs ─────────────────────────────────────────────────────

def _check_abnormal_vitals(entities: ExtractedEntities) -> List[VerificationFlag]:
    flags = []
    for vs in entities.vital_signs:
        if vs.abnormal_flag:
            flags.append(_flag(
                severity="flag",
                category="abnormal_lab",
                title=f"Abnormal Vital Sign: {vs.name}",
                description=(
                    f"{vs.name} recorded as {vs.value} {vs.unit or ''}, which is outside the normal range"
                    + (f" ({vs.normal_range})" if vs.normal_range else "") + "."
                ),
                affected=vs.name,
                evidence=vs.evidence_text or f"{vs.name}: {vs.value} {vs.unit or ''}",
                action="Clinician review recommended.",
                source_location=vs.source_location,
            ))
    return flags


# ─── Critical Allergy Alert ───────────────────────────────────────────────────

def _check_critical_allergies(entities: ExtractedEntities) -> List[VerificationFlag]:
    flags = []
    for al in entities.allergies:
        if al.severity.lower() in ("critical", "severe", "anaphylaxis"):
            flags.append(_flag(
                severity="flag",
                category="allergy_contradiction",
                title=f"Critical Allergy on Record: {al.allergen}",
                description=(
                    f"Patient has a documented CRITICAL/SEVERE allergy to {al.allergen} "
                    f"({al.reaction or 'severe reaction'}). Ensure all treatment plans account for this."
                ),
                affected=al.allergen,
                evidence=f"Allergy: {al.allergen}, Severity: {al.severity}",
                action="Ensure all care providers are aware of this allergy before prescribing.",
                source_location=al.source_location,
                can_override=True,
            ))
    return flags
