import { describe, it, expect } from 'vitest';
import type { AssociationEvent } from '@/types/events';
import { keepPublicOnly, localEventService } from './eventService';

describe('keepPublicOnly', () => {
  it('exclut les événements members et draft', () => {
    const events: AssociationEvent[] = [
      { id: 'p', title: 'P', description: '', startDate: '2026-01-01', category: 'autre', visibility: 'public' },
      { id: 'm', title: 'M', description: '', startDate: '2026-01-02', category: 'autre', visibility: 'members' },
      { id: 'd', title: 'D', description: '', startDate: '2026-01-03', category: 'autre', visibility: 'draft' },
    ];
    expect(keepPublicOnly(events).map((e) => e.id)).toEqual(['p']);
  });
});

describe('localEventService.getPublicEvents', () => {
  it('ne retourne que des événements publics', async () => {
    const events = await localEventService.getPublicEvents();
    expect(events.length).toBeGreaterThan(0);
    expect(events.every((e) => e.visibility === 'public')).toBe(true);
  });

  it('retourne les événements triés par date croissante', async () => {
    const events = await localEventService.getPublicEvents();
    const dates = events.map((e) => e.startDate);
    expect([...dates].sort()).toEqual(dates);
  });

  it('marque les données de démonstration uniquement en développement', async () => {
    const events = await localEventService.getPublicEvents();
    // Les tests s'exécutent en mode DEV : les démos peuvent apparaître, mais doivent être identifiées.
    const demos = events.filter((e) => e.isDemo === true);
    expect(demos.every((e) => e.title.startsWith('[DÉMO]'))).toBe(true);
  });
});
