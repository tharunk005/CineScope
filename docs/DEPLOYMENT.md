# Deployment

This project is intentionally split into two deployable apps:

- `backend/` — FastAPI API
- `frontend/` — Next.js app

They can be deployed independently. The frontend reads the backend URL from
`NEXT_PUBLIC_API_URL`.

## Backend on Render

1. Push the repo to GitHub.
2. Create a new **Web Service** on Render.
3. Set **Root Directory** to `backend`.
4. Build command:

```text
pip install -r requirements.txt
```

5. Start command:

```text
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

6. Environment variables:

```text
ENVIRONMENT=production
DEBUG=false
JWT_SECRET_KEY=<generate-a-long-random-string>
CORS_ORIGINS=https://your-frontend.vercel.app
```

Keep Redis/TMDB values blank for this MVP.

### Database note

The default `DATABASE_URL` is SQLite, which is perfect for local development but
usually **not durable** on free hosting because the filesystem resets on redeploy.
For production, create a free PostgreSQL database (Render, Neon, or Supabase) and set:

```text
DATABASE_URL=postgresql+asyncpg://USER:PASSWORD@HOST:5432/DATABASE
```

`asyncpg` is already in `requirements.txt`. The app creates its tables on startup for
this MVP.

## Frontend on Vercel

1. Import the same repo into Vercel.
2. Set **Root Directory** to `frontend`.
3. Add environment variable:

```text
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
```

4. Deploy.

## CORS checklist

The browser calls the backend directly, so `CORS_ORIGINS` must exactly match the
frontend origin:

- Local: `http://localhost:3000,http://127.0.0.1:3000`
- Production: `https://your-frontend.vercel.app`

If you change the frontend domain, update `CORS_ORIGINS` on the backend and redeploy it.

## Quick production test

Open:

```text
https://your-backend.onrender.com/api/movies
https://your-frontend.vercel.app
```

The frontend should show the movie grid. If it shows “API OFFLINE”, check
`NEXT_PUBLIC_API_URL` and `CORS_ORIGINS`.
