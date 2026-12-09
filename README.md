# CineScope — Simple Full-Stack MVP

A small movie platform with a **Next.js frontend**, a **FastAPI backend**, and a
simple **API integration**.

Current features:

- Movie catalog served by FastAPI at `GET /api/movies`
- Frontend fetches the catalog and shows movie cards
- Search by title and filter by genre
- Watchlist saved in SQLite through the FastAPI API
- Anonymous browser identity via `X-Client-Id`
- Separate deployment: frontend on Vercel, backend on Render/Railway

Not included yet: accounts, TMDB, reviews, recommendations. SQLite is the local
MVP database; for production persistence, switch `DATABASE_URL` to PostgreSQL.

## Project layout

```text
movie-platform/
├── backend/       FastAPI API
├── frontend/      Next.js app
├── docs/          Deployment and planning notes
└── docker-compose.yml
```

## Run locally

### 1. Backend

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Check:

- <http://localhost:8000/api/movies>
- <http://localhost:8000/docs>

### 2. Frontend

```powershell
cd frontend
npm run dev
```

Check: <http://localhost:3000>

The frontend reads `NEXT_PUBLIC_API_URL` from `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

## API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service health |
| GET | `/api/movies` | List movies; supports `q` and `genre` |
| GET | `/api/movies/{id}` | Get one movie |
| GET | `/api/watchlist` | Get the anonymous client's watchlist |
| POST | `/api/watchlist/{id}` | Add a movie to the watchlist |
| DELETE | `/api/watchlist/{id}` | Remove a movie from the watchlist |
| GET | `/docs` | Swagger UI |

Watchlist requests need an `X-Client-Id` header. The frontend creates one and stores
it in `localStorage`.

The local database file is `backend/cinescope.db`. Delete it to reset the watchlist.

## Test

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -q
```

```powershell
cd frontend
npm run lint
npm run build
```

## Deploy separately

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for Render + Vercel steps.

Short version:

- **Backend**: deploy `backend/` to Render; set `CORS_ORIGINS`.
- **Frontend**: deploy `frontend/` to Vercel; set `NEXT_PUBLIC_API_URL`.
