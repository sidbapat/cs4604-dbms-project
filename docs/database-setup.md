## Database Connection and Setup

### Stack
- PostgreSQL 16
- FastAPI backend (`backend/`)
- React + Vite frontend (`frontend/`)
- Docker Compose (`docker-compose.yml`)

### Connection Flow
1. PostgreSQL runs as the `db` service.
2. Backend connects to PostgreSQL using environment variables (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`).
3. Frontend calls backend routes through the Vite `/api` proxy in development.

### Setup Steps
1. Start all services:
   - `docker compose up --build`
2. Database bootstraps from:
   - `db/schema.sql`
   - `db/seed.sql`
3. Open:
   - frontend: `http://localhost:5173`
   - backend: `http://localhost:8000`

### Issues Faced
- SQL schema and app routes were initially copied from an older phase with a different folder layout.
- `docker-compose.yml` originally referenced root-level SQL files, but this project keeps them in `db/`.
- Frontend dependency execution failed before local package installation (`vite: command not found`).

### Resolutions
- Updated compose volume mounts to use `db/schema.sql` and `db/seed.sql`.
- Added authentication tables/fields and protected API routes.
- Standardized backend and frontend into the required top-level repo structure.

### Lessons Learned
- Keeping a stable repo structure early prevents migration churn between phases.
- Route-level authentication and strict response shaping should be planned from the start.
- Aggregated report endpoints are easier to maintain when designed as dedicated read models.
