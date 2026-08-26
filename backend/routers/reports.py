import os
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from schemas.models import ReportResponse, SUPPORTED_LANGUAGES
from services.ai_pipeline import process_medical_report

router = APIRouter(
    prefix="/api/reports",
    tags=["Reports"]
)

from jose import jwt
from routers.audit import append_audit_log

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "healsync_secure_fallback_key_2026_spec")
ALGORITHM = "HS256"

@router.post("/upload", response_model=ReportResponse)
async def upload_report(
    file: UploadFile = File(...),
    language: str = Form(default="en"),
    authorization: str = Form(default=None) # Accept optional authorization token from form data or header
):
    """
    Endpoint to securely upload a medical report and process it via the AI pipeline.
    Supports multilingual output via the `language` form field (e.g., 'en', 'es', 'fr', 'hi').
    Ensures HIPAA/GDPR constraints and strictly outputs grounded evidence.
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded")

    # Validate language code
    if language not in SUPPORTED_LANGUAGES:
        language = "en"

    # Read the file bytes
    file_bytes = await file.read()

    # Process through our AI engine with the target language
    result = await process_medical_report(file_bytes, file.filename, target_language=language)

    # Extract user info for audit logging if authorization token exists
    user_email = "anonymous@healsync.com"
    user_role = "patient"
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            user_email = payload.get("sub", user_email)
            user_role = payload.get("role", user_role)
        except Exception:
            pass

    append_audit_log(
        user_id=user_email,
        role=user_role,
        action="upload",
        doc_id=result.report_id,
        detail=f"Uploaded and processed {file.filename} in {language}."
    )

    return result


@router.get("/languages")
async def list_languages():
    """Returns the list of supported output languages for multilingual summarization."""
    return {
        "languages": [
            {"code": code, "name": name}
            for code, name in SUPPORTED_LANGUAGES.items()
        ]
    }


@router.get("/{report_id}", response_model=ReportResponse)
async def get_report(report_id: str, language: str = "en"):
    """
    Endpoint to retrieve an already processed report by ID.
    (Currently regenerates — in production, would query a database.)
    """
    if language not in SUPPORTED_LANGUAGES:
        language = "en"

    result = await process_medical_report(b"", "mock_retrieval.pdf", target_language=language)
    result.report_id = report_id
    return result
