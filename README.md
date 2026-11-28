# entitlements-system

An admin app for users, subscriptions and entitlements.

**Live demo:** <https://entitlements-system.vercel.app/>

> The demo's backend runs on a free tier that sleeps when idle, so the first load can take up to a minute. Its data resets to the seed data whenever it restarts.

- **backend/**: FastAPI with an in-memory database that is seeded on startup. Runs on port `8000`.
- **frontend/**: Next.js admin UI. Runs on port `3000` and proxies `/api/*` to the backend.

Once it's running, open <http://localhost:3000>. The API docs are at <http://localhost:8000/docs>.

> The database lives in memory, so every restart of the backend resets it to the seed data.

## Run with Docker

This needs [Docker](https://docs.docker.com/get-docker/), for example Docker Desktop. From the project root:

```bash
docker compose up --build
```

This builds and starts two containers, defined in `compose.yaml`:

- **backend**, which runs on port `8000`.
- **frontend**, which runs on port `3000` and proxies `/api/*` to `http://backend:8000`. It starts once the backend's health check passes.

Press `Ctrl+C` to stop, or run `docker compose down` to remove the containers.

## Run manually

You'll need:

- [uv](https://docs.astral.sh/uv/) for the backend. It installs the Python version the backend needs (3.15) for you.
- Node.js 22 or later, with npm.

Start the backend first in one terminal, then the frontend in a second terminal.

### 1. Backend

```bash
cd backend
uv sync
uv run fastapi dev app/main.py   # development, reloads on change
# or
uv run fastapi run app/main.py   # production
```

To run the tests:

```bash
uv run pytest
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                      # development, http://localhost:3000
# or
npm run build && npm run start   # production
```

By default the frontend proxies `/api/*` to `http://localhost:8000`, so the backend must be running there. To point it somewhere else, set `API_URL`. It is read when the frontend is built, so set it before `npm run build`:

```bash
API_URL=https://my-backend.example.com npm run build && npm run start
```

To run the tests (Vitest):

```bash
npm test             # run once
npm run test:watch   # re-run on change
```

If you change the backend's API, regenerate the frontend types while the backend is running:

```bash
npm run generate:api
```
