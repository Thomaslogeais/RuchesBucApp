import { exports } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';

describe('API : santé et adresses inconnues', () => {
  it('répond ok sur /api/health', async () => {
    const response = await exports.default.fetch('http://example.com/api/health');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
  });

  it('renvoie une erreur JSON pour une route /api inconnue', async () => {
    const response = await exports.default.fetch('http://example.com/api/nexiste-pas');
    expect(response.status).toBe(404);
    expect(response.headers.get('content-type')).toContain('application/json');
  });
});
