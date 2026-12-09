import { Heart } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/60 bg-surface/40">
      <div className="container-page flex flex-col gap-2 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-1.5">
          Built with <Heart className="size-3.5 fill-primary text-primary" /> for movie
          discovery.
        </p>
        <p>CineScope MVP · Local movie data · No accounts yet</p>
      </div>
    </footer>
  );
}
