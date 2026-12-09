"use client";

import { useReadiness } from "@/hooks/use-health";
import { cn } from "@/lib/utils";

export function HealthBadge({ className }: { className?: string }) {
  const { data, isLoading, isError } = useReadiness();

  const databaseReady = data?.checks.database === "ok";
  const label = isLoading
    ? "Checking services"
    : isError
      ? "API offline"
      : databaseReady
        ? "API + database connected"
        : "API up · database offline";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border/70 bg-surface/60 px-3 py-1.5 text-xs text-muted-foreground",
        className,
      )}
      title="Live status of the FastAPI service and PostgreSQL"
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          isError || (data && !databaseReady)
            ? "bg-amber-400"
            : "bg-primary shadow-[0_0_10px_var(--primary)]",
          isLoading && "animate-pulse",
        )}
      />
      {label}
    </span>
  );
}
