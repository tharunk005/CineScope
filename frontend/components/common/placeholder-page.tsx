import { Construction } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export function PlaceholderPage({
  title,
  description,
  phase,
}: {
  title: string;
  description: string;
  phase: string;
}) {
  return (
    <main className="container-page flex flex-col items-center py-24 text-center">
      <span className="mb-6 grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Construction className="size-7" />
      </span>
      <Badge variant="outline" className="mb-4 border-primary/40 text-primary">
        {phase}
      </Badge>
      <h1 className="font-display text-5xl tracking-[0.1em] sm:text-6xl">{title}</h1>
      <p className="mt-4 max-w-xl text-muted-foreground">{description}</p>
    </main>
  );
}
