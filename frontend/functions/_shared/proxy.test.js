// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { proxyToApi } from './proxy.js';

const env = { API_ORIGIN: 'https://api.example.org', PROXY_SHARED_SECRET: 'secret-de-test' };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('relais Cloudflare vers l’API', () => {
  it('transmet la requête avec le secret et l’IP réelle, en ignorant les en-têtes falsifiés', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response('{"ok":true}', { status: 200, headers: { 'Set-Cookie': 'rdb_admin_session=abc; Path=/api; HttpOnly' } }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const request = new Request('https://ruches.pages.dev/api/admin/login?x=1', {
      method: 'POST',
      body: '{"password":"p"}',
      headers: {
        'Content-Type': 'application/json',
        'CF-Connecting-IP': '203.0.113.7',
        'X-Proxy-Secret': 'tentative',
        'X-Client-IP': '1.2.3.4',
      },
    });
    const response = await proxyToApi({ request, env });

    const [target, init] = fetchMock.mock.calls[0];
    expect(String(target)).toBe('https://api.example.org/api/admin/login?x=1');
    expect(init.method).toBe('POST');
    expect(init.headers.get('X-Proxy-Secret')).toBe('secret-de-test');
    expect(init.headers.get('X-Client-IP')).toBe('203.0.113.7');
    expect(response.status).toBe(200);
    expect(response.headers.get('Set-Cookie')).toContain('rdb_admin_session=abc');
  });

  it('met en cache les images publiées', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('jpeg', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await proxyToApi({ request: new Request('https://ruches.pages.dev/media/gallery/a.jpg'), env });
    expect(fetchMock.mock.calls[0][1].cf.cacheEverything).toBe(true);
  });

  it('refuse de fonctionner sans configuration', async () => {
    const response = await proxyToApi({ request: new Request('https://ruches.pages.dev/api/health'), env: {} });
    expect(response.status).toBe(500);
  });

  it('répond 503 si l’API est injoignable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    const response = await proxyToApi({ request: new Request('https://ruches.pages.dev/api/events'), env });
    expect(response.status).toBe(503);
  });
});
