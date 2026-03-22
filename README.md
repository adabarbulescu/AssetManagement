# AssetManagement

> Role-based platform for internal asset tracking, document association, and audit visibility.

![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-async-009688?style=flat-square&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)
![Auth](https://img.shields.io/badge/Auth-JWT%20%C2%B7%20RBAC-gray?style=flat-square)

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router v7, TanStack Query |
| UI | Tailwind CSS, custom component library |
| Backend | FastAPI, Python 3.12, SQLAlchemy 2.0 async |
| Auth | JWT (`python-jose` + `passlib/bcrypt`) |
| Database | PostgreSQL 16 |
| Migrations | Alembic |
| Containerization | Docker + Docker Compose |

---

## Features

- **JWT authentication** — token-based login with expiry handling
- **Role-based access control** — three permission tiers: `admin`, `manager`, and `viewer` with route-level enforcement
- **Asset management** — full CRUD with category, status, serial number, location, and assignee fields
- **Search & filtering** — keyword search, multi-field filtering, sorting, and pagination across all asset views
- **Immutable audit log** — append-only record of every create, update, delete, and login event
- **User management** — admin and manager roles can create, update, and remove user accounts
- **Demo seed** — one command populates sample users and assets for local testing

---

## Local Setup

### Prerequisites

- Python 3.12+
- Node.js 20+
- PostgreSQL 16

### 1. Clone and configure
```bash
git clone https://github.com/adabarbulescu/AssetManagement.git
cd AssetManagement
cp .env.example .env
# Edit .env with your PostgreSQL credentials if needed
```

> WSL users: use Linux-style paths (`/mnt/c/Users/…`) rather than Windows paths in `.env`.

### 2. Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate      # PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
alembic upgrade head
python seed.py
python -m uvicorn app.main:app --reload
```

| | URL |
|---|---|
| API root | `http://localhost:8000` |
| Swagger UI | `http://localhost:8000/docs` |

> If the process exits immediately, confirm PostgreSQL is running and `DATABASE_URL` in `.env` is correct. The API checks database connectivity on startup.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

| | URL |
|---|---|
| App | `http://localhost:5173` |

> On Windows PowerShell, use `npm.cmd` if the `npm` command is blocked by execution policy.

### Demo Accounts

| Email | Password | Role |
|---|---|---|
| admin@example.com | admin1234 | Admin |
| manager@example.com | manager1234 | Manager |
| viewer@example.com | viewer1234 | Viewer |

---

## Docker Setup
```bash
cp .env.docker.example .env.docker
docker compose --env-file .env.docker up --build
```

| Service | URL |
|---|---|
| Frontend | `http://localhost` |
| Backend API | `http://localhost:8000` |
| Swagger UI | `http://localhost:8000/docs` |
| PostgreSQL | `localhost:5432` |

Run migrations and seed data inside the running containers:
```bash
docker compose exec backend alembic upgrade head
docker compose exec backend python seed.py
```