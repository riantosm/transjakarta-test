import { QueryClient } from "@tanstack/react-query";
import { STALE_TIME } from "@/constants/api";
import { ApiError } from "./api-client";

const MAX_RETRY_DELAY_MS = 8_000;

/** 4xx tidak diulang (kecuali 429); 429 menunggu sampai rate limit reset; lainnya backoff eksponensial. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError) {
    if (error.status === 429) return failureCount < 3;
    if (error.status >= 400 && error.status < 500) return false;
  }
  return failureCount < 2;
}

export function getRetryDelay(attempt: number, error: unknown): number {
  if (error instanceof ApiError && error.retryAfterSeconds) return error.retryAfterSeconds * 1000;
  return Math.min(1000 * 2 ** attempt, MAX_RETRY_DELAY_MS);
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME.vehicles,
        retry: shouldRetry,
        retryDelay: getRetryDelay,
        refetchOnWindowFocus: false,
      },
    },
  });
}
