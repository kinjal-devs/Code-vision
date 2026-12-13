# Local Development

Requirements: Node.js 20.19+, npm 10+, Python 3.12+, Docker Engine and Docker Compose.

1. Copy `.env.example` to `.env` and change the local-only password.
2. Start services: `docker compose up -d postgres redis`.
3. Install frontend dependencies: `npm install`.
4. Create a Python virtual environment in `.venv`.
5. Install backend dependencies: `pip install -r backend/requirements-dev.txt`.
6. Start API: `cd backend && uvicorn app.main:app --reload --port 8000`.
7. In another terminal, start frontend: `npm run dev`.

Frontend: http://localhost:5173 · API docs: http://localhost:8000/docs · Health: http://localhost:8000/api/health

Checks: `npm run typecheck`, `npm run build`, `npm test`, and from backend: `pytest`.
