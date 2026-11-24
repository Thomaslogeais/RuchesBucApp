import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Header } from './Header';

describe('Header', () => {
  it("affiche le nom de l'association", () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    );
    expect(screen.getByText('Les Ruches de Buc')).toBeInTheDocument();
  });

  it('affiche le lien vers la page Accueil', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    );
    const homeLink = screen.getByRole('link', { name: /Les Ruches de Buc – Accueil/i });
    expect(homeLink).toHaveAttribute('href', '/');
  });

  it('affiche le bouton menu hamburger sur mobile', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    );
    const menuButton = screen.getByRole('button', { name: /ouvrir le menu/i });
    expect(menuButton).toBeInTheDocument();
  });

  it('affiche les liens de navigation principaux', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole('link', { name: /Accueil/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /L'association/i }).length).toBeGreaterThan(0);
  });
});
