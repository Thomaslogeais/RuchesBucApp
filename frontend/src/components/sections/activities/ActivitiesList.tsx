import { GraduationCap, Eye, Wrench, Droplets, Megaphone } from 'lucide-react';
import type { ReactNode } from 'react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { HexagonIcon } from '@/components/ui/HexagonIcon';
import { ASSOCIATION_ACTIVITIES } from '@/data/activities';

const ICONS: Record<string, ReactNode> = {
  'formation-debutants': <GraduationCap size={22} aria-hidden="true" />,
  'visites-ruches': <Eye size={22} aria-hidden="true" />,
  'entretien-colonies': <Wrench size={22} aria-hidden="true" />,
  'recolte-extraction': <Droplets size={22} aria-hidden="true" />,
  sensibilisation: <Megaphone size={22} aria-hidden="true" />,
};

/** Liste des activités réellement proposées par l'association */
export function ActivitiesList() {
  return (
    <section aria-labelledby="activities-heading" className="py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Ce que nous faisons"
          title="Nos activités"
          highlight="activités"
          description="Chaque activité est pensée pour être accessible aux débutants comme aux apiculteurs confirmés."
        />
        <ul className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {ASSOCIATION_ACTIVITIES.map((activity) => (
            <li key={activity.id} className="flex flex-col gap-4">
              <HexagonIcon icon={ICONS[activity.id] ?? ICONS.sensibilisation} />
              <div>
                <h3 className="font-display text-xl font-semibold text-ink">{activity.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{activity.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
