# Development Plan

## Phase 1 — Foundation (current)

- [x] Monorepo structure (`frontend/`, `backend/`, `docs/`)
- [x] FastAPI app factory, config, error envelope, health endpoints
- [x] Next.js App Router, Tailwind/shadcn theme, base layout
- [x] `/api/*` proxy to FastAPI (same-origin cookies ready)
- [x] Docker Compose for PostgreSQL + Redis
- [ ] Verify services run locally (you do this)
- [ ] Commit baseline

## Phase 2 — TMDB integration + public UI

- [ ] TMDB client (`httpx`) with timeouts, error mapping, caching
- [ ] Pydantic schemas for TMDB responses
- [ ] Endpoints: trending, popular, search, detail, genres
- [ ] Home page with real movie rows
- [ ] Explore/search with filters + pagination
- [ ] Movie detail page
- [ ] TMDB attribution in footer
- [ ] Mocked `respx` tests for TMDB client

**Needs your TMDB API Read Access Token** to verify live data.

## Phase 3 — Database + migrations

- [ ] Alembic setup (async)
- [ ] Models: users, movies, genres, movie_genres, watchlist_entries, reviews,
      user_preferences, search_history
- [ ] Initial migration
- [ ] Genre seed (from TMDB genre list)

## Phase 4 — Authentication

- [ ] Password hashing (Argon2id / pwdlib)
- [ ] JWT access + refresh tokens
- [ ] httpOnly cookies + Bearer fallback
- [ ] Register / login / logout / refresh / me endpoints
- [ ] Frontend auth forms, protected routes, auth context

## Phase 5 — Watchlist + reviews

- [ ] Watchlist CRUD + watched status
- [ ] Reviews with 1-10 rating, one-per-user-per-movie
- [ ] Platform rating aggregation
- [ ] Movie detail: watchlist button + review form

## Phase 6 — Personalization + analytics

- [ ] Recommendation engine (genre/quality/recency/popularity signals)
- [ ] Cold-start fallback to trending/popular
- [ ] Search history tracking
- [ ] User stats dashboard

## Phase 7 — Testing + deployment

- [ ] pytest + pytest-asyncio + coverage
- [ ] Mock TMDB in tests
- [ ] Lint/type checks
- [ ] Deployment notes and production config
