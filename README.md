# Learnova AI - Personalized Learning Ecosystem

Learnova AI is a hackathon-ready personalized learning platform built around a Digital Twin Student model. It combines an AI tutor, adaptive learning, notes and quiz generation, career mentoring, skill gap analysis, interview coaching, coding support, wellness signals, placement prediction, and role-based analytics.

## What is included

- React + Tailwind + Framer Motion frontend
- Flask backend with JWT-style bearer auth
- Demo-safe AI endpoints with deterministic fallback logic
- Digital Twin scoring and prediction services
- Department-wise academics for CSE, AIML, AIDS, IT, and Data Science
- Smart study material catalog with notes, videos, PYQs, MCQs, viva, assignments, labs, interview questions, and revision notes
- Coding practice hub for C, C++, Java, Python, and SQL
- Placement preparation for Google, Microsoft, Amazon, Infosys, TCS, Accenture, Wipro, and Cognizant
- Gamification with XP, streaks, badges, rewards, and leaderboard
- Student, faculty, and admin analytics surfaces
- MySQL schema and seed scripts with repository-backed fallback mode
- Responsive startup-style UI inspired by Duolingo, Coursera, Notion, and LinkedIn Learning

## Demo credentials

| Role | Email | Password |
| --- | --- | --- |
| Student | `student@learnova.ai` | `student123` |
| Faculty | `faculty@learnova.ai` | `faculty123` |
| Admin | `admin@learnova.ai` | `admin123` |

The frontend can run in offline demo mode if the Flask API is not running.

## Folder structure

```text
backend/
  app.py
  config.py
  requirements.txt
  routes/
  services/
  utils/
database/
  schema.sql
  seed.sql
frontend/
  package.json
  src/
    api/
    components/
    data/
    pages/
```

## Backend setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

API base URL: `http://localhost:5000/api`

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

Production build output:

```bash
cd frontend
npm run build
```

Build folder: `frontend/build`

To point the frontend at a different backend:

```bash
set VITE_API_BASE_URL=http://localhost:5000/api
```

## Database setup

Load the schema and demo data into MySQL:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

If the MySQL CLI is unavailable, load the database with Python:

```bash
python database/load_database.py
```

The Flask app uses MySQL when available and automatically falls back to seeded demo data when the database is unavailable.

## Core API map

| Area | Endpoint |
| --- | --- |
| Health | `GET /api/health` |
| Auth | `POST /api/auth/login`, `GET /api/auth/me` |
| Student dashboard | `GET /api/students/me/dashboard` |
| Digital Twin | `GET /api/students/me/twin` |
| Recommendations | `GET /api/students/me/recommendations` |
| Adaptive path | `GET /api/students/me/learning-path` |
| Academics | `GET /api/academics/overview`, `GET /api/academics/departments`, `GET /api/academics/subjects`, `GET /api/academics/materials?subject=Machine%20Learning` |
| Coding | `GET /api/coding/hub`, `GET /api/coding/challenges/<id>` |
| Placement | `GET /api/placement/prep`, `GET /api/placement/companies` |
| Gamification | `GET /api/gamification/profile` |
| Analytics | `GET /api/analytics/student`, `GET /api/analytics/learning`, `GET /api/analytics/faculty`, `GET /api/analytics/admin` |
| AI tutor | `POST /api/ai/tutor` |
| Doubt solver | `POST /api/ai/doubt-solver` |
| Notes | `POST /api/ai/notes`, `POST /api/ai/flashcards` |
| Quiz | `POST /api/ai/quiz` |
| Career | `POST /api/ai/career-mentor`, `POST /api/ai/skill-gap`, `POST /api/ai/resume-analyzer`, `POST /api/ai/interview` |
| Placement AI | `POST /api/ai/placement-predictor`, `POST /api/ai/interview-simulator` |
| Coding | `POST /api/ai/code-review` |
| Planning | `POST /api/ai/study-plan`, `POST /api/ai/project-ideas`, `POST /api/ai/hackathon-mentor` |
| Research | `POST /api/ai/research-summary` |
| AI artifacts | `GET /api/ai/artifacts` |

## AI integration points

The AI routes currently return deterministic demo responses, which keeps the app stable for hackathon judging. To connect Gemini or OpenAI, add provider calls inside `backend/services/ai_engine.py` and set:

```bash
AI_PROVIDER=gemini
GEMINI_API_KEY=your_key
```

or

```bash
AI_PROVIDER=openai
OPENAI_API_KEY=your_key
```

## Hackathon pitch

Learnova AI turns each student into a living Digital Twin that learns from attendance, quizzes, assignments, coding performance, study behavior, skill growth, wellness, and career goals. The platform predicts academic risk, recommends adaptive learning paths, prepares students for careers and placements, and gives faculty/admins real-time intervention analytics.
