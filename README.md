# KharchaBook 💸

**Your money, your drama.** A full-stack personal finance tracker built for students — track expenses, income, and savings goals with a dark, neon-lime aesthetic and a bit of Hinglish attitude.

🔗 **Live demo:** [kharcha-book-eight.vercel.app](https://kharcha-book-eight.vercel.app)
> **Note on first load:** The backend runs on Render's free tier, which puts the server to sleep after 15 minutes of inactivity. If you're the first visitor in a while, the first request (login or signup) may take up to a minute while the server wakes up. After that, everything runs at normal speed.

---

## Overview

KharchaBook helps you track where your pocket money actually goes. Log expenses by category, add income, set savings goals, and watch a live "mood gauge" tell you whether you're THRIVING or heading into Maggi-mode broke.

## Features

- 🔐 Secure signup/login with JWT authentication
- 💸 Add, edit, and delete expenses across categories (food, travel, shopping, fun, subscriptions, and more)
- ➕ Track pocket money / income entries
- 🎯 Set and contribute toward savings goals with live progress tracking
- 📊 Balance-over-time chart with daily income/expense breakdown
- 😎 Animated mood gauge that reacts to your balance (Thriving → Managing → Struggling → Broke)
- 📈 Dedicated insights page with spending trends
- 🎨 3D animated login experience (Three.js coin animation) with a dark, neon-lime UI

## Tech Stack

**Frontend**
- Next.js (React, TypeScript)
- Tailwind CSS
- Framer Motion (animations)
- Three.js / React Three Fiber (3D login scene)
- Recharts (data visualization)

**Backend**
- FastAPI (Python)
- SQLAlchemy ORM
- PostgreSQL (Neon)
- JWT authentication (python-jose, passlib + bcrypt)

**Deployment**
- Frontend hosted on **Vercel**
- Backend hosted on **Railway**
- Database hosted on **Neon** (serverless Postgres)

## Architecture

```
┌─────────────────┐         HTTPS          ┌──────────────────┐         ┌─────────────┐
│   Next.js App    │ ─────────────────────▶ │   FastAPI Server  │ ──────▶ │  Neon        │
│   (Vercel)        │ ◀───────────────────── │   (Railway)        │ ◀────── │  PostgreSQL  │
└─────────────────┘        JSON / REST      └──────────────────┘         └─────────────┘
```

## Getting Started Locally

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate      # Windows
# source venv/bin/activate  # macOS/Linux

pip install -r requirements.txt
```

Create a `.env` file in `backend/` with:
```
SQLALCHEMY_DATABASE_URL=your_postgres_connection_string
SECRET_KEY=your_jwt_secret
```

Run the server:
```bash
uvicorn main:app --reload
```

API docs available at `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install
```

Create a `.env.local` file in `frontend/` with:
```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Run the dev server:
```bash
npm run dev
```

Visit `http://localhost:3000`

## Deployment Notes

- Backend runs on Render with a Postgres connection via Neon, using `pool_pre_ping=True` to handle Neon's connection recycling.
- CORS is configured to allow both local development and the production Vercel domain.
- Environment variables (`SQLALCHEMY_DATABASE_URL`, `SECRET_KEY`, `NEXT_PUBLIC_API_URL`) are set directly in Railway/Vercel dashboards and never committed to the repo.

## License

This project is for portfolio/educational purposes.
