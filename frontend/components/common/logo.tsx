import { Clapperboard } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="CineScope home"
    >
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-[0_0_28px_rgb(155_244_90_/_25%)] transition-transform group-hover:-rotate-6">
        <Clapperboard className="size-5" strokeWidth={2.2} />
      </span>
      <span className="font-display text-2xl leading-none tracking-[0.18em]">
        CINESCOPE
      </span>
    </Link>
  );
}
