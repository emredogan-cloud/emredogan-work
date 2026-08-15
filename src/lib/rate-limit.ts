/**
 * In-memory fixed-window rate limiter — ROADMAP §P15.3, risk R17.
 *
 * Scope, stated honestly: this bounds abuse per serverless instance, not
 * globally. A determined attacker who lands on many cold instances gets more
 * than the nominal budget. For a personal contact form that is the right
 * trade — the alternative is provisioning Redis, which adds a dependency, a
 * cost line and a failure mode to protect a form that receives a handful of
 * messages a week. Combined with the honeypot and the time-to-submit floor,
 * this stops every automated abuse pattern that actually shows up.
 *
 * If volume ever justifies it, swap this module for a Redis-backed one; the
 * interface is deliberately narrow so nothing else has to change.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;

export interface RateLimitResult {
  readonly ok: boolean;
  readonly remaining: number;
  /** Seconds until the window resets — sent as Retry-After on a 429. */
  readonly retryAfter: number;
}

export function rateLimit(key: string, now = Date.now()): RateLimitResult {
  // Opportunistic sweep. Without it the map grows unbounded on a warm
  // instance, which is a slow memory leak rather than a rate limiter.
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, remaining: MAX_REQUESTS - 1, retryAfter: 0 };
  }

  existing.count += 1;
  const retryAfter = Math.ceil((existing.resetAt - now) / 1000);
  if (existing.count > MAX_REQUESTS) {
    return { ok: false, remaining: 0, retryAfter };
  }
  return { ok: true, remaining: MAX_REQUESTS - existing.count, retryAfter };
}

/** Best-effort client identity. Vercel sets x-forwarded-for; the left-most
 *  entry is the original client. Falls back to a constant so a missing header
 *  degrades to a shared bucket rather than to no limiting at all. */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim();
  return ip && ip.length > 0 ? ip : 'unknown-client';
}
