import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { HexagonIcon } from '@/components/ui/HexagonIcon';
import { GraduationCap, BookOpen, HeartHandshake, Wrench, Leaf } from 'lucide-react';
import type { ReactNode } from 'react';
import { MISSIONS } from '@/data/association-page';

const MISSION_ICONS: Record<string, ReactNode> = {
  transmission: <BookOpen size={22} aria-hidden="true" />,
  apprentissage: <GraduationCap size={22} aria-hidden="true" />,
  entraide: <HeartHandshake size={22} aria-hidden="true" />,
  mutualisation: <Wrench size={22} aria-hidden="true" />,
  biodiversite: <Leaf size={22} aria-hidden="true" />,
};

/** Missions : liste sobre en lignes séparées (pas de grille de cartes identiques) */
export function MissionsSection() {
  return (
    <section aria-labelledby="missions-heading" className="bg-cream-100 py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Ce qui nous guide"
          title="Nos missions"
          highlight="missions"
        />
        <ul className="mt-12 divide-y divide-ink/10 border-y border-ink/10">
          {MISSIONS.map((mission) => (
            <li key={mission.id} className="grid items-start gap-4 py-8 sm:grid-cols-[auto_1fr_1fr] sm:gap-10">
              <HexagonIcon icon={MISSION_ICONS[mission.id] ?? MISSION_ICONS.transmission} size="sm" />
              <h3 className="font-display text-xl font-semibold text-ink">{mission.title}</h3>
              <p className="text-sm leading-relaxed text-ink-muted">{mission.description}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
