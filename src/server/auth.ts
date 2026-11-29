import type { Context, MiddlewareHandler } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { and, eq, lt } from 'drizzle-orm';
import { loginAttempts, sessions } from '../db/schema';
import { getDb } from './db';
import { ApiError } from './errors';

/**
 * Connexion par mot de passe partagé (exception documentée dans CLAUDE.md) :
 * - un mot de passe pour l'administration, un pour les adhérents, stockés comme secrets Wrangler ;
 * - comparaison en temps constant d'empreintes SHA-256 (rapide : pas de hachage coûteux, limite CPU respectée) ;
 * - verrouillage après plusieurs échecs, par adresse IP (stockée sous forme d'empreinte) ;
 * - session côté serveur (D1) dans un cookie HttpOnly, jeton CSRF pour toute écriture.
 */

export type Role = 'admin' | 'member';

interface RoleConfig {
  cookie: string;
  ttlHours: number;
  idleMinutes: number;
  password: (env: Env) => string;
  /** Longueur minimale : en dessous (ou secret absent), la connexion est désactivée. */
  minLength: number;
}

/**
 * Un secret non défini (avant `wrangler secret put`) vaut une chaîne vide : la connexion est alors refusée.
 * Espaces et retours à la ligne en début/fin ignorés (piège fréquent du copier-coller).
 */
function secret(value: string | undefined): string {
  return (value ?? '').trim();
}

const ROLES: Record<Role, RoleConfig> = {
  admin: { cookie: 'rdb_admin_session', ttlHours: 4, idleMinutes: 30, password: (env) => secret(env.ADMIN_PASSWORD), minLength: 16 },
  // Mot de passe choisi par l'association (non modifiable par nous) : minimum plus bas, compensé par le
  // verrouillage après 5 échecs ; l'espace adhérents ne donne accès qu'à des documents en lecture.
  member: { cookie: 'rdb_member_session', ttlHours: 12, idleMinutes: 60, password: (env) => secret(env.MEMBER_PASSWORD), minLength: 8 },
};

export const CSRF_HEADER = 'X-CSRF-Token';
const MAX_FAILURES = 5;
const LOCKOUT_MINUTES = 15;
const GENERIC_LOGIN_ERROR = 'Mot de passe incorrect ou accès temporairement bloqué.';

const encoder = new TextEncoder();

async function sha256(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

function toHex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function randomToken(): string {
  return toHex(crypto.getRandomValues(new Uint8Array(32)));
}

/** Compare deux chaînes en temps constant (empreintes de même longueur). */
async function safeEqual(a: string, b: string): Promise<boolean> {
  const [da, db] = await Promise.all([sha256(a), sha256(b)]);
  return crypto.subtle.timingSafeEqual(da, db);
}

/** Empreinte du mot de passe en vigueur : si le secret change, les anciennes sessions sont invalidées. */
async function passwordFingerprint(role: Role, password: string): Promise<string> {
  return toHex(await sha256(`fingerprint:${role}:${password}`)).slice(0, 32);
}

async function clientKey(c: Context): Promise<string> {
  // Adresse IP fournie par Cloudflare ; jamais stockée en clair
  const ip = c.req.header('CF-Connecting-IP') ?? 'unknown';
  return toHex(await sha256(`client:${ip}`)).slice(0, 64);
}

const nowIso = () => new Date().toISOString();
const inMinutes = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString();

async function checkLockout(env: Env, key: string): Promise<void> {
  const attempt = await getDb(env).query.loginAttempts.findFirst({ where: eq(loginAttempts.clientKey, key) });
  if (attempt?.lockedUntil && attempt.lockedUntil > nowIso()) {
    throw new ApiError(401, 'login_failed', GENERIC_LOGIN_ERROR);
  }
}

async function recordFailure(env: Env, key: string): Promise<void> {
  const db = getDb(env);
  const attempt = await db.query.loginAttempts.findFirst({ where: eq(loginAttempts.clientKey, key) });
  const failures = (attempt?.lockedUntil && attempt.lockedUntil <= nowIso() ? 0 : (attempt?.failures ?? 0)) + 1;
  const lockedUntil = failures >= MAX_FAILURES ? inMinutes(LOCKOUT_MINUTES) : null;
  await db
    .insert(loginAttempts)
    .values({ clientKey: key, failures, lockedUntil })
    .onConflictDoUpdate({ target: loginAttempts.clientKey, set: { failures, lockedUntil } });
}

export interface IssuedSession {
  csrfToken: string;
  expiresAt: string;
}

/** Vérifie le mot de passe, ouvre une session et pose le cookie. Erreur identique pour tout échec. */
export async function login(c: Context<{ Bindings: Env }>, role: Role, candidate: string): Promise<IssuedSession> {
  const config = ROLES[role];
  const expected = config.password(c.env);
  const key = await clientKey(c);
  await checkLockout(c.env, key);
  // Un mot de passe trop court (ou absent) désactive la connexion : jamais d'accès par défaut
  const valid = expected.length >= config.minLength && (await safeEqual(candidate.trim(), expected));
  if (!valid) {
    await recordFailure(c.env, key);
    throw new ApiError(401, 'login_failed', GENERIC_LOGIN_ERROR);
  }

  const db = getDb(c.env);
  await db.delete(loginAttempts).where(eq(loginAttempts.clientKey, key));
  // Ménage : sessions expirées
  await db.delete(sessions).where(lt(sessions.expiresAt, nowIso()));

  const token = randomToken();
  const csrfToken = randomToken();
  const now = nowIso();
  const expiresAt = inMinutes(config.ttlHours * 60);
  await db.insert(sessions).values({
    tokenHash: toHex(await sha256(token)),
    role,
    csrfToken,
    passwordFingerprint: await passwordFingerprint(role, expected),
    createdAt: now,
    lastSeenAt: now,
    expiresAt,
  });

  setCookie(c, config.cookie, token, {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === 'https:',
    sameSite: 'Strict',
    path: '/api',
    maxAge: config.ttlHours * 3600,
  });
  return { csrfToken, expiresAt };
}

export interface ActiveSession {
  role: Role;
  csrfToken: string;
  expiresAt: string;
}

/** Session valide du rôle demandé, ou null (expirée, inactive trop longtemps, mot de passe changé…). */
export async function findSession<E extends { Bindings: Env }>(c: Context<E>, role: Role): Promise<ActiveSession | null> {
  const config = ROLES[role];
  const token = getCookie(c, config.cookie);
  if (!token) return null;
  const db = getDb(c.env);
  const tokenHash = toHex(await sha256(token));
  const session = await db.query.sessions.findFirst({
    where: and(eq(sessions.tokenHash, tokenHash), eq(sessions.role, role)),
  });
  if (!session) return null;

  const now = nowIso();
  const idleLimit = new Date(Date.parse(session.lastSeenAt) + config.idleMinutes * 60_000).toISOString();
  const currentFingerprint = await passwordFingerprint(role, config.password(c.env));
  if (session.expiresAt <= now || idleLimit <= now || session.passwordFingerprint !== currentFingerprint) {
    await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
    return null;
  }
  await db.update(sessions).set({ lastSeenAt: now }).where(eq(sessions.tokenHash, tokenHash));
  return { role, csrfToken: session.csrfToken, expiresAt: session.expiresAt };
}

/** Ferme la session (côté serveur) et supprime le cookie. */
export async function logout(c: Context<{ Bindings: Env }>, role: Role): Promise<void> {
  const config = ROLES[role];
  const token = getCookie(c, config.cookie);
  if (token) {
    await getDb(c.env)
      .delete(sessions)
      .where(eq(sessions.tokenHash, toHex(await sha256(token))));
  }
  deleteCookie(c, config.cookie, { path: '/api', secure: new URL(c.req.url).protocol === 'https:' });
}

type SessionVariables = { Bindings: Env; Variables: { session: ActiveSession } };

/** Exige une session du rôle donné. Une session adhérent n'ouvre jamais l'administration, et inversement. */
export function requireSession(role: Role): MiddlewareHandler<SessionVariables> {
  return async (c, next) => {
    const session = await findSession(c, role);
    if (!session) {
      const message = role === 'admin' ? 'Connexion administrateur requise.' : 'Connexion adhérent requise.';
      throw new ApiError(401, 'unauthenticated', message);
    }
    c.set('session', session);
    await next();
  };
}

/** Protection CSRF : toute écriture doit renvoyer le jeton reçu à la connexion. */
export const requireCsrf: MiddlewareHandler<SessionVariables> = async (c, next) => {
  if (c.req.method !== 'GET' && c.req.method !== 'HEAD') {
    const provided = c.req.header(CSRF_HEADER) ?? '';
    if (!provided || !(await safeEqual(provided, c.get('session').csrfToken))) {
      throw new ApiError(403, 'csrf_invalid', 'Requête refusée : jeton de sécurité invalide.');
    }
  }
  await next();
};
