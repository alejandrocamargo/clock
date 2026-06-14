# Running the Project

## Backend

```bash
cd backend

# First time only: create venv and install deps
uv venv --python 3.12
uv pip install -r requirements.txt

# Start the server
.venv/bin/uvicorn app.main:app --reload --port 8000
```

Verify it's running: open `http://localhost:8000/docs` — you'll see the Swagger UI with all 4 endpoints.

---

## Frontend

```bash
cd frontend

# First time only: install dependencies
npm install

# Start the dev server
npm run dev
# Opens at http://localhost:5173
```

The `vite.config.js` already has a proxy configured, so `/api/*` calls from the frontend are forwarded to `http://localhost:8000` automatically — no CORS issues in dev.

---

## Both at once (two terminals)

**Terminal 1 — Backend:**
```bash
cd backend && .venv/bin/uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```bash
cd frontend && npm run dev
```

Then open `http://localhost:5173` in a tablet-sized browser window (or DevTools → Responsive, iPad Air preset).

---

## Running tests

```bash
# Backend
cd backend && .venv/bin/python -m pytest

# Frontend
cd frontend && npm test

# Frontend with coverage
cd frontend && npm run test:coverage
```
