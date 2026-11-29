import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { JoinButton } from './JoinButton';

describe('JoinButton', () => {
  it('affiche le libellé unique "Nous rejoindre" pointant vers la page d\u2019adhésion', () => {
    render(
      <MemoryRouter>
        <JoinButton />
      </MemoryRouter>,
    );
    const link = screen.getByRole('link', { name: 'Nous rejoindre' });
    expect(link).toHaveAttribute('href', '/nous-rejoindre');
  });
});
