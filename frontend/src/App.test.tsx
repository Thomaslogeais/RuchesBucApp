import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HomePage } from '@/pages/HomePage';

describe('HomePage', () => {
  it('affiche le titre principal du hero', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', { name: /cultivons ensemble l.avenir des abeilles/i, level: 1 }),
    ).toBeInTheDocument();
  });

  it('affiche les boutons d\u2019action du hero', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: /rejoindre l.association/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /découvrir notre histoire/i })).toBeInTheDocument();
  });

  it('affiche les trois valeurs de l\u2019association', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );
    expect(screen.getByText('Apprendre')).toBeInTheDocument();
    expect(screen.getByText('Partager')).toBeInTheDocument();
    expect(screen.getByText('Préserver')).toBeInTheDocument();
  });

  it('affiche l\u2019appel à l\u2019adhésion en fin de page', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', { name: /et si vous deveniez apiculteur/i }),
    ).toBeInTheDocument();
  });
});

