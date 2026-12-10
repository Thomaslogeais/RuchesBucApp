import { Calendar, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CATEGORY_LABELS } from './categoryLabels';
import { EventWhen } from './EventWhen';
import type { AssociationEvent } from '@/types/events';

interface EventCardProps {
  event: AssociationEvent;
}

/** Carte d'un événement : date (ISO + format français), titre, catégorie, lieu */
export function EventCard({ event }: EventCardProps) {
  return (
    <Card hoverable className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
      <div className="flex items-center gap-3 sm:w-80 sm:shrink-0">
        <Calendar size={20} className="shrink-0 text-honey-500" aria-hidden="true" />
        <EventWhen event={event} className="text-sm font-medium text-ink" />
      </div>
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-display text-lg text-ink">{event.title}</h4>
          <Badge variant="honey">{CATEGORY_LABELS[event.category]}</Badge>
          {event.visibility === 'members' && <Badge variant="forest">Adhérents</Badge>}
        </div>
        {event.description && <p className="mt-1 text-sm text-ink-muted">{event.description}</p>}
        {event.location && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
            <MapPin size={14} aria-hidden="true" />
            {event.location}
          </p>
        )}
      </div>
    </Card>
  );
}
