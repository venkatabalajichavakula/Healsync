import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers.reports import router as reports_router
from routers.auth import router as auth_router
from routers.audit import router as audit_router

# Load environment variables (like NVIDIA_API_KEY) before starting the app
load_dotenv()

app = FastAPI(title="GERMRS API", version="1.0.0")

# Strict CORS for Phase 6 Security
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], # Strictly restricted to local Vite dev server
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(reports_router)
app.include_router(auth_router)
app.include_router(audit_router)

@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "GERMRS Backend is running."}

