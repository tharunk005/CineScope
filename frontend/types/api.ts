export type HealthResponse = {
  status: string;
  service: string;
  environment: string;
  tmdb_configured: boolean;
};

export type ReadinessResponse = {
  status: "ok" | "degraded";
  checks: {
    database: "ok" | "unavailable";
  };
};

export type ApiErrorPayload = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};
