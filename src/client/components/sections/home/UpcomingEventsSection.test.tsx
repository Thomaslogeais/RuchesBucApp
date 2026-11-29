import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { todayIso } from '@/features/activities/eventUtils';
import { UpcomingEventsSection } from './UpcomingEventsSection';

const event = (id: number, title: string, start_date: string, end_date: string | null = null) => ({
  id,
  title,
  description: '',
  start_date,
  end_date,
  location: 'Buc',
  category: 'forum',
  image_path: null,
});

function show(events: unknown[]) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(events)))),
  );
  render(
    <MemoryRouter>
      <UpcomingEventsSection />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-30T12:00:00Z') });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('prochains rendez-vous de l’accueil', () => {
  it('affiche les activités à venir et jamais celles qui sont passées', async () => {
    show([event(1, 'Forum', '2026-09-05'), event(2, 'Fête', '2027-05-30')]);
    expect(await screen.findByText('Fête')).toBeInTheDocument();
    expect(screen.queryByText('5 septembre 2026')).not.toBeInTheDocument();
  });

  it('garde une activité du jour, ou commencée et pas encore terminée', async () => {
    show([event(1, 'Du jour', '2026-11-30'), event(2, 'En cours', '2026-11-28', '2026-12-01')]);
    expect(await screen.findByText('Du jour')).toBeInTheDocument();
    expect(screen.getByText('En cours')).toBeInTheDocument();
  });

  it('se limite aux trois prochaines', async () => {
    show(['01', '02', '03', '04'].map((m, i) => event(i, `Mois ${m}`, `2027-${m}-10`)));
    expect(await screen.findByText('Mois 03')).toBeInTheDocument();
    expect(screen.queryByText('Mois 04')).not.toBeInTheDocument();
  });

  it('l’annonce clairement quand tout est passé', async () => {
    show([event(1, 'Forum', '2026-09-05')]);
    expect(await screen.findByText('Aucun événement programmé pour le moment')).toBeInTheDocument();
  });
});

it('todayIso change de jour à minuit heure française', () => {
  vi.setSystemTime(new Date('2026-07-01T22:30:00Z')); // 0 h 30 le 2 juillet à Buc
  expect(todayIso()).toBe('2026-07-02');
});
