import { Link } from 'react-router-dom';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { UPCOMING_EVENTS } from '@/data/events';
import type { EventCategory } from '@/types/content';

const CATEGORY_LABELS: Record<EventCategory, string> = {
  forum: 'Forum',
  fete: 'Fête',
  formation: 'Formation',
  repas: 'Repas',
  reunion: 'Réunion',
  masterclasse: 'Master classe',
  recolte: 'Récolte',
  autre: 'Événement',
};

function formatEventDate(isoDate?: string): string | null {
  if (!isoDate) return null;
  const date = new Date(isoDate);
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/**
 * Affiche les prochains événements confirmés de l'association.
 * Si aucun événement futur n'est disponible, affiche un état vide explicite
 * plutôt que d'inventer des informations.
 */
export function UpcomingEventsSection() {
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

        {UPCOMING_EVENTS.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="Aucun événement programmé pour le moment"
              description="Revenez bientôt ou consultez la page Activités pour suivre le programme de la saison."
              icon={<Calendar size={22} aria-hidden="true" />}
            />
          </div>
        ) : (
          <ul className="mt-10 flex flex-col gap-4">
            {UPCOMING_EVENTS.map((event) => (
              <li key={event.id}>
                <Card hoverable className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4 sm:w-48 sm:shrink-0">
                    <Calendar size={20} className="shrink-0 text-honey-500" aria-hidden="true" />
                    <span className="text-sm font-medium text-ink">
                      {formatEventDate(event.date) ?? 'Date à confirmer'}
                    </span>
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
      </Container>
    </section>
  );
}
