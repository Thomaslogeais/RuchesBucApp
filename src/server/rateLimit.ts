import type { Context } from 'hono';
import { eq } from 'drizzle-orm';
import { rateLimits } from '../db/schema';
import { getDb } from './db';
import { ApiError } from './errors';

async function hashKey(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Autorise au plus `limit` requêtes par fenêtre de `windowSeconds` pour une même adresse IP
 * (stockée sous forme d'empreinte, jamais en clair). Au-delà : 429.
 */
export async function enforceRateLimit<E extends { Bindings: Env }>(
  c: Context<E>,
  scope: string,
  limit: number,
  windowSeconds: number,
): Promise<void> {
  const ip = c.req.header('CF-Connecting-IP') ?? 'unknown';
  const key = await hashKey(`${scope}:${ip}`);
  const db = getDb(c.env);
  const now = Date.now();
  const current = await db.query.rateLimits.findFirst({ where: eq(rateLimits.key, key) });
  const windowExpired = !current || now - Date.parse(current.windowStart) >= windowSeconds * 1000;
  const count = windowExpired ? 1 : current.count + 1;
  const windowStart = windowExpired ? new Date(now).toISOString() : current.windowStart;
  await db
    .insert(rateLimits)
    .values({ key, windowStart, count })
    .onConflictDoUpdate({ target: rateLimits.key, set: { windowStart, count } });
  if (count > limit) {
    throw new ApiError(429, 'rate_limited', 'Trop de demandes. Patientez une minute avant de réessayer.');
  }
}
