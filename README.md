# Student Management System (SMS)

A modern, enterprise-grade, feature-rich platform built for managing academic and administrative operations in an educational institution. It includes integrated modules for student profiles, course registrations, attendance tracking, fee collections, library logs, hostel allotments, and placement statistics, accompanied by an interactive **AI-driven Insights Panel** powered by Gemini and Groq.

---

## 🚀 Key Features

*   **📊 Comprehensive Dashboard**: Micro-analytics, live metrics, visual interactive charts (Attendance, Department Distribution, Fees, and Semester Performances).
*   **👤 Student Profiles & Enrollment**: Unified student record management with searchable data tables, modals, and customizable inputs.
*   **📅 Interactive Attendance Module**: Real-time tracking and monitoring of student attendance records.
*   **💰 Financial & Fee Tracker**: Manage and trace student tuition payments, pending fees, and transaction details.
*   **📚 Library & Resource System**: Log borrow/return transactions and manage available reference catalogs.
*   **🏢 Hostel & Room Allotment**: Organize room allocations and occupancy rates inside campus hostels.
*   **💼 Placement Hub**: Capture placement records, hiring statistics, and recruiter details.
*   **🤖 AI Insights Engine**: Smart student analytics and heuristic predictions utilizing the Gemini 1.5 Flash and Llama 3.3 models.
*   **✨ Sleek UI/UX**: Designed with dynamic glassmorphism aesthetics, dark mode support, smooth micro-animations, and fluid transitions.

---

## 🛠️ Tech Stack

### Frontend
*   **Core**: React (Vite SPA)
*   **Styling**: Tailwind CSS & Custom CSS
*   **Charts**: Recharts / Charting library
*   **HTTP client**: Axios

### Backend
*   **Framework**: FastAPI (Python)
*   **ORM**: SQLAlchemy (Async Engine)
*   **Database**: SQLite (local) / PostgreSQL (production ready)
*   **AI Integrations**: Gemini API (via HTTP) & Groq API (Llama 3.3 & Llama 3.1)

---

## 📁 Repository Structure

```text
SMS/
├── backend/               # FastAPI Backend Service
│   ├── app/               # Application Source Code
│   │   ├── api/           # API Routers (Auth, Students, Library, etc.)
│   │   ├── database/      # Database Sessions & Engine
│   │   ├── models/        # SQLAlchemy Database Models
│   │   ├── schemas/       # Pydantic Validation Schemas
│   │   └── services/      # Business Logic & AI Engines
│   ├── Dockerfile         # Docker container configuration
│   ├── main.py            # FastAPI Entrance Point
│   ├── requirements.txt   # Python Dependencies
│   └── seed_db.py         # Mock Data Populator
│
├── frontend/              # Vite React Frontend App
│   ├── src/               # React Source Code
│   │   ├── components/    # Reusable UI & Layout Components
│   │   ├── context/       # Auth, Theme, & WebSocket contexts
│   │   ├── pages/         # Dashboard, Students, Fees, Placement, etc.
│   │   ├── services/      # API wrappers (Gemini, Groq, App API)
│   │   └── utils/         # Helper functions
│   ├── package.json       # Node package manager configurations
│   └── tailwind.config.js # Styling setup
│
├── .gitignore             # Git ignored files & patterns
└── .env.example           # Environment template file
```

---

## ⚙️ Quick Start & Installation

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18+)
*   [Python](https://www.python.org/) (v3.10+)

---

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   *   **Windows**:
       ```powershell
       venv\Scripts\Activate.ps1
       ```
   *   **macOS/Linux**:
       ```bash
       source venv/bin/activate
       ```

4. Install the backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Seed the local SQLite database with comprehensive sample data:
   ```bash
   python seed_db.py
   ```

6. Start the FastAPI development server:
   ```bash
   uvicorn main:app --reload
   ```
   The backend will be running at `http://127.0.0.1:8000`.

---

### 2. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```

2. Install the frontend packages:
   ```bash
   npm install
   ```

3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   The frontend will be accessible at the address output by Vite (usually `http://localhost:5173`).

---

### 🔑 Environment Configurations

Copy the `.env.example` in the root folder to set up your environment keys securely.

**Frontend environment setup**:
Create a `.env` file in the `frontend/` directory:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key
```

**Backend environment setup**:
Create a `.env` file in the `backend/` directory or export it inside your operating system environment:
```env
GROQ_API_KEY=your_groq_api_key
```

---

## 🔒 Security Note
This repository uses **GitHub Push Protection**. API credentials and private keys are loaded dynamically via environment configurations (`.env`) and are ignored from version control using `.gitignore` to avoid key leaks.
