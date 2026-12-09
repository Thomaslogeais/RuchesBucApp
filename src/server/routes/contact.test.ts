import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, json, resetState } from '../test/helpers';
import { contactRoutes } from './contact';
import { errorResponse } from '../errors';
import { Hono } from 'hono';

beforeEach(resetState);
afterEach(() => {
  vi.restoreAllMocks();
});

const MESSAGE = {
  last_name: 'Dupont',
  first_name: 'Marie',
  email: 'marie@example.org',
  phone: '0612345678',
  subject: 'information',
  message: 'Bonjour, je voudrais des informations.',
  consent: true,
};

function post(path: string, body: unknown, ip = '192.0.2.10') {
  return api(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
    body: JSON.stringify(body),
  });
}

/** Application de test avec une configuration Resend complète (la clé de test est vide dans wrangler). */
function configuredApp() {
  const app = new Hono<{ Bindings: Env }>();
  app.onError((error, c) => errorResponse(c, error));
  app.route('/api', contactRoutes);
  const configured = { ...env, RESEND_API_KEY: 're_test', CONTACT_RECIPIENT_ADDRESS: 'asso@example.org, bureau@example.org' };
  return (path: string, body: unknown) =>
    app.request(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, configured);
}

describe('formulaires', () => {
  it('sans configuration : 503 explicite, jamais de faux succès', async () => {
    const response = await post('/api/contact', MESSAGE);
    expect(response.status).toBe(503);
    expect(await json<object>(response)).toMatchObject({ error: { code: 'email_not_configured' } });
  });

  it('refuse des données invalides (sans renvoyer les valeurs saisies)', async () => {
    const response = await post('/api/contact', { ...MESSAGE, email: 'pas-un-email', consent: false });
    expect(response.status).toBe(422);
    expect(JSON.stringify(await response.json())).not.toContain('pas-un-email');
    expect((await post('/api/contact/membership', { ...MESSAGE, subject: undefined })).status).toBe(422);
  });

  it('limite à 5 envois par minute et par adresse IP', async () => {
    for (let i = 0; i < 5; i += 1) await post('/api/contact', MESSAGE, '192.0.2.99');
    expect((await post('/api/contact', MESSAGE, '192.0.2.99')).status).toBe(429);
    expect((await post('/api/contact', MESSAGE, '192.0.2.100')).status).toBe(503);
  });

  it('configuré : envoie à l’association via Resend, avec réponse possible au visiteur', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{"id":"1"}', { status: 200 }));
    const response = await configuredApp()('/api/contact', MESSAGE);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'sent' });

    const [url, init] = fetchSpy.mock.calls[0] ?? [];
    expect(url).toBe('https://api.resend.com/emails');
    const payload = JSON.parse(init?.body as string) as Record<string, unknown>;
    expect(payload).toMatchObject({ to: ['asso@example.org', 'bureau@example.org'], reply_to: 'marie@example.org' });
    expect(String(payload.text)).toContain('Marie');
  });

  it('le formulaire d’adhésion part aux mêmes adresses que le formulaire de contact', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{"id":"2"}', { status: 200 }));
    const response = await configuredApp()('/api/contact/membership', {
      last_name: 'Dupont',
      first_name: 'Marie',
      address: '1 rue des Abeilles, Buc',
      email: 'marie@example.org',
      phone: '0612345678',
      message: 'Je souhaite adhérer à l’association.',
      consent: true,
    });
    expect(response.status).toBe(200);
    const payload = JSON.parse(fetchSpy.mock.calls[0]?.[1]?.body as string) as Record<string, unknown>;
    expect(payload.to).toEqual(['asso@example.org', 'bureau@example.org']);
  });

  it('configuré mais Resend en échec : 502', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 500 }));
    const response = await configuredApp()('/api/contact/membership', {
      last_name: 'Dupont',
      first_name: 'Marie',
      address: '1 rue des Abeilles, Buc',
      email: 'marie@example.org',
      phone: '0612345678',
      message: 'Je souhaite adhérer à l’association.',
      consent: true,
    });
    expect(response.status).toBe(502);
  });
});
