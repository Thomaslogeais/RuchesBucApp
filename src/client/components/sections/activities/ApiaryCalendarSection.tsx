import { MobileSection } from '@/components/ui/MobileSection';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Card } from '@/components/ui/Card';
import { APIARY_CALENDAR } from '@/data/apiary-calendar';

/**
 * Calendrier pédagogique apicole : travaux typiques par saison.
 * Clairement distinct du programme officiel de l'association (encadré d'avertissement).
 */
export function ApiaryCalendarSection() {
  return (
    <section aria-labelledby="apiary-calendar-heading" className="py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Pour comprendre"
          title="Le calendrier apicole"
          highlight="calendrier"
          description="Les travaux typiques de chaque saison, à titre pédagogique."
        />

        <p className="mt-6 rounded-xl2 border border-honey-200 bg-honey-50 px-5 py-4 text-sm text-ink-muted">
          Ce calendrier est <strong className="font-semibold text-ink">indicatif et général</strong>
          . Il ne constitue pas le programme officiel de l&apos;association : les dates réelles des
          formations et rendez-vous sont indiquées dans la section ci-dessus.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-0 sm:mt-10 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {APIARY_CALENDAR.map((season) => (
            <MobileSection inset level={3} key={season.season} title={season.label}>
              <Card className="flex h-full flex-col gap-4">
                <div>
                  <p className="hidden font-display text-xl font-semibold text-ink sm:block">
                    {season.label}
                  </p>
                  <p className="text-xs font-medium uppercase tracking-wide text-honey-600">
                    {season.months}
                  </p>
                </div>
                <ul className="space-y-3">
                  {season.works.map((work) => (
                    <li key={work.id}>
                      <p className="text-sm font-medium text-ink">{work.label}</p>
                      <p className="text-xs leading-relaxed text-ink-soft">{work.description}</p>
                    </li>
                  ))}
                </ul>
              </Card>
            </MobileSection>
          ))}
        </div>
      </Container>
    </section>
  );
}
