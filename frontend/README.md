# GERMRS — Grounded Evidence-Based Medical Report Summarizer

> **AI-powered, explainable, multilingual medical report analysis for patients and healthcare professionals.**

Built with React 19 + TypeScript + Vite on the frontend, and FastAPI + NVIDIA NIM (LLaMA 3.1 70B) on the backend.

---

## ✨ Features

- 🔍 **AI Entity Extraction** — Diagnoses, medications, lab values, allergies, and follow-up instructions extracted from clinical text
- 🌍 **Multilingual Output** — Summaries generated in 12 languages: English, Spanish, French, German, Hindi, Arabic, Chinese, Portuguese, Japanese, Urdu, Russian, Italian
- 💡 **Explainable AI (XAI)** — Every claim is grounded in source evidence with confidence scores
- 🔬 **Lab Value Flagging** — Abnormal results highlighted in red with reference ranges
- ⚠️ **Allergy Severity Badges** — Critical / Moderate / Low severity classification
- 📅 **Follow-Up Urgency** — Urgent / Soon / Routine categorization
- 🖱️ **Drag & Drop Upload** — PDF, PNG, JPG support up to 10 MB
- 🔒 **Privacy-First** — Data processed in-memory only; never stored or shared (HIPAA-compliant design)
- 🎨 **Premium Dark UI** — Glassmorphism, animated processing steps, confidence bars

---

## 🗂️ Project Structure

```
.
├── backend/                        # FastAPI backend
│   ├── .env                        # NVIDIA_API_KEY (not committed)
│   ├── main.py                     # FastAPI app entry point + CORS
│   ├── requirements.txt
│   ├── routers/
│   │   └── reports.py              # /api/reports/upload, /api/reports/languages
│   ├── schemas/
│   │   └── models.py               # Pydantic models + SUPPORTED_LANGUAGES
│   └── services/
│       └── ai_pipeline.py          # OCR → LLM extraction → multilingual summaries
│
└── frontend/                       # React + Vite frontend
    ├── index.html
    ├── package.json
    ├── tailwind.config.js          # Extended design system
    ├── vite.config.ts
    └── src/
        ├── App.tsx                 # Root layout, language state, routing
        ├── index.css               # Design tokens, glassmorphism, animations
        └── components/
            ├── LanguageSelector.tsx  # Flag + language dropdown
            ├── ProcessingSteps.tsx   # Animated 5-stage pipeline indicator
            ├── SecureUpload.tsx      # Drag-and-drop upload with progress
            └── SummaryDashboard.tsx  # Full report dashboard
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- An [NVIDIA NIM API key](https://build.nvidia.com/)

### 1. Backend Setup

```bash
cd backend

# Create and activate a virtual environment (recommended)
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Add your NVIDIA API key to .env
echo NVIDIA_API_KEY="nvapi-YOUR_KEY_HERE" > .env

# Start the development server
uvicorn main:app --reload --port 8000
```

Backend will be available at: **http://127.0.0.1:8000**
Interactive API docs: **http://127.0.0.1:8000/docs**

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the Vite dev server
npm run dev
```

Frontend will be available at: **http://localhost:5173**

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/reports/upload` | Upload & analyze a medical report |
| `GET` | `/api/reports/languages` | List all supported output languages |
| `GET` | `/api/reports/{report_id}` | Retrieve a processed report by ID |

### Upload Request

`POST /api/reports/upload` — multipart/form-data

| Field | Type | Description |
|-------|------|-------------|
| `file` | File | PDF, PNG, or JPG medical report |
| `language` | string | Target language code (default: `en`) |

### Supported Languages

| Code | Language | Code | Language |
|------|----------|------|----------|
| `en` | English | `ar` | Arabic |
| `es` | Spanish | `zh` | Chinese |
| `fr` | French | `pt` | Portuguese |
| `de` | German | `ja` | Japanese |
| `hi` | Hindi | `ur` | Urdu |
| `ru` | Russian | `it` | Italian |

---

## 🧠 AI Pipeline

```
File Upload
    │
    ▼
OCR Extraction (mocked for MVP — real: Tesseract / AWS Textract)
    │
    ▼
NVIDIA NIM — LLaMA 3.1 70B Instruct
    ├── Entity Extraction (Diagnoses, Medications, Labs, Allergies, Follow-Up)
    ├── Patient-Friendly Summary (in target language)
    ├── Professional Clinical Summary (in target language)
    └── XAI Evidence Claims with confidence scores
    │
    ▼
Pydantic Validation → JSON Response
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend framework | React 19 + TypeScript |
| Build tool | Vite 8 |
| Styling | TailwindCSS 4 + Vanilla CSS |
| Icons | Lucide React |
| HTTP client | Axios |
| Backend framework | FastAPI |
| AI model | NVIDIA NIM — LLaMA 3.1 70B Instruct |
| Data validation | Pydantic v2 |
| ASGI server | Uvicorn |

---

## 🔐 Security & Privacy

- CORS strictly restricted to `http://localhost:5173` in development
- Files are read into memory and **never written to disk or stored**
- No database, no persistent storage — stateless by design
- All API keys stored in `.env` (excluded from version control via `.gitignore`)

---

## 📝 License

For academic and research use. Not intended for clinical deployment without proper medical validation.
