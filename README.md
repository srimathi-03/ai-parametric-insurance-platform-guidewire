# AI-Powered Parametric Insurance Platform for Gig Workers

This project simulates an end-to-end parametric insurance workflow for gig delivery workers:
`Worker registration -> Policy purchase -> Environmental disruption detection -> Automated claims -> Razorpay sandbox payout simulation`.

## Tech Stack

- Frontend: React.js (Vite) + Material UI
- Backend: Node.js + Express.js
- AI Risk Engine: Python (FastAPI)
- Database: MySQL
- External APIs: Weather API + Pollution API (pluggable; supports mock fallback)
- Payments: Razorpay Sandbox (order/payment creation; supports mock fallback)

## Folder Structure

- `frontend/` React app
- `backend/` Express API + background monitoring jobs
- `ai-risk-engine/` Python prediction service
- `infra/mysql/` MySQL schema

## Prerequisites

1. Node.js 18+ and npm
2. Python 3.10+
3. MySQL 8+
4. (Optional) API keys for Weather + Pollution + Razorpay sandbox

## Setup (Local)

### 1) Create MySQL database

```sql
CREATE DATABASE ai_parametric_insurance CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Then import schema:

```bash
mysql -u <USER> -p ai_parametric_insurance < infra/mysql/schema.sql
```

### 2) Configure environment variables

Copy examples:

- `backend/.env.example` -> `backend/.env`
- `frontend/.env.example` -> `frontend/.env`

If you don’t have real API keys, the system will run in mock mode (weather/pollution + Razorpay).

### 3) Install dependencies and run

From `ai-parametric-insurance-platform/`:

```bash
npm install
```

Then:

```bash
npm --prefix backend install
npm --prefix frontend install
```

Python dependencies:

```bash
pip install -r ai-risk-engine/requirements.txt
```

Run all services:

```bash
npm run dev
```

Suggested endpoints:

- Backend API: `http://localhost:4000/api`
- Frontend: `http://localhost:5173`
- Risk Engine: `http://localhost:5050/predict`

## Admin User

Because the admin account needs a password hash, use the one-time public bootstrap endpoint:

- `POST /api/admin/seed-public` (creates an admin using `ADMIN_EMAIL` + `ADMIN_PASSWORD` from `backend/.env`)

After the admin exists, you can use `GET/POST /api/admin/*` endpoints (admin protected).

