# Deployment Guide

## Local production build

Build the frontend:

```bash
cd frontend
npm install
npm run build
```

The production output is written to `frontend/build`.

Run the backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
set SECRET_KEY=replace-with-a-strong-secret
set CORS_ORIGINS=http://localhost:5173
python app.py
```

## MySQL

Create and seed the database:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

Set backend environment variables:

```bash
set MYSQL_HOST=localhost
set MYSQL_PORT=3306
set MYSQL_USER=root
set MYSQL_PASSWORD=your_password
set MYSQL_DATABASE=learnova_ai
```

## Suggested cloud deployment

1. Deploy the Flask backend to Render, Railway, Azure App Service, or AWS Elastic Beanstalk.
2. Deploy the React build to Vercel, Netlify, Azure Static Web Apps, or S3 + CloudFront.
3. Use PlanetScale, Aiven, Railway MySQL, Azure Database for MySQL, or Amazon RDS for MySQL.
4. Publish `frontend/build` as the static frontend artifact.
5. Set `VITE_API_BASE_URL` in the frontend host to the deployed backend API URL.
6. Set `CORS_ORIGINS` in the backend to the frontend production URL.
7. Replace the demo `SECRET_KEY` and connect real AI provider keys.

## Environment checklist

Backend:

```text
SECRET_KEY
JWT_EXPIRES_SECONDS
CORS_ORIGINS
MYSQL_HOST
MYSQL_PORT
MYSQL_USER
MYSQL_PASSWORD
MYSQL_DATABASE
AI_PROVIDER
OPENAI_API_KEY
GEMINI_API_KEY
```

Frontend:

```text
VITE_API_BASE_URL
```

## Production hardening

- Replace deterministic demo AI responses with provider-backed calls.
- Move password hashing to a strong adaptive algorithm such as bcrypt or Argon2.
- Store users and Digital Twin signals in MySQL instead of seeded Python data.
- Keep `DB_ENABLED=true` for production; use `DB_ENABLED=false` only for offline demos.
- Add refresh tokens, rate limiting, audit logs, and request validation.
- Add file upload scanning for PDF, PPT, image, and resume inputs.
- Add automated tests for scoring formulas and role-based access control.
