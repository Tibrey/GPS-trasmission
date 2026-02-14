# Electrical Line Inventory Transmission & GPS Tracking System

Full-stack system for managing and tracking materials used in an 11KV Line Extension Project: pole-based electrical transmission tracking, inventory lifecycle, cost calculation, and GPS movement logging.

## Tech Stack

- **Frontend:** Next.js (App Router), React, Tailwind CSS, Axios, Leaflet, JWT (HttpOnly cookies)
- **Backend:** FastAPI, SQLAlchemy, PostgreSQL, Alembic, Pydantic, JWT, Passlib (bcrypt), role-based access

## Roles

| Role         | View | Create | Update | Delete | Verify | Update GPS |
|-------------|------|--------|--------|--------|--------|------------|
| NORMAL_USER | Yes  | No     | No     | No     | No     | No         |
| ENGINEERING | Yes  | No     | No     | No     | Yes    | No         |
| ADMIN       | Yes  | Yes    | Yes    | Yes    | No     | Yes        |

## Quick Start (local)

### 1. Environment

Copy env examples and set secrets:

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env: set DATABASE_URL and JWT_SECRET_KEY

# Frontend
cp frontend/.env.example frontend/.env.local
# Edit frontend/.env.local: set NEXT_PUBLIC_API_URL (e.g. http://localhost:8000)
```

### 2. Database

Using PostgreSQL:

```bash
# Create DB (e.g. transmission_db)
createdb transmission_db

# Backend: install deps and run migrations
cd backend
pip install -r requirements.txt
alembic upgrade head
python run_seed.py
```

### 3. Run backend

```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 4. Run frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign in with seed users:

- **Admin:** `admin@example.com` / `Admin@123`
- **Engineering:** `engineering@example.com` / `Eng@123`
- **Normal user:** `user@example.com` / `User@123`

## Docker

All secrets and URLs should be set via environment (or `.env`); do not commit real secrets.

```bash
# Copy and edit .env for Docker (see below)
cp .env.example .env

# Run
docker compose up -d
```

Ensure `.env` (or environment) includes:

- `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
- `JWT_SECRET_KEY`
- `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:8000` for browser calls to backend)

- **Frontend:** [http://localhost:3000](http://localhost:3000)  
- **Backend API:** [http://localhost:8000](http://localhost:8000)  
- **API docs:** [http://localhost:8000/docs](http://localhost:8000/docs)

After first run with a fresh DB, run migrations and seed inside the backend container:

```bash
docker compose exec backend alembic upgrade head
docker compose exec backend python run_seed.py
```

## Seed data

Seed data is based on the **ABSTRACT OF COST** for *11 Kv line extension work at Manohara Planning, Kathmandu-32*:

- **Materials:** PSC pole (11m), 100 sq.mm covered conductor, pin insulator, disc insulator, channels, stay set, stay insulator, stay wire, nut-bolts (with quantities and unit rates).
- **Project:** One project with labour cost 262,409.40 Nrs.
- **Cost:** Material cost = sum(quantity × unit_rate); VAT = 13% of labour cost; Grand total = Material + Labour + VAT.

## API overview

- **Auth:** `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- **Dashboard:** `GET /dashboard/summary` (project name, material/labour cost, VAT, grand total)
- **Poles:** `GET /poles`, `POST /poles` (Admin)
- **Materials:** `GET /materials`, `POST /materials` (Admin)
- **Inventory:** `GET /inventory`, `POST /inventory`, `PUT /inventory/{id}`, `DELETE /inventory/{id}` (Admin)
- **Movement:** `GET /inventory/{id}/movement`, `POST /inventory/{id}/movement` (Admin for POST)
- **Verification:** `POST /inventory/{id}/verify` (Engineering)

JWT is stored in an **HttpOnly** cookie; send credentials with requests (e.g. `withCredentials: true` in Axios).

## Project layout

```
transmission_line/
├── backend/
│   ├── app/
│   │   ├── api/          # Auth, poles, materials, inventory, movement, verification, dashboard
│   │   ├── core/         # Security, dependencies (JWT, roles)
│   │   ├── models/       # User, Pole, Material, Project, Inventory, Movement, Verification
│   │   ├── schemas/      # Pydantic request/response
│   │   ├── seeds/        # Seed from ABSTRACT OF COST
│   │   ├── config.py
│   │   └── database.py
│   ├── alembic/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/app/
│   │   ├── context/      # AuthContext
│   │   ├── lib/          # api.js (axios + credentials)
│   │   ├── dashboard/    # Dashboard with cost, poles, inventory, role CTAs
│   │   ├── map/[id]/     # GPS map (Leaflet + movement history + polyline)
│   │   ├── AuthSystem.jsx
│   │   └── page.jsx      # Auth gate → redirect to dashboard
│   ├── package.json
│   ├── next.config.mjs
│   ├── Dockerfile
│   └── .env.example
├── docker-compose.yml
└── .env.example          # Optional: for Docker (POSTGRES_*, JWT_SECRET_KEY, NEXT_PUBLIC_API_URL)
```

## Security

- JWT in HttpOnly cookie; CORS and credentials configured.
- Passwords hashed with bcrypt; Pydantic validation on input.
- Role checks via FastAPI dependencies on protected routes.
