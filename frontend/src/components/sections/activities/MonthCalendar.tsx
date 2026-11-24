import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { EventCard } from './EventCard';
import { formatMonthFr, groupByMonth, shiftMonth } from '@/features/activities/eventUtils';
import type { AssociationEvent } from '@/types/events';

interface MonthCalendarProps {
  monthKey: string;
  events: AssociationEvent[];
  onChangeMonth: (monthKey: string) => void;
}

/**
 * Vue calendrier mensuelle simple : navigation mois précédent / suivant,
 * liste des événements du mois affiché.
 */
export function MonthCalendar({ monthKey, events, onChangeMonth }: MonthCalendarProps) {
  const monthEvents = groupByMonth(events).get(monthKey) ?? [];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            onChangeMonth(shiftMonth(monthKey, -1));
          }}
          aria-label="Mois précédent"
          className="inline-flex items-center gap-1 rounded-pill px-3 py-2 text-sm font-medium text-ink-muted transition-colors duration-250 hover:bg-cream-200 hover:text-ink"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          Précédent
        </button>
        <p className="font-display text-xl text-ink" aria-live="polite">
          {formatMonthFr(monthKey)}
        </p>
        <button
          type="button"
          onClick={() => {
            onChangeMonth(shiftMonth(monthKey, 1));
          }}
          aria-label="Mois suivant"
          className="inline-flex items-center gap-1 rounded-pill px-3 py-2 text-sm font-medium text-ink-muted transition-colors duration-250 hover:bg-cream-200 hover:text-ink"
        >
          Suivant
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>

      {monthEvents.length === 0 ? (
        <EmptyState
          title="Aucun rendez-vous ce mois-ci"
          description="Utilisez les flèches pour consulter les autres mois."
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {monthEvents.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
