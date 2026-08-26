from pydantic import BaseModel, Field
from typing import List, Optional, Literal

# ─── Supported Languages ──────────────────────────────────────────────────────
SUPPORTED_LANGUAGES = {
    # International
    "en": "English",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "ar": "Arabic",
    "zh": "Chinese",
    "pt": "Portuguese",
    "ja": "Japanese",
    "ru": "Russian",
    "it": "Italian",
    # Indian Regional (spec §5)
    "hi": "Hindi",
    "te": "Telugu",
    "ta": "Tamil",
    "kn": "Kannada",
    "ml": "Malayalam",
    "ur": "Urdu",
}

INDIAN_LANGUAGES = {"hi", "te", "ta", "kn", "ml", "ur"}

# ─── Verification Severity ─────────────────────────────────────────────────────
VerificationSeverity = Literal["critical_reject", "flag", "low_confidence", "ok"]

# ─── Extracted Entity Models ──────────────────────────────────────────────────

class Diagnosis(BaseModel):
    diagnosis: str
    icd_10_code: Optional[str] = None
    confidence: int = Field(default=75, ge=0, le=100)
    source_location: str = "Clinical Note"
    evidence_text: str = ""

class Medication(BaseModel):
    drug_name: str
    strength: Optional[str] = None
    frequency: Optional[str] = None
    duration: Optional[str] = None
    route: Optional[str] = None
    confidence: int = Field(default=75, ge=0, le=100)
    source_location: str = "Clinical Note"
    evidence_text: str = ""

class LaboratoryValue(BaseModel):
    test_name: str
    result: str
    unit: Optional[str] = None
    reference_range: Optional[str] = None
    abnormal_flag: bool = False
    confidence: int = Field(default=75, ge=0, le=100)
    source_location: str = "Lab Report"
    evidence_text: str = ""

class Allergy(BaseModel):
    allergen: str
    reaction: Optional[str] = None
    severity: str = "Unknown"   # Critical / Moderate / Low / Unknown
    confidence: int = Field(default=75, ge=0, le=100)
    source_location: str = "Clinical Note"

class FollowUp(BaseModel):
    instruction: str
    date: Optional[str] = None
    urgency: str = "Routine"    # Urgent / Soon / Routine
    confidence: int = Field(default=75, ge=0, le=100)
    source_location: str = "Clinical Note"

class VitalSign(BaseModel):
    """Vital signs: BP, HR, Temperature, SpO2, Respiratory Rate"""
    name: str                       # e.g. "Blood Pressure"
    value: str                      # e.g. "158/98"
    unit: Optional[str] = None      # e.g. "mmHg"
    timestamp: Optional[str] = None
    abnormal_flag: bool = False
    normal_range: Optional[str] = None
    confidence: int = Field(default=75, ge=0, le=100)
    source_location: str = "Vitals Section"
    evidence_text: str = ""

class Procedure(BaseModel):
    """Clinical procedures performed"""
    procedure_name: str
    date: Optional[str] = None
    outcome: Optional[str] = None
    site: Optional[str] = None
    confidence: int = Field(default=75, ge=0, le=100)
    source_location: str = "Procedures Section"
    evidence_text: str = ""

class ProviderInfo(BaseModel):
    """Healthcare provider details"""
    name: Optional[str] = None
    specialty: Optional[str] = None
    license_number: Optional[str] = None
    institution: Optional[str] = None
    signature_verified: bool = False

class ExtractedEntities(BaseModel):
    diagnoses: List[Diagnosis] = []
    medications: List[Medication] = []
    laboratory_values: List[LaboratoryValue] = []
    allergies: List[Allergy] = []
    follow_up: List[FollowUp] = []
    vital_signs: List[VitalSign] = []
    procedures: List[Procedure] = []
    provider_info: Optional[ProviderInfo] = None

# ─── Verification Layer ───────────────────────────────────────────────────────

class VerificationFlag(BaseModel):
    """A single verification finding from the validation layer (Phase 4)"""
    flag_id: str
    severity: VerificationSeverity = "flag"
    category: str                   # "allergy_contradiction" | "dosage_exceeded" | "hallucination" | "low_confidence" | "abnormal_lab"
    title: str                      # Short human-readable title
    description: str                # Detailed explanation
    affected_entity: str            # Which entity triggered this flag
    evidence: Optional[str] = None  # Supporting text from document
    suggested_action: str = ""
    can_be_overridden: bool = True
    source_location: Optional[str] = None

# ─── Summary Models ───────────────────────────────────────────────────────────

class EvidenceClaim(BaseModel):
    claim: str
    evidence_entity_id: str = ""
    confidence: int = Field(default=75, ge=0, le=100)
    explanation: str = ""

class PatientFriendlySummary(BaseModel):
    content: str
    language: str = "en"
    claims_with_evidence: List[EvidenceClaim] = []

class ProfessionalSummary(BaseModel):
    content: str
    language: str = "en"
    clinical_assessment: str = ""
    evidence_coverage: str = "N/A"

class Summaries(BaseModel):
    patient_friendly: PatientFriendlySummary
    professional: ProfessionalSummary

# ─── Metadata ─────────────────────────────────────────────────────────────────

class Metadata(BaseModel):
    report_date: Optional[str] = None
    healthcare_provider: Optional[str] = None
    license_verification: str = "verified"  # verified | unverified | invalid
    document_type: str = "clinical_note"    # lab_report | prescription | clinical_note | imaging_report | discharge_summary
    processing_quality_score: int = Field(default=85, ge=0, le=100)
    target_language: str = "en"
    target_language_name: str = "English"
    is_indian_language: bool = False

# ─── Audit Log Entry ──────────────────────────────────────────────────────────

class AuditLogEntry(BaseModel):
    timestamp: str
    user_id: str = "anonymous"
    role: str = "patient"
    action: str              # upload | process | translate | validate | export | override
    document_id: str = ""
    result: str = "success"  # success | failure
    detail: str = ""

# ─── Top-Level Response ───────────────────────────────────────────────────────

class ReportResponse(BaseModel):
    report_id: str
    processing_timestamp: str
    extracted_entities: ExtractedEntities
    summaries: Summaries
    metadata: Metadata
    verification_flags: List[VerificationFlag] = []

# ─── Auth Models ──────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    email: str
    password: str
    role: Optional[str] = "patient"

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    username: str
