import os
from datetime import datetime
from typing import List
from fastapi import APIRouter, HTTPException, Depends, status, Header
from jose import jwt, JWTError
from schemas.models import AuditLogEntry

router = APIRouter(prefix="/api/audit", tags=["audit"])

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "healsync_secure_fallback_key_2026_spec")
ALGORITHM = "HS256"

# In-memory audit log db pre-seeded with some mock actions
audit_db: List[AuditLogEntry] = [
    AuditLogEntry(
        timestamp=datetime.utcnow().isoformat() + "Z",
        user_id="patient@healsync.com",
        role="patient",
        action="upload",
        document_id="doc-122",
        result="success",
        detail="Uploaded Annual Blood Panel 2023.pdf"
      ),
      AuditLogEntry(
        timestamp=datetime.utcnow().isoformat() + "Z",
        user_id="clinician@healsync.com",
        role="clinician",
        action="override",
        document_id="doc-122",
        result="success",
        detail="Approved override for CPT 80053 claim rationale provided."
      )
]

def get_current_user_role(authorization: str = Header(None)) -> tuple[str, str]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid token"
        )
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        role: str = payload.get("role")
        if email is None or role is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, 
                detail="Invalid token claims"
            )
        return email, role
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials"
        )

@router.get("", response_model=List[AuditLogEntry])
async def get_audit_logs(user_info: tuple[str, str] = Depends(get_current_user_role)):
    email, role = user_info
    # Only clinicians or admins can inspect the audits
    if role not in ("admin", "clinician"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: clinical audit logs are restricted to operations staff."
        )
    return audit_db

def append_audit_log(user_id: str, role: str, action: str, doc_id: str, detail: str, result: str = "success"):
    entry = AuditLogEntry(
        timestamp=datetime.utcnow().isoformat() + "Z",
        user_id=user_id,
        role=role,
        action=action,
        document_id=doc_id,
        result=result,
        detail=detail
    )
    audit_db.append(entry)
