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

/** Quand a lieu une activité : "5 septembre 2026, de 14 h à 17 h", sur plusieurs jours avec "→" */
export function formatEventWhen(
  event: Pick<AssociationEvent, 'startDate' | 'endDate' | 'startTime' | 'endTime'>,
): string {
  const { startDate, endDate, startTime, endTime } = event;
  if (endDate && endDate.slice(0, 10) !== startDate.slice(0, 10)) {
    const start = formatDateFr(startDate) + (startTime ? ` à ${formatTimeFr(startTime)}` : '');
    const end = formatDateFr(endDate) + (endTime ? ` à ${formatTimeFr(endTime)}` : '');
    return `${start} → ${end}`;
  }
  if (startTime && endTime) {
    return `${formatDateFr(startDate)}, de ${formatTimeFr(startTime)} à ${formatTimeFr(endTime)}`;
  }
  return formatDateFr(startDate) + (startTime ? `, à ${formatTimeFr(startTime)}` : '');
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
