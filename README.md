# Club Budget & Finance Management System

## Team Members
- Siddhesh Bapat
- Shravan Athikinasetti
- Vaibhav Lokesh
- Rohan Magesh

## Project Overview
This project is a database-backed club funding management system with a FastAPI backend, PostgreSQL database, and React frontend. It supports managing users, clubs, memberships, funding requests, approvals, expenses, and categories through the application interface.

## Features
- Secure user authentication (signup, login, logout, password change)
- Admin-controlled user creation and role management
- Club and membership management
- Funding request submission and updates
- Approval workflow records
- Expense tracking
- Category management
- Reporting with aggregation and grouping

## Repository Structure
```
project-root/
├── README.md
├── docs/
├── db/
├── backend/
├── frontend/
├── reports/
├── roles/
```

## Setup Instructions

### Option 1: Run with Docker
1. From the repo root, run:
   - `docker compose up --build`
2. Access:
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:8000`

### Option 2: Run Services Manually
1. Start PostgreSQL and create a database matching `backend/.env`.
2. Apply schema and seed files from `db/schema.sql` and `db/seed.sql`.
3. Backend:
   - `cd backend`
   - `pip install -r requirements.txt`
   - `uvicorn main:app --reload --port 8000`
4. Frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev`

## Default Credentials (Seed Data)
- Admin:
  - Email: `avery.chen@university.edu`
  - Password: `Admin123!`
- Standard users:
  - Email: any seeded user from `db/seed.sql`
  - Password: `Password123!`

## Documentation
- Setup details, issues faced, and lessons learned: `docs/database-setup.md`

## Screenshots
Store UI screenshots in `docs/` and reference them here for the final submission.
