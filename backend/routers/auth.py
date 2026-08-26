import os
from datetime import datetime, timedelta
from typing import Optional, Dict
from fastapi import APIRouter, HTTPException, Depends, status
from jose import jwt, JWTError
from passlib.context import CryptContext
from schemas.models import LoginRequest, TokenResponse

router = APIRouter(prefix="/api/auth", tags=["authentication"])

# Cryptography config
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "healsync_secure_fallback_key_2026_spec")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

# Pre-seeded users database (in-memory mock for demo & spec alignment)
users_db: Dict[str, dict] = {
    "patient@healsync.com": {
        "email": "patient@healsync.com",
        "username": "Jane Doe",
        "hashed_password": pwd_context.hash("patient123"),
        "role": "patient"
    },
    "clinician@healsync.com": {
        "email": "clinician@healsync.com",
        "username": "Dr. Sarah Jenkins",
        "hashed_password": pwd_context.hash("clinician123"),
        "role": "clinician"
    },
    "admin@healsync.com": {
        "email": "admin@healsync.com",
        "username": "Admin Operations",
        "hashed_password": pwd_context.hash("admin123"),
        "role": "admin"
    }
}

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

@router.post("/register", response_model=TokenResponse)
async def register(req: LoginRequest):
    if req.email in users_db:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    hashed_pwd = pwd_context.hash(req.password)
    new_user = {
        "email": req.email,
        "username": req.email.split("@")[0].capitalize(),
        "hashed_password": hashed_pwd,
        "role": req.role or "patient"
    }
    
    users_db[req.email] = new_user
    
    access_token = create_access_token(
        data={"sub": req.email, "role": new_user["role"]}
    )
    return TokenResponse(
        access_token=access_token,
        role=new_user["role"],
        username=new_user["username"]
    )

@router.post("/login", response_model=TokenResponse)
async def login(req: LoginRequest):
    user = users_db.get(req.email)
    if not user or not pwd_context.verify(req.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(
        data={"sub": req.email, "role": user["role"]}
    )
    return TokenResponse(
        access_token=access_token,
        role=user["role"],
        username=user["username"]
    )
