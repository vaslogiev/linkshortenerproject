/**
 * Lightweight in-memory sliding-window rate limiter.
 *
 * Intentionally dependency-free: a Map of keys to request timestamps.
 * Stale entries are pruned periodically so memory stays bounded.
 *
 * NOTE: State lives in the process memory of a single server instance.
 * It resets on restart and is not shared across instances — fine for
 * basic abuse prevention, but not a substitute for a distributed
 * limiter (e.g. Redis) in a multi-instance deployment.
 */

export type RateLimitResult = {
  allowed: boolean;
  /** Seconds until the client may retry; 0 when allowed. */
  retryAfterSeconds: number;
};

export type RateLimiterOptions = {
  /** Maximum number of requests allowed within the window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
};

export type RateLimiter = {
  check: (key: string) => RateLimitResult;
};

export function createRateLimiter({
  limit,
  windowMs,
}: RateLimiterOptions): RateLimiter {
  const hits = new Map<string, number[]>();
  let lastSweep = Date.now();

  return {
    check(key: string): RateLimitResult {
      const now = Date.now();

      // Prune expired entries once per window to bound memory usage.
      if (now - lastSweep > windowMs) {
        for (const [entryKey, timestamps] of hits) {
          const active = timestamps.filter((t) => now - t < windowMs);
          if (active.length === 0) {
            hits.delete(entryKey);
          } else {
            hits.set(entryKey, active);
          }
        }
        lastSweep = now;
      }

      const timestamps = hits.get(key) ?? [];
      const active = timestamps.filter((t) => now - t < windowMs);

      if (active.length >= limit) {
        hits.set(key, active);
        const oldest = active[0];
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((oldest + windowMs - now) / 1000)
        );
        return { allowed: false, retryAfterSeconds };
      }

      active.push(now);
      hits.set(key, active);
      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}
