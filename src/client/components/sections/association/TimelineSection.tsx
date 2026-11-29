import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { TIMELINE } from '@/data/association-page';
import { formatDateFr } from '@/features/activities/eventUtils';

/** Formate une date ISO partielle : "2019-04" → "avril 2019", "2021" → "2021" */
function formatTimelineDate(date: string): string {
  if (date.length === 4) return date;
  if (date.length === 7) {
    const [year = '', month = ''] = date.split('-');
    return formatDateFr(`${year}-${month}-01`).replace(/^\d+ /, '');
  }
  return formatDateFr(date);
}

/**
 * Frise chronologique des dates vérifiées uniquement.
 * Chaque entrée indique sa provenance dans les données.
 */
export function TimelineSection() {
  return (
    <section aria-labelledby="timeline-heading" className="bg-cream-200/60 py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Repères"
          title="Notre histoire en quelques dates"
          highlight="quelques dates"
        />
        <ol className="relative mt-14 space-y-10 border-l border-honey-300 pl-8 sm:pl-10">
          {TIMELINE.map((entry) => (
            <li key={entry.id} className="relative">
              <span
                className="absolute -left-[2.45rem] top-1.5 h-3 w-3 rotate-45 border border-honey-500 bg-cream-100 sm:-left-[2.85rem]"
                aria-hidden="true"
              />
              <time dateTime={entry.date} className="text-xs font-semibold uppercase tracking-wider text-honey-600">
                {formatTimelineDate(entry.date)}
              </time>
              <h3 className="mt-1 font-display text-xl font-semibold text-ink">{entry.label}</h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">{entry.description}</p>
              <p className="mt-1 text-xs text-ink-soft">Source : {entry.source}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
