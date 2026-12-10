import { StrictMode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AdherentsPage } from '@/pages/AdherentsPage';
import { MemberSpaceLayout } from '@/pages/member/MemberSpaceLayout';

afterEach(() => {
  vi.unstubAllGlobals();
});

/** Réponse différée qui respecte l'annulation, comme un vrai navigateur. */
function fakeFetch(url: string, init?: RequestInit): Promise<Response> {
  const body = url.endsWith('/session') ? { authenticated: true, csrf_token: 'x', expires_at: null } : [];
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      resolve(new Response(JSON.stringify(body)));
    }, 10);
    init?.signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Annulé', 'AbortError'));
    });
  });
}

it('une requête annulée n’est pas prise pour une déconnexion (pas de boucle entre les deux pages)', async () => {
  const fetchMock = vi.fn(fakeFetch);
  vi.stubGlobal('fetch', fetchMock);
  render(
    <StrictMode>
      <MemoryRouter initialEntries={['/adherents']}>
        <Routes>
          <Route path="/adherents" element={<AdherentsPage />} />
          <Route path="/adherents/espace" element={<MemberSpaceLayout />} />
        </Routes>
      </MemoryRouter>
    </StrictMode>,
  );
  expect(await screen.findByRole('heading', { name: 'Votre espace' })).toBeInTheDocument();
  await new Promise((resolve) => setTimeout(resolve, 300));

  // Deux pages montées deux fois par StrictMode : quatre vérifications au plus
  const sessionCalls = fetchMock.mock.calls.filter(([url]) => url.endsWith('/session'));
  expect(sessionCalls.length).toBeLessThanOrEqual(4);
  expect(screen.getByRole('heading', { name: 'Votre espace' })).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
