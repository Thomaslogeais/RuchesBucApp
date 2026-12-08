import type { AssociationEvent, EventCategory } from '@/types/events';

export type CategoryFilter = EventCategory | 'all';

/** Filtre les événements par catégorie ('all' = tous) */
export function filterByCategory(
  events: AssociationEvent[],
  category: CategoryFilter,
): AssociationEvent[] {
  if (category === 'all') return events;
  return events.filter((event) => event.category === category);
}

/** Tri chronologique croissant sur la date de début (ISO 8601, comparaison lexicographique sûre) */
export function sortChronologically(events: AssociationEvent[]): AssociationEvent[] {
  return [...events].sort(
    (a, b) =>
      a.startDate.localeCompare(b.startDate) || (a.startTime ?? '').localeCompare(b.startTime ?? ''),
  );
}

/** Retourne la clé "YYYY-MM" d'une date ISO */
export function getMonthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

/** Événements regroupés par mois ("YYYY-MM"), ordre chronologique conservé */
export function groupByMonth(events: AssociationEvent[]): Map<string, AssociationEvent[]> {
  const groups = new Map<string, AssociationEvent[]>();
  for (const event of sortChronologically(events)) {
    const key = getMonthKey(event.startDate);
    const bucket = groups.get(key);
    if (bucket) {
      bucket.push(event);
    } else {
      groups.set(key, [event]);
    }
  }
  return groups;
}

/** Format français : "5 septembre 2026" (date ISO AAAA-MM-JJ, sans décalage de fuseau) */
export function formatDateFr(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);
  const date = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1));
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Heure française : "14 h 30", ou "14 h" pile (heure HH:MM) */
export function formatTimeFr(time: string): string {
  const [hours = '0', minutes = '00'] = time.split(':');
  const hour = `${String(Number(hours))} h`;
  return minutes === '00' ? hour : `${hour} ${minutes}`;
}

/** Ajoute `days` jours à une date AAAA-MM-JJ */
export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, (day ?? 1) + days)).toISOString().slice(0, 10);
}

/** Nombre de jours d'une activité, bornes comprises (1 sans date de fin) */
export function countDays(startDate: string, endDate?: string | null): number {
  if (!endDate || endDate.slice(0, 10) <= startDate.slice(0, 10)) return 1;
  return Math.round((Date.parse(endDate.slice(0, 10)) - Date.parse(startDate.slice(0, 10))) / 86_400_000) + 1;
}

type EventWhenFields = Pick<AssociationEvent, 'startDate' | 'endDate' | 'startTime' | 'endTime' | 'dayTimes'>;

/** Plage horaire d'un jour : "de 14 h à 17 h", "à 14 h" ou "" */
function formatRange(startTime?: string, endTime?: string): string {
  if (startTime && endTime) return `de ${formatTimeFr(startTime)} à ${formatTimeFr(endTime)}`;
  return startTime ? `à ${formatTimeFr(startTime)}` : '';
}

/**
 * Quand a lieu une activité, une ligne par jour au plus : ["5 septembre 2026, de 14 h à 17 h"].
 * Sur plusieurs jours, chaque jour a sa ligne : ["8 décembre 2026, de 14 h à 15 h", "9 décembre 2026, de 14 h à 19 h"] ;
 * mêmes heures chaque jour : ["8 décembre 2026 → 9 décembre 2026", "de 14 h à 19 h, chaque jour"] ;
 * sans heure : ["8 décembre 2026 → 9 décembre 2026"].
 */
export function formatEventWhenLines(event: EventWhenFields): string[] {
  const { startDate, endDate } = event;
  const count = countDays(startDate, endDate);
  const days = [
    { startTime: event.startTime, endTime: event.endTime },
    ...Array.from({ length: count - 1 }, (_, i) => event.dayTimes?.[i] ?? {}),
  ].map((d) => formatRange(d.startTime, d.endTime));
  const first = days[0] ?? '';
  if (count === 1) return [formatDateFr(startDate) + (first ? `, ${first}` : '')];
  if (days.every((range) => range === first)) {
    const span = `${formatDateFr(startDate)} → ${formatDateFr(endDate ?? startDate)}`;
    return first ? [span, `${first}, chaque jour`] : [span];
  }
  return days.map((range, i) => formatDateFr(addDays(startDate, i)) + (range ? `, ${range}` : ''));
}

/** Même information sur une seule ligne (lignes séparées par " · "), pour un texte court */
export function formatEventWhen(event: EventWhenFields): string {
  return formatEventWhenLines(event).join(' · ');
}

/** Format français du mois : "septembre 2026" */
export function formatMonthFr(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, 1));
  const label = date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Décale un mois "YYYY-MM" de `delta` mois */
export function shiftMonth(monthKey: string, delta: number): string {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1 + delta, 1));
  const yearPart = String(date.getUTCFullYear());
  const monthPart = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${yearPart}-${monthPart}`;
}

/** Date du jour à Buc (AAAA-MM-JJ), quel que soit le fuseau du visiteur */
export function todayIso(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
}

/** Événements qui se terminent avant `referenceDate` (date ISO AAAA-MM-JJ) */
export function splitPastAndUpcoming(
  events: AssociationEvent[],
  referenceDate: string,
): { upcoming: AssociationEvent[]; past: AssociationEvent[] } {
  const upcoming: AssociationEvent[] = [];
  const past: AssociationEvent[] = [];
  for (const event of sortChronologically(events)) {
    const end = (event.endDate ?? event.startDate).slice(0, 10);
    if (end < referenceDate) {
      past.push(event);
    } else {
      upcoming.push(event);
    }
  }
  return { upcoming, past };
}
