import { checkRateLimit, type RateLimitOptions } from "@/lib/rate-limit";
import { checkIetInMemoryRateLimit } from "@/lib/iet/guardrails";

/**
 * Rate-limit wrapper for IET endpoints.
 * Checks an in-memory per-instance bucket first (fallback when REDIS_URL is not
 * set or DB is unreachable), then delegates to the Postgres-backed rate limiter.
 */
export async function checkIetRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
  options: RateLimitOptions = {}
): Promise<{ allowed: boolean; remainingSeconds: number }> {
  const mem = checkIetInMemoryRateLimit(key, limit, windowSeconds);
  if (!mem.allowed) {
    return { allowed: false, remainingSeconds: mem.remainingSeconds };
  }

  const db = await checkRateLimit(key, limit, windowSeconds, options);
  return {
    allowed: db.allowed,
    remainingSeconds: db.remainingSeconds,
  };
}
