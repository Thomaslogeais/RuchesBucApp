import { afterEach, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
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
      const body = url.endsWith('/session') ? { authenticated: true, csrf_token: 'x', expires_at: null } : [];
      return Promise.resolve(new Response(JSON.stringify(body)));
    }),
  );
  render(<App />);

  expect(await screen.findByRole('heading', { name: 'Votre espace' })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeInTheDocument();
  expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Se déconnecter' })).toBeInTheDocument();
});
