# TMDB Integration

CineScope uses [The Movie Database (TMDB)](https://www.themoviedb.org/) as the movie
catalog source.

## Getting credentials

1. Create a TMDB account.
2. In account settings, request an API key (developer use is fine for this project).
3. Copy the **API Read Access Token** (v4) — this is preferred over the v3 API key.

## Configuration

Add to `backend/.env`:

```env
TMDB_ACCESS_TOKEN=your_v4_read_access_token_here
```

The app detects configuration via `TMDB_ACCESS_TOKEN` or `TMDB_API_KEY`. Until one is
set, TMDB endpoints will return a clear "not configured" error rather than failing
mysteriously.

## How we use TMDB

- **Catalog source**: trending, popular, search, details, genres, credits.
- **Images**: `https://image.tmdb.org/t/p/{size}{path}` (we store paths, not full URLs).
- **Local storage**: we only persist movies a user interacts with (watchlist/review), so
  the local DB stays small and TMDB remains the source of truth.
- **Caching**: Redis (or in-memory fallback) caches TMDB responses to reduce rate-limit
  pressure. Planned TTLs: genres 24h, trending 10m, detail 1h, search 5m.

## Attribution

The UI must include: “This product uses the TMDB API but is not endorsed or certified by
TMDB.” (footer). Do not use the TMDB logo in a way that implies endorsement.

## Notes

- Never commit real tokens. `.env` is gitignored; only `.env.example` is tracked.
- Backend will call TMDB server-side only — tokens never reach the browser.
