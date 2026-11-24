import { Calendar, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDateFr } from '@/features/activities/eventUtils';
import { CATEGORY_LABELS } from './categoryLabels';
import type { AssociationEvent } from '@/types/events';

interface EventCardProps {
  event: AssociationEvent;
}

/** Carte d'un événement : date (ISO + format français), titre, catégorie, lieu */
export function EventCard({ event }: EventCardProps) {
  return (
    <Card hoverable className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex items-center gap-3 sm:w-56 sm:shrink-0">
        <Calendar size={20} className="shrink-0 text-honey-500" aria-hidden="true" />
        <time dateTime={event.startDate} className="text-sm font-medium text-ink">
          {formatDateFr(event.startDate)}
        </time>
      </div>
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-display text-lg text-ink">{event.title}</h4>
          <Badge variant="honey">{CATEGORY_LABELS[event.category]}</Badge>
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
