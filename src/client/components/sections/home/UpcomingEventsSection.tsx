import { Link } from 'react-router-dom';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { CATEGORY_LABELS } from '@/components/sections/activities/categoryLabels';
import { EventWhen } from '@/components/sections/activities/EventWhen';
import { splitPastAndUpcoming, todayIso } from '@/features/activities/eventUtils';
import { useAssociationEvents } from '@/hooks/useAssociationEvents';

const MAX_EVENTS = 3;

/**
 * Prochains rendez-vous de l'accueil : mêmes activités que la page Activités (gérées dans
 * l'administration). Une activité terminée disparaît d'ici et passe dans les archives.
 */
export function UpcomingEventsSection() {
  const { events, isLoading, error } = useAssociationEvents();
  const upcoming = splitPastAndUpcoming(events, todayIso()).upcoming.slice(0, MAX_EVENTS);

  return (
    <section aria-labelledby="events-heading" className="py-16 sm:py-20">
      <Container>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="À l'agenda"
            title="Nos prochains rendez-vous"
            highlight="rendez-vous"
          />
          <Link
            to="/activites"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-honey-600 hover:text-honey-700"
          >
            Voir toutes les activités
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10">
          {isLoading && <LoadingState label="Chargement des rendez-vous…" />}
          {error && <ErrorState description={error} />}

          {!isLoading && !error && upcoming.length === 0 && (
            <EmptyState
              title="Aucun événement programmé pour le moment"
              description="Revenez bientôt ou consultez la page Activités pour suivre le programme de la saison."
              icon={<Calendar size={22} aria-hidden="true" />}
            />
          )}

          {!isLoading && !error && upcoming.length > 0 && (
            <ul className="flex flex-col gap-4">
              {upcoming.map((event) => (
                <li key={event.id}>
                  <Card hoverable className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
                    <div className="flex items-center gap-4 sm:w-80 sm:shrink-0">
                      <Calendar size={20} className="shrink-0 text-honey-500" aria-hidden="true" />
                      <EventWhen event={event} className="text-sm font-medium text-ink" />
                    </div>

                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-lg text-ink">{event.title}</p>
                        <Badge variant="honey">{CATEGORY_LABELS[event.category]}</Badge>
                      </div>
                      {event.location && (
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
                          <MapPin size={14} aria-hidden="true" />
                          {event.location}
                        </p>
                      )}
                    </div>

                    <Link
                      to="/activites"
                      className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-forest-500 hover:text-forest-600 sm:self-center"
                    >
                      Détails
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </section>
  );
}
