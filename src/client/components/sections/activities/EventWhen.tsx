import { formatEventWhenLines } from '@/features/activities/eventUtils';
import type { AssociationEvent } from '@/types/events';
import { cn } from '@/utils/cn';

interface EventWhenProps {
  event: Pick<AssociationEvent, 'startDate' | 'endDate' | 'startTime' | 'endTime' | 'dayTimes'>;
  className?: string;
}

/**
 * Date et heures d'une activité : une ligne par jour au plus.
 * Sur ordinateur, une ligne ne se coupe jamais ; sur téléphone elle peut passer à la ligne.
 */
export function EventWhen({ event, className }: EventWhenProps) {
  return (
    <time dateTime={event.startDate.slice(0, 10)} className={cn('flex flex-col gap-1.5 leading-snug', className)}>
      {formatEventWhenLines(event).map((line) => (
        <span key={line} className="sm:whitespace-nowrap">
          {line}
        </span>
      ))}
    </time>
  );
}
