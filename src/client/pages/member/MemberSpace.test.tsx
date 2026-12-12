import { afterEach, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { App } from '@/App';

// Le routeur lit l'adresse à son chargement : elle est fixée avant l'import de App
vi.hoisted(() => {
  window.history.pushState({}, '', '/adherents/espace');
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('espace adhérents : planning commun en premier, puis actualités, ressources, galerie et boîte à idées', async () => {
  // Absents de jsdom, présents dans tous les navigateurs
  vi.stubGlobal('scrollTo', vi.fn());
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })));
  const event = { description: '', end_date: null, location: null, category: 'reunion', image_path: null };
  const doc = { description: null, category: 'documentation', type: 'pdf', is_available: true, external_url: null, file_size: '3 Mo', season: null };
  const routes: Record<string, unknown> = {
    '/api/auth/member/session': { authenticated: true, csrf_token: 'x', expires_at: null },
    '/api/private/member/events': [
      { ...event, id: 1, title: 'Fête de l’Abeille', start_date: '2099-05-30', visibility: 'public' },
      { ...event, id: 2, title: 'Réunion du bureau', start_date: '2099-01-10', visibility: 'members' },
    ],
    '/api/private/member/news': [
      { id: 1, title: 'Repas annuel', body: '', news_date: '2026-11-15', photos: [{ id: 7, alt: 'Le buffet', width: 8, height: 6 }] },
    ],
    '/api/private/member/resources': [
      { ...doc, id: 1, title: 'Cours 1', member_section: 'formations', season: '2026-2027' },
      { ...doc, id: 3, title: 'PV', member_section: 'comptes-rendus' },
      { ...doc, id: 4, title: 'Sans rubrique', member_section: null },
    ],
    '/api/private/member/albums': [
      { id: 5, title: 'Assemblée générale', description: '', album_date: '2026-03-01', season: null, category: 'reunion', photo_count: 2, cover_thumbnail_path: '/media/gallery/abc.jpg' },
    ],
  };
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) =>
      Promise.resolve(
        // Comme le vrai serveur : l'envoi d'une idée répond 204, sans corps
        url === '/api/private/member/suggestions'
          ? new Response(null, { status: 204 })
          : new Response(JSON.stringify(routes[url] ?? [])),
      ),
    ),
  );
  render(<App />);

  // Arrivée sur le planning commun : activités publiques et adhérents, ces dernières signalées
  expect(await screen.findByRole('heading', { name: 'Votre espace' })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeInTheDocument();
  expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  const menu = within(screen.getByRole('navigation', { name: 'Pages de l’espace adhérents' }));
  await waitFor(() => {
    expect(menu.getByRole('link', { name: 'Activités' })).toHaveAttribute('aria-current', 'page');
  });
  expect((await screen.findAllByText('Réunion du bureau')).length).toBeGreaterThan(0);
  expect(screen.getAllByText('Fête de l’Abeille').length).toBeGreaterThan(0);
  expect(screen.getAllByText('Adhérents').length).toBeGreaterThan(0);

  fireEvent.click(menu.getByRole('link', { name: 'Actualités' }));
  expect(await screen.findByText('Repas annuel')).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Le buffet' })).toHaveAttribute('src', '/api/private/member/news-photos/7');

  fireEvent.click(menu.getByRole('link', { name: 'Ressources' }));
  await screen.findByText('Cours 1');
  const section = (name: string) => within(screen.getByRole('region', { name }));
  expect(section('Supports de formation').getAllByText('Saison 2026-2027')).not.toHaveLength(0);
  expect(section('Comptes rendus').getByRole('link', { name: /Télécharger/ })).toHaveAttribute('href', '/api/private/member/documents/3');
  expect(section('Archives et ressources').getByText('Sans rubrique')).toBeInTheDocument();

  // Galerie : les images passent par l'API (session vérifiée), jamais par /media
  fireEvent.click(menu.getByRole('link', { name: 'Galerie' }));
  const album = await screen.findByRole('link', { name: /Assemblée générale/ });
  expect(album).toHaveAttribute('href', '/adherents/espace/galerie/5');
  expect(album.querySelector('img')).toHaveAttribute('src', '/api/private/member/media/gallery/abc.jpg');

  // Boîte à idées : envoi avec le jeton CSRF reçu à la vérification de session
  fireEvent.click(menu.getByRole('link', { name: 'Boîte à idées' }));
  fireEvent.change(await screen.findByLabelText('Votre idée'), { target: { value: 'Un atelier bougies' } });
  fireEvent.click(screen.getByRole('button', { name: 'Envoyer mon idée' }));
  expect(await screen.findByText('Merci ! Votre idée a bien été transmise.')).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(
    '/api/private/member/suggestions',
    expect.objectContaining({ method: 'POST', body: JSON.stringify({ message: 'Un atelier bougies', author: '' }) }),
  );
  const [, init] = vi.mocked(fetch).mock.calls.find(([url]) => url === '/api/private/member/suggestions') ?? [];
  expect(new Headers(init?.headers).get('X-CSRF-Token')).toBe('x');
});
