import { afterEach, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { App } from '@/App';

// Le routeur lit l'adresse à son chargement : elle est fixée avant l'import de App
vi.hoisted(() => {
  window.history.pushState({}, '', '/adherents/espace');
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('l’espace adhérents garde le bandeau, le menu et le pied de page du site', async () => {
  // Absents de jsdom, présents dans tous les navigateurs
  vi.stubGlobal('scrollTo', vi.fn());
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })));
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      const doc = { description: null, category: 'documentation', type: 'pdf', is_available: true, external_url: null, file_size: '3 Mo', season: null };
      const body = url.endsWith('/session')
        ? { authenticated: true, csrf_token: 'x', expires_at: null }
        : url.endsWith('/news')
          ? [{ id: 1, title: 'Repas annuel', body: '', news_date: '2026-11-15', photos: [{ id: 7, alt: 'Le buffet', width: 8, height: 6 }] }]
          : url.endsWith('/resources')
            ? [
                { ...doc, id: 1, title: 'Cours 1', member_section: 'formations', season: '2026-2027' },
                { ...doc, id: 2, title: 'Essaimage', member_section: 'formations', type: 'video', is_available: false, external_url: 'https://youtu.be/x' },
                { ...doc, id: 3, title: 'PV', member_section: 'comptes-rendus' },
                { ...doc, id: 4, title: 'Sans rubrique', member_section: null },
              ]
            : [];
      return Promise.resolve(new Response(JSON.stringify(body)));
    }),
  );
  render(<App />);

  expect(await screen.findByRole('heading', { name: 'Votre espace' })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeInTheDocument();
  expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Se déconnecter' })).toBeInTheDocument();

  // Chaque contenu est rangé dans sa rubrique
  expect(await screen.findByText('Repas annuel')).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Le buffet' })).toHaveAttribute('src', '/api/private/member/news-photos/7');
  const section = (name: string) => within(screen.getByRole('region', { name }));
  expect(section('Supports de formation').getAllByText('Saison 2026-2027')).not.toHaveLength(0);
  expect(section('Supports de formation').getByRole('link', { name: /Voir la vidéo/ })).toHaveAttribute('href', 'https://youtu.be/x');
  expect(section('Comptes rendus').getByRole('link', { name: /Télécharger/ })).toHaveAttribute('href', '/api/private/member/documents/3');
  expect(section('Archives et ressources').getByText('Sans rubrique')).toBeInTheDocument();
});
