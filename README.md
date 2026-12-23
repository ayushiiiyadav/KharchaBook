# KharchaBook 💸

**Your money, your drama.** A full-stack personal finance tracker built for students. Log expenses and pocket money, set savings goals, and watch a live mood gauge tell you whether you're thriving or heading into Maggi mode.

🔗 **Live demo:** [kharcha-book-eight.vercel.app](https://kharcha-book-eight.vercel.app)

> **Note on first load:** The backend runs on Render's free tier, which puts the server to sleep after 15 minutes of inactivity. If you're the first visitor in a while, the first request (login or signup) can take up to a minute while the server wakes up. After that, everything runs at normal speed.

---

## Features

- **Authentication:** signup and login with JWT-based sessions and hashed passwords
- **Expenses:** add, edit and delete entries across categories (food, travel, shopping, fun, subscriptions, other)
- **Income:** track pocket money entries with optional notes
- **Savings goals:** set a target and contribute toward it with live progress
- **Mood gauge:** an animated ring that reacts to your remaining balance (Thriving, Managing, Struggling, Broke)
- **Balance chart:** balance over time, with daily spent and added amounts in the tooltip
- **Insights page:** spending trends in one place
- **3D login scene:** an animated coin built with Three.js
- **Responsive dark UI** with smooth motion and Hinglish microcopy

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Animation and 3D | Framer Motion, Three.js, React Three Fiber |
| Charts and icons | Recharts, Lucide React |
| Backend | FastAPI (Python), SQLAlchemy |
| Auth | JWT (python-jose), passlib with bcrypt |
| Database | PostgreSQL on Neon (serverless) |
| Hosting | Vercel (frontend), Render (backend) |

## Architecture

```
┌────────────────┐        HTTPS         ┌────────────────┐        ┌──────────────┐
│  Next.js app   │ ───────────────────▶ │ FastAPI server │ ─────▶ │     Neon     │
│   (Vercel)     │ ◀─────────────────── │   (Render)     │ ◀───── │  PostgreSQL  │
└────────────────┘     JSON / REST      └────────────────┘        └──────────────┘
```

## Project Structure

```
KharchaBook/
├── backend/
│   ├── main.py            # FastAPI app, CORS, routes
│   ├── auth.py            # password hashing and JWT creation
│   ├── deps.py            # database session and current-user dependencies
│   ├── database.py        # SQLAlchemy engine and session setup
│   ├── models.py          # database models
│   ├── schemas.py         # Pydantic request/response schemas
│   └── requirements.txt
└── frontend/
    └── app/
        ├── components/    # chart, 3D scene, login modal, hero
        ├── dashboard/     # main dashboard page
        ├── insights/      # balance insights page
        ├── login/         # login page
        └── lib/api.ts     # API client
```

## Getting Started Locally

### Prerequisites

- Python 3.12 and Node.js 18 or newer
- A PostgreSQL database (a free [Neon](https://neon.tech) project works well)

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate    # macOS / Linux

pip install -r requirements.txt
```

Create `backend/.env`:

```
SQLALCHEMY_DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
SECRET_KEY=a_long_random_string
```

Generate a secret key with:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Start the server:

```bash
uvicorn main:app --reload
```

Interactive API docs are available at `http://localhost:8000/docs`.

### Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the dev server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Deployment

| Part | Platform | Notes |
|---|---|---|
| Frontend | Vercel | `NEXT_PUBLIC_API_URL` points to the Render backend |
| Backend | Render (free) | Root directory `backend`, start command `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Database | Neon | Connection string passed via `SQLALCHEMY_DATABASE_URL` |

- The backend refuses to start if `SQLALCHEMY_DATABASE_URL` is missing, so it can never silently fall back to a temporary local database.
- `pool_pre_ping` is enabled to handle Neon dropping idle connections.
- CORS allows local development and the production Vercel domain.
- Secrets live only in the Render and Vercel dashboards and are never committed.
- Free-tier backends sleep when idle, so the first request after a long gap can take up to a minute.

## Challenges and Learnings

- **Password hashing compatibility:** pinned `bcrypt` to a version that works with `passlib` after login failures in production.
- **CORS and environment config:** removed hardcoded localhost URLs and moved the API URL into an environment variable.
- **Hosting migration:** moved the backend from Railway to Render without touching the database, since data lives on Neon.
- **UI performance:** fixed a hover flicker on the mood gauge by separating the tilt effect from the card's event listeners.
- **Dependency security:** audited npm packages and upgraded Next.js to patch known vulnerabilities.

## Roadmap

- Monthly spending summary and category breakdown charts
- Recurring expenses and budgets per category
- Export to CSV

## License

This project is for portfolio and educational purposes.