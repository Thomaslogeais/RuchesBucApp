import { useMemo, useState } from 'react';
import { Calendar } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAssociationEvents } from '@/hooks/useAssociationEvents';
import type { AssociationEvent } from '@/types/events';
import {
  filterByCategory,
  sortChronologically,
  splitPastAndUpcoming,
  todayIso,
  type CategoryFilter,
} from '@/features/activities/eventUtils';
import { CATEGORY_LABELS } from './categoryLabels';
import { CATEGORY_OPTIONS } from '@/data/categories';
import { EventCard } from './EventCard';
import { EventWhen } from './EventWhen';
import { MonthCalendar } from './MonthCalendar';

/**
 * Prochains rendez-vous : filtres par catégorie, vue liste ou calendrier mensuel,
 * tri chronologique, état vide et archives des événements passés.
 */
export function EventsSection({ load }: { load?: () => Promise<AssociationEvent[]> } = {}) {
  const { events, isLoading, error } = useAssociationEvents(load);
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [monthKey, setMonthKey] = useState<string>(() => todayIso().slice(0, 7));

  const { upcoming, past } = useMemo(() => splitPastAndUpcoming(events, todayIso()), [events]);
  // Filtres : seulement les types présents, par ordre alphabétique
  const filters = useMemo<CategoryFilter[]>(
    () => ['all', ...CATEGORY_OPTIONS.filter((c) => events.some((e) => e.category === c))],
    [events],
  );
  const filteredUpcoming = useMemo(() => filterByCategory(upcoming, category), [upcoming, category]);
  const filteredPast = useMemo(
    () => sortChronologically(filterByCategory(past, category)).reverse(),
    [past, category],
  );

  return (
    <section id="evenements" aria-labelledby="events-heading" className="bg-cream-200/60 py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="À l'agenda" title="Prochains rendez-vous" highlight="rendez-vous" />

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par catégorie">
            {filters.map((value) => {
              const active = category === value;
              const label = value === 'all' ? 'Toutes' : CATEGORY_LABELS[value];
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategory(value);
                  }}
                  className={`rounded-pill border px-3 py-1.5 text-xs font-medium transition-colors duration-250 ${
                    active
                      ? 'border-honey-500 bg-honey-500 text-white'
                      : 'border-ink/15 bg-white text-ink-muted hover:border-honey-400 hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div
            className="inline-flex shrink-0 rounded-pill border border-ink/15 bg-white p-1"
            role="group"
            aria-label="Mode d'affichage"
          >
            {(['list', 'calendar'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={view === mode}
                onClick={() => {
                  setView(mode);
                }}
                className={`rounded-pill px-4 py-1.5 text-sm font-medium transition-colors duration-250 ${
                  view === mode ? 'bg-forest-500 text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {mode === 'list' ? 'Liste' : 'Calendrier'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8">
          {isLoading && <LoadingState label="Chargement des rendez-vous…" />}
          {error && <ErrorState description={error} />}

          {!isLoading && !error && view === 'list' && (
            filteredUpcoming.length === 0 ? (
              <EmptyState
                title="Aucun rendez-vous programmé pour le moment"
                description="Revenez bientôt, ou essayez une autre catégorie."
                icon={<Calendar size={22} aria-hidden="true" />}
              />
            ) : (
              <ul className="flex flex-col gap-4">
                {filteredUpcoming.map((event) => (
                  <li key={event.id}>
                    <EventCard event={event} />
                  </li>
                ))}
              </ul>
            )
          )}

          {!isLoading && !error && view === 'calendar' && (
            <MonthCalendar monthKey={monthKey} events={filteredUpcoming} onChangeMonth={setMonthKey} />
          )}
        </div>

        {!isLoading && !error && filteredPast.length > 0 && (
          <div className="mt-16">
            <h3 className="font-display text-2xl text-ink">Archives des événements publics</h3>
            <p className="mt-2 text-sm text-ink-soft">Événements passés, à titre informatif.</p>
            <ul className="mt-6 space-y-3">
              {filteredPast.map((event) => (
                <li key={event.id} className="flex flex-wrap items-center gap-3 text-sm text-ink-muted">
                  <EventWhen event={event} className="font-medium text-ink" />
                  <span>— {event.title}</span>
                  {event.location && <span className="text-ink-soft">({event.location})</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  );
}
