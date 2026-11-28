import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, mediaUrl } from '@/services/api';

describe('apiRequest', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('accepte une réponse 204 sans corps (suppression)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
    await expect(apiRequest('/admin/photos/1', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('renvoie le JSON des autres réponses réussies', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 3 }), { status: 200 })));
    await expect(apiRequest<{ id: number }>('/admin/events')).resolves.toEqual({ id: 3 });
  });
});

describe('mediaUrl', () => {
  it('laisse intacts les chemins qui ne sont pas des médias', () => {
    expect(mediaUrl('/images/hero/apiculteur-placeholder.svg')).toBe('/images/hero/apiculteur-placeholder.svg');
  });
});
