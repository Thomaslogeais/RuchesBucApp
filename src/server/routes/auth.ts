import { Hono } from 'hono';
import { z } from 'zod';
import { findSession, login, logout } from '../auth';
import { parseOrThrow } from '../errors';

/** Connexion admin (/api/admin/...) et adhérents (/api/auth/member/...) : mêmes adresses que l'ancienne API. */
export const authRoutes = new Hono<{ Bindings: Env }>();

const loginSchema = z.object({ password: z.string().min(1).max(256) }).strict();

async function readPassword(request: Request): Promise<string> {
  const body: unknown = await request.json().catch(() => null);
  return parseOrThrow(loginSchema, body).password;
}

// ─── Administration ─────────────────────────────────────────────────────────

authRoutes.post('/admin/login', async (c) => {
  const issued = await login(c, 'admin', await readPassword(c.req.raw));
  return c.json({ authenticated: true, csrf_token: issued.csrfToken });
});

authRoutes.post('/admin/logout', async (c) => {
  await logout(c, 'admin');
  return c.json({ authenticated: false, csrf_token: null });
});

authRoutes.get('/admin/session', async (c) => {
  c.header('Cache-Control', 'no-store');
  const session = await findSession(c, 'admin');
  if (!session) {
    return c.json({ error: { code: 'unauthenticated', message: 'Connexion administrateur requise.' } }, 401);
  }
  return c.json({ authenticated: true, csrf_token: session.csrfToken });
});

// ─── Espace adhérents ───────────────────────────────────────────────────────

authRoutes.post('/auth/member/login', async (c) => {
  const issued = await login(c, 'member', await readPassword(c.req.raw));
  return c.json({ authenticated: true, csrf_token: issued.csrfToken, expires_at: issued.expiresAt });
});

authRoutes.post('/auth/member/logout', async (c) => {
  await logout(c, 'member');
  return c.json({ authenticated: false, csrf_token: null, expires_at: null });
});

/** Sans session : 200 avec authenticated=false (le site affiche simplement la page de connexion). */
authRoutes.get('/auth/member/session', async (c) => {
  c.header('Cache-Control', 'no-store');
  const session = await findSession(c, 'member');
  if (!session) return c.json({ authenticated: false, csrf_token: null, expires_at: null });
  return c.json({ authenticated: true, csrf_token: session.csrfToken, expires_at: session.expiresAt });
});
