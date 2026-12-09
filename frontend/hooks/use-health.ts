import { useQuery } from "@tanstack/react-query";

import type { ReadinessResponse } from "@/types/api";

async function getReadiness(): Promise<ReadinessResponse> {
  const response = await fetch("/api/health/ready", { cache: "no-store" });
  return (await response.json()) as ReadinessResponse;
}

export function useReadiness() {
  return useQuery({
    queryKey: ["health", "ready"],
    queryFn: getReadiness,
    refetchInterval: 30_000,
    retry: 1,
  });
}
