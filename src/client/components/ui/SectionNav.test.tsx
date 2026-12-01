import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MobileSection } from './MobileSection';
import { SectionNav } from './SectionNav';

const SECTIONS = [{ id: 'section-a', label: 'Aller à A' }] as const;

it('fait défiler jusqu’à la section choisie et y place le focus', () => {
  render(
    <MemoryRouter>
      <SectionNav sections={SECTIONS} />
      <MobileSection id="section-a" title="Section A">
        <p>Contenu</p>
      </MobileSection>
    </MemoryRouter>,
  );
  const section = document.getElementById('section-a');
  if (!section) throw new Error('section absente');
  const scrollIntoView = vi.fn();
  section.scrollIntoView = scrollIntoView;
  fireEvent.click(screen.getByRole('link', { name: 'Aller à A' }));
  expect(scrollIntoView).toHaveBeenCalledOnce();
  expect(section).toHaveFocus();
});
