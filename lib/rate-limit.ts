interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const MAX_STORE_SIZE = 5000;
const store = new Map<string, RateLimitEntry>();

export function isRateLimitDisabled(headers?: Headers): boolean {
  if (process.env.NODE_ENV !== 'production') {
    return true;
  }

  const vercelEnv = process.env.VERCEL_ENV?.toLowerCase();
  if (vercelEnv === 'preview' || vercelEnv === 'development') {
    return true;
  }

  if ((process.env.DEMO_MODE ?? '').toLowerCase() === 'true') {
    return true;
  }

  const appUrl = process.env.APP_URL ?? '';
  if (appUrl.includes('ais-dev') || appUrl.includes('ais-pre')) {
    return true;
  }

  const host = headers?.get('host') ?? '';
  if (
    host.includes('localhost') ||
    host.includes('127.0.0.1') ||
    host.includes('ais-dev') ||
    host.includes('ais-pre')
  ) {
    return true;
  }

  return false;
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) {
      return first;
    }
  }

  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) {
    return realIp;
  }

  return 'unknown';
}

export function checkRateLimit(
  key: string,
  limit = 10,
  windowMs = 10 * 60 * 1000,
  headers?: Headers
): { allowed: boolean; retryAfterSeconds: number } {
  if (isRateLimitDisabled(headers)) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const now = Date.now();

  if (store.size > MAX_STORE_SIZE) {
    for (const [entryKey, entry] of store.entries()) {
      if (entry.resetAt <= now) {
        store.delete(entryKey);
      }
    }
    if (store.size > MAX_STORE_SIZE) {
      store.clear();
    }
  }

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
