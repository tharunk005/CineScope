"use client";

import { Bookmark, Check, RefreshCw, Search, Star } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { apiFetch } from "@/lib/api";
import { getClientId } from "@/lib/client-id";
import type { Movie, WatchlistItem } from "@/types/movie";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("All");

  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [watchlistError, setWatchlistError] = useState<string | null>(null);
  const clientIdRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadWatchlist() {
      let clientId: string;
      try {
        clientId = getClientId();
      } catch {
        if (!cancelled) {
          setWatchlistError("This browser is blocking local storage.");
        }
        return;
      }

      clientIdRef.current = clientId;

      try {
        const data = await apiFetch<WatchlistItem[]>("/watchlist", {
          headers: { "X-Client-Id": clientId },
        });
        if (!cancelled) {
          setWatchlist(data.map((item) => item.movie.id));
          setWatchlistError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setWatchlistError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load the watchlist.",
          );
        }
      }
    }

    void loadWatchlist();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadMovies() {
      try {
        const data = await apiFetch<Movie[]>("/movies");
        if (!cancelled) {
          setMovies(data);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not reach the movie API.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadMovies();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function retry() {
    setLoading(true);
    setError(null);
    setReloadKey((value) => value + 1);
  }

  const genres = useMemo(
    () => ["All", ...Array.from(new Set(movies.flatMap((movie) => movie.genres))).sort()],
    [movies],
  );

  const filteredMovies = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return movies.filter((movie) => {
      const matchesSearch = movie.title.toLowerCase().includes(normalizedQuery);
      const matchesGenre = genre === "All" || movie.genres.includes(genre);
      return matchesSearch && matchesGenre;
    });
  }, [movies, query, genre]);

  const savedMovies = movies.filter((movie) => watchlist.includes(movie.id));

  async function toggleWatchlist(id: string) {
    const clientId = clientIdRef.current;
    if (!clientId) {
      return;
    }

    const wasSaved = watchlist.includes(id);
    setWatchlistError(null);
    setWatchlist((current) =>
      wasSaved ? current.filter((item) => item !== id) : [...current, id],
    );

    try {
      await apiFetch(`/watchlist/${id}`, {
        method: wasSaved ? "DELETE" : "POST",
        headers: { "X-Client-Id": clientId },
      });
    } catch (updateError) {
      // Put the optimistic update back if the request failed.
      setWatchlist((current) =>
        wasSaved
          ? current.includes(id)
            ? current
            : [...current, id]
          : current.filter((item) => item !== id),
      );
      setWatchlistError(
        updateError instanceof Error
          ? updateError.message
          : "Could not update the watchlist.",
      );
    }
  }

  return (
    <main className="container-page py-10 sm:py-14">
      <section className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">
          Full-stack MVP
        </p>
        <h1 className="mt-4 font-display text-6xl leading-[0.9] tracking-[0.12em] sm:text-8xl">
          FIND A MOVIE.
          <span className="block text-primary">SAVE IT.</span>
        </h1>
        <p className="mt-5 text-balance text-muted-foreground">
          Next.js frontend, FastAPI backend, and a SQLite-backed watchlist. Search
          movies, filter by genre, and save picks through the API.
        </p>
      </section>

      <section className="mt-10 rounded-2xl border border-border/70 bg-card/70 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by movie title..."
              className="h-11 w-full rounded-lg border border-border bg-surface px-10 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
              aria-label="Search movies by title"
            />
          </div>

          <select
            value={genre}
            onChange={(event) => setGenre(event.target.value)}
            className="h-11 rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-primary"
            aria-label="Filter by genre"
          >
            {genres.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All genres" : item}
              </option>
            ))}
          </select>

          <div className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 text-sm font-medium text-primary">
            <Bookmark className="size-4" />
            {watchlist.length} saved
          </div>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          {loading
            ? "Loading movies from FastAPI..."
            : `Showing ${filteredMovies.length} of ${movies.length} movies`}
        </p>

        {watchlistError ? (
          <p className="mt-2 text-xs text-destructive">{watchlistError}</p>
        ) : null}
      </section>

      <section className="mt-8">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="h-96 animate-pulse rounded-2xl border border-border/70 bg-card"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-8 text-center">
            <p className="font-display text-3xl tracking-widest">API OFFLINE</p>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
              {error}
            </p>
            <p className="mx-auto mt-2 max-w-lg text-xs text-muted-foreground">
              Start the backend with{" "}
              <code className="rounded bg-surface px-1.5 py-0.5">
                uvicorn app.main:app --reload --port 8000
              </code>{" "}
              and make sure <code>NEXT_PUBLIC_API_URL</code> points to it.
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium hover:border-primary/40 hover:text-primary"
            >
              <RefreshCw className="size-4" /> Try again
            </button>
          </div>
        ) : filteredMovies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="font-display text-3xl tracking-widest">NO MATCHES</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Try a different title or genre.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredMovies.map((movie) => {
              const saved = watchlist.includes(movie.id);

              return (
                <article
                  key={movie.id}
                  className="overflow-hidden rounded-2xl border border-border/70 bg-card"
                >
                  <div
                    className="flex h-48 flex-col justify-between p-4"
                    style={{ background: movie.poster }}
                  >
                    <span className="inline-flex w-fit items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
                      <Star className="size-3.5 fill-yellow-400 text-yellow-400" />
                      {movie.rating.toFixed(1)}
                    </span>
                    <div>
                      <h2 className="font-display text-3xl leading-none tracking-wider text-white drop-shadow">
                        {movie.title}
                      </h2>
                      <p className="mt-1 text-xs text-white/80">
                        {movie.year} · {movie.runtime} min
                      </p>
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap gap-1.5">
                      {movie.genres.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] text-muted-foreground"
                        >
                          {item}
                        </span>
                      ))}
                    </div>

                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {movie.description}
                    </p>

                    <button
                      type="button"
                      onClick={() => void toggleWatchlist(movie.id)}
                      className={cn(
                        "mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                        saved
                          ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/15"
                          : "border-border bg-surface hover:border-primary/40 hover:text-primary",
                      )}
                    >
                      {saved ? (
                        <>
                          <Check className="size-4" /> In watchlist
                        </>
                      ) : (
                        <>
                          <Bookmark className="size-4" /> Add to watchlist
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section id="watchlist" className="mt-16 scroll-mt-24">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">
              Your list
            </p>
            <h2 className="mt-2 font-display text-4xl tracking-widest">WATCHLIST</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Saved by the FastAPI backend
          </p>
        </div>

        {savedMovies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Nothing saved yet. Add a movie above and the backend will store it.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {savedMovies.map((movie) => (
              <div
                key={movie.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-card p-4"
              >
                <div>
                  <p className="font-medium">{movie.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {movie.year} · {movie.genres.join(", ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void toggleWatchlist(movie.id)}
                  className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-16 rounded-2xl border border-primary/25 bg-surface-elevated/60 p-6 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">
          Next step
        </p>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Run both servers, confirm the movie grid loads from the API, then save a
          movie and refresh the page. After that we can add a database or TMDB.
        </p>
      </section>
    </main>
  );
}
