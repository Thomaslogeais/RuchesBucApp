import { env } from 'cloudflare:workers';
import { beforeEach, describe, expect, it } from 'vitest';
import { resources, sessions } from '../../db/schema';
import { getDb } from '../db';
import { api, json, resetState } from '../test/helpers';

beforeEach(resetState);

const ADMIN = env.ADMIN_PASSWORD;
const MEMBER = env.MEMBER_PASSWORD;

function loginRequest(path: string, password: string, ip = '203.0.113.1') {
  return api(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
    body: JSON.stringify({ password }),
  });
}

/** Cookie de session à renvoyer, extrait de Set-Cookie. */
function cookieFrom(response: Response): string {
  const header = response.headers.get('set-cookie') ?? '';
  return header.split(';')[0] ?? '';
}

describe('connexion administrateur', () => {
  it('ouvre une session avec le bon mot de passe (cookie HttpOnly, Secure, SameSite=Strict)', async () => {
    const response = await loginRequest('/api/admin/login', ADMIN);
    expect(response.status).toBe(200);
    const body = await json<{ authenticated: boolean; csrf_token: string }>(response);
    expect(body.authenticated).toBe(true);
    expect(body.csrf_token).toMatch(/^[0-9a-f]{64}$/);

    const setCookie = response.headers.get('set-cookie') ?? '';
    expect(setCookie).toMatch(/rdb_admin_session=/);
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/Secure/i);
    expect(setCookie).toMatch(/SameSite=Strict/i);
    expect(setCookie).toMatch(/Path=\/api/);

    const session = await api('/api/admin/session', { headers: { Cookie: cookieFrom(response) } });
    expect(await json<{ csrf_token: string }>(session)).toEqual({ authenticated: true, csrf_token: body.csrf_token });
  });

  it('refuse un mauvais mot de passe avec un message générique', async () => {
    const response = await loginRequest('/api/admin/login', 'faux');
    expect(response.status).toBe(401);
    expect(await json<{ error: { code: string } }>(response)).toMatchObject({ error: { code: 'login_failed' } });
    expect(response.headers.get('set-cookie')).toBeNull();
  });

  it('bloque 15 minutes après 5 échecs, même avec le bon mot de passe, pour cette adresse IP seulement', async () => {
    for (let i = 0; i < 5; i += 1) await loginRequest('/api/admin/login', 'faux', '198.51.100.7');
    expect((await loginRequest('/api/admin/login', ADMIN, '198.51.100.7')).status).toBe(401);
    expect((await loginRequest('/api/admin/login', ADMIN, '198.51.100.8')).status).toBe(200);
  });

  it('sans session : 401 sur /api/admin/session', async () => {
    expect((await api('/api/admin/session')).status).toBe(401);
  });

  it('la déconnexion invalide la session côté serveur', async () => {
    const cookie = cookieFrom(await loginRequest('/api/admin/login', ADMIN));
    await api('/api/admin/logout', { method: 'POST', headers: { Cookie: cookie } });
    expect((await api('/api/admin/session', { headers: { Cookie: cookie } })).status).toBe(401);
  });

  it('une session ouverte avec un ancien mot de passe n’est plus valable', async () => {
    const cookie = cookieFrom(await loginRequest('/api/admin/login', ADMIN));
    // Simule un changement du secret : l'empreinte enregistrée ne correspond plus
    await getDb(env).update(sessions).set({ passwordFingerprint: 'ancien' });
    expect((await api('/api/admin/session', { headers: { Cookie: cookie } })).status).toBe(401);
  });
});

describe('espace adhérents', () => {
  it('session adhérent : n’ouvre jamais l’administration', async () => {
    const cookie = cookieFrom(await loginRequest('/api/auth/member/login', MEMBER));
    const member = await json<{ authenticated: boolean }>(
      await api('/api/auth/member/session', { headers: { Cookie: cookie } }),
    );
    expect(member.authenticated).toBe(true);
    expect((await api('/api/admin/session', { headers: { Cookie: cookie } })).status).toBe(401);
  });

  it('le mot de passe admin n’ouvre pas l’espace adhérents', async () => {
    expect((await loginRequest('/api/auth/member/login', ADMIN)).status).toBe(401);
    const cookie = cookieFrom(await loginRequest('/api/admin/login', ADMIN));
    const state = await json<{ authenticated: boolean }>(
      await api('/api/auth/member/session', { headers: { Cookie: cookie } }),
    );
    expect(state.authenticated).toBe(false);
  });

  it('liste et télécharge les documents réservés, uniquement connecté', async () => {
    const [reserved] = await getDb(env)
      .insert(resources)
      .values([
        { title: 'CR AG', category: 'documentation', type: 'pdf', filePath: 'cr.pdf', isAvailable: true, visibility: 'members' },
        { title: 'Brouillon', category: 'documentation', type: 'pdf', visibility: 'draft' },
      ])
      .returning();
    await env.FILES.put('private/cr.pdf', '%PDF-1.4 cr');

    expect((await api('/api/private/member/resources')).status).toBe(401);
    expect((await api(`/api/private/member/documents/${String(reserved?.id)}`)).status).toBe(401);

    const cookie = cookieFrom(await loginRequest('/api/auth/member/login', MEMBER));
    const list = await api('/api/private/member/resources', { headers: { Cookie: cookie } });
    expect(list.headers.get('cache-control')).toContain('no-store');
    expect((await json<{ title: string }[]>(list)).map((r) => r.title)).toEqual(['CR AG']);

    const file = await api(`/api/private/member/documents/${String(reserved?.id)}`, { headers: { Cookie: cookie } });
    expect(file.status).toBe(200);
    expect(await file.text()).toBe('%PDF-1.4 cr');

    // Vignette : refusée sans session, et aussi pour un brouillon
    await env.FILES.put('private/v.jpg', 'jpeg');
    await getDb(env).update(resources).set({ coverName: 'v.jpg' });
    const rows = await getDb(env).select().from(resources);
    for (const row of rows) {
      const url = `/api/private/member/covers/${String(row.id)}`;
      expect((await api(url)).status).toBe(401);
      const cover = await api(url, { headers: { Cookie: cookie } });
      expect(cover.status).toBe(row.visibility === 'draft' ? 404 : 200);
      await cover.arrayBuffer();
    }
  });
});

describe('mots de passe non configurés', () => {
  it('refusent la connexion proprement (401), sans erreur serveur', async () => {
    const { Hono } = await import('hono');
    const { authRoutes } = await import('./auth');
    const { errorResponse } = await import('../errors');
    const app = new Hono<{ Bindings: Env }>();
    app.onError((error, c) => errorResponse(c, error));
    app.route('/api', authRoutes);
    // Secrets absents : comme sur un Worker fraîchement déployé, avant `wrangler secret put`
    const withoutSecrets = { ...env, ADMIN_PASSWORD: undefined, MEMBER_PASSWORD: undefined } as unknown as Env;
    for (const path of ['/api/admin/login', '/api/auth/member/login']) {
      const response = await app.request(
        path,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: 'x'.repeat(20) }) },
        withoutSecrets,
      );
      expect(response.status).toBe(401);
    }
  });
});

describe('longueur minimale des mots de passe', () => {
  it('8 caractères suffisent ; en dessous, la connexion est désactivée', async () => {
    const { Hono } = await import('hono');
    const { authRoutes } = await import('./auth');
    const { errorResponse } = await import('../errors');
    const app = new Hono<{ Bindings: Env }>();
    app.onError((error, c) => errorResponse(c, error));
    app.route('/api', authRoutes);
    const shortSecrets = { ...env, ADMIN_PASSWORD: 'abcd1234', MEMBER_PASSWORD: 'abcd1234' } as Env;
    const tooShort = { ...env, ADMIN_PASSWORD: 'abc1234', MEMBER_PASSWORD: 'abc1234' } as Env;
    const loginWith = (path: string, ip: string, secrets = shortSecrets, password = 'abcd1234') =>
      app.request(
        path,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
          body: JSON.stringify({ password }),
        },
        secrets,
      );
    expect((await loginWith('/api/auth/member/login', '192.0.2.201')).status).toBe(200);
    expect((await loginWith('/api/admin/login', '192.0.2.202')).status).toBe(200);
    expect((await loginWith('/api/admin/login', '192.0.2.203', tooShort, 'abc1234')).status).toBe(401);
    expect((await loginWith('/api/auth/member/login', '192.0.2.204', tooShort, 'abc1234')).status).toBe(401);
  });
});

describe('espaces parasites', () => {
  it('ignore les espaces et retours à la ligne en début/fin du secret et de la saisie', async () => {
    const { Hono } = await import('hono');
    const { authRoutes } = await import('./auth');
    const { errorResponse } = await import('../errors');
    const app = new Hono<{ Bindings: Env }>();
    app.onError((error, c) => errorResponse(c, error));
    app.route('/api', authRoutes);
    const pasted = { ...env, ADMIN_PASSWORD: 'mot-de-passe-admin-long-123\r\n' } as Env;
    const response = await app.request(
      '/api/admin/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.210' },
        body: JSON.stringify({ password: ' mot-de-passe-admin-long-123 ' }),
      },
      pasted,
    );
    expect(response.status).toBe(200);
  });
});
