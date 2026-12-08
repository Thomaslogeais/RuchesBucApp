import { describe, it, expect } from 'vitest';
import type { AssociationEvent } from '@/types/events';
import {
  filterByCategory,
  sortChronologically,
  groupByMonth,
  formatDateFr,
  formatEventWhen,
  formatEventWhenLines,
  formatTimeFr,
  formatMonthFr,
  shiftMonth,
  splitPastAndUpcoming,
} from './eventUtils';

const EVENTS: AssociationEvent[] = [
  { id: 'c', title: 'C', description: '', startDate: '2027-03-20', category: 'sensibilisation', visibility: 'public' },
  { id: 'a', title: 'A', description: '', startDate: '2026-09-05', category: 'forum', visibility: 'public' },
  { id: 'b', title: 'B', description: '', startDate: '2026-09-28T10:00', category: 'formation', visibility: 'public' },
  { id: 'd', title: 'D', description: '', startDate: '2027-05-30', category: 'fete', visibility: 'public' },
];

describe('filterByCategory', () => {
  it('retourne tous les événements pour la catégorie "all"', () => {
    expect(filterByCategory(EVENTS, 'all')).toHaveLength(4);
  });

  it('ne garde que la catégorie demandée', () => {
    const result = filterByCategory(EVENTS, 'formation');
    expect(result.map((e) => e.id)).toEqual(['b']);
  });

  it('retourne un tableau vide si aucune catégorie ne correspond', () => {
    expect(filterByCategory(EVENTS, 'repas')).toEqual([]);
  });
});

describe('sortChronologically', () => {
  it('trie par date de début croissante', () => {
    expect(sortChronologically(EVENTS).map((e) => e.id)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('ne modifie pas le tableau d\u2019origine', () => {
    const copy = [...EVENTS];
    sortChronologically(EVENTS);
    expect(EVENTS.map((e) => e.id)).toEqual(copy.map((e) => e.id));
  });
});

describe('groupByMonth', () => {
  it('regroupe les événements par mois "YYYY-MM" dans l\u2019ordre chronologique', () => {
    const groups = groupByMonth(EVENTS);
    expect([...groups.keys()]).toEqual(['2026-09', '2027-03', '2027-05']);
    expect(groups.get('2026-09')?.map((e) => e.id)).toEqual(['a', 'b']);
  });
});

describe('formatDateFr', () => {
  it('formate une date ISO en français sans décalage de fuseau', () => {
    expect(formatDateFr('2026-09-05')).toBe('5 septembre 2026');
  });

  it('accepte une date avec heure et ignore la partie horaire', () => {
    expect(formatDateFr('2026-09-28T10:00')).toBe('28 septembre 2026');
  });
});

describe('formatMonthFr', () => {
  it('formate un mois en français avec majuscule initiale', () => {
    expect(formatMonthFr('2026-09')).toBe('Septembre 2026');
  });
});

describe('shiftMonth', () => {
  it('avance d\u2019un mois', () => {
    expect(shiftMonth('2026-09', 1)).toBe('2026-10');
  });

  it('recule d\u2019un mois en passant l\u2019année', () => {
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
  });

  it('avance de plusieurs mois en passant l\u2019année', () => {
    expect(shiftMonth('2026-11', 3)).toBe('2027-02');
  });
});

describe('splitPastAndUpcoming', () => {
  it('sépare les événements passés et à venir à la date de référence', () => {
    const { upcoming, past } = splitPastAndUpcoming(EVENTS, '2026-09-10');
    expect(past.map((e) => e.id)).toEqual(['a']);
    expect(upcoming.map((e) => e.id)).toEqual(['b', 'c', 'd']);
  });

  it('considère un événement en cours (endDate >= référence) comme à venir', () => {
    const multiDay: AssociationEvent[] = [
      { id: 'm', title: 'M', description: '', startDate: '2026-09-01', endDate: '2026-09-10', category: 'autre', visibility: 'public' },
    ];
    const { upcoming, past } = splitPastAndUpcoming(multiDay, '2026-09-05');
    expect(upcoming.map((e) => e.id)).toEqual(['m']);
    expect(past).toEqual([]);
  });
});

describe('formatEventWhen', () => {
  it('ajoute les heures à la date', () => {
    expect(formatTimeFr('09:00')).toBe('9 h');
    expect(formatTimeFr('14:30')).toBe('14 h 30');
    expect(formatEventWhen({ startDate: '2027-06-12' })).toBe('12 juin 2027');
    expect(formatEventWhen({ startDate: '2027-06-12', startTime: '14:30' })).toBe('12 juin 2027, à 14 h 30');
    expect(formatEventWhen({ startDate: '2027-06-12', startTime: '14:30', endTime: '18:00' })).toBe(
      '12 juin 2027, de 14 h 30 à 18 h',
    );
  });

  it('donne les heures de chaque jour sur plusieurs jours', () => {
    const base = { startDate: '2026-12-08', endDate: '2026-12-09' };
    expect(formatEventWhen(base)).toBe('8 décembre 2026 → 9 décembre 2026');
    expect(
      formatEventWhen({ ...base, startTime: '14:00', endTime: '15:00', dayTimes: [{ startTime: '14:00', endTime: '19:00' }] }),
    ).toBe('8 décembre 2026, de 14 h à 15 h · 9 décembre 2026, de 14 h à 19 h');
    // Une ligne par jour au plus
    expect(
      formatEventWhenLines({ ...base, startTime: '10:00', endTime: '19:00', dayTimes: [{ startTime: '10:00', endTime: '18:00' }] }),
    ).toEqual(['8 décembre 2026, de 10 h à 19 h', '9 décembre 2026, de 10 h à 18 h']);
    expect(
      formatEventWhenLines({ ...base, startTime: '10:00', endTime: '18:00', dayTimes: [{ startTime: '10:00', endTime: '18:00' }] }),
    ).toEqual(['8 décembre 2026 → 9 décembre 2026', 'de 10 h à 18 h, chaque jour']);
    // Passage d'un mois à l'autre, jour sans heure
    expect(
      formatEventWhen({ startDate: '2026-12-31', endDate: '2027-01-01', startTime: '20:00' }),
    ).toBe('31 décembre 2026, à 20 h · 1 janvier 2027');
  });
});
