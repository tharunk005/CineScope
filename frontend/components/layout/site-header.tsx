import { Bookmark, Clapperboard } from "lucide-react";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 glass-panel">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5"
          aria-label="CineScope home"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-[0_0_28px_rgb(155_244_90_/_25%)] transition-transform group-hover:-rotate-6">
            <Clapperboard className="size-5" strokeWidth={2.2} />
          </span>
          <span className="font-display text-2xl leading-none tracking-[0.18em]">
            CINESCOPE
          </span>
        </Link>

        <nav className="flex items-center gap-2 text-sm">
          <Link
            href="/"
            className="rounded-full px-4 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Movies
          </Link>
          <Link
            href="/#watchlist"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/80"
          >
            <Bookmark className="size-4" />
            Watchlist
          </Link>
        </nav>
      </div>
    </header>
  );
}
