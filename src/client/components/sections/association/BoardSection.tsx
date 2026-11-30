import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { BUREAU_MEMBERS } from '@/data/bureau';
import { useSiteImage } from '@/hooks/useSiteImage';
import type { SiteImageSlot } from '@/types/siteImages';

const PORTRAITS: Record<string, SiteImageSlot> = {
  president: 'board-president',
  tresorier: 'board-tresorier',
  'vice-president': 'board-vice-president',
  secretaire: 'board-secretaire',
};

/** Portrait choisi dans l'administration ; rien n'est affiché tant qu'il n'y en a pas. */
function Portrait({ slot }: { slot: SiteImageSlot }) {
  const image = useSiteImage(slot);
  if (!image.custom) return null;
  return (
    <img src={image.src} alt={image.alt} loading="lazy" className="h-20 w-20 shrink-0 rounded-full bg-cream-200 object-cover" />
  );
}

/**
 * Le bureau : affiché uniquement avec les noms et rôles relevés sur la page publique du site.
 * Portraits gérés dans l'administration. Aucune biographie ou coordonnée individuelle n'est présentée.
 */
export function BoardSection() {
  const members = [...BUREAU_MEMBERS].sort((a, b) => a.order - b.order);

  return (
    <section aria-labelledby="board-heading" className="bg-white py-16 sm:py-24">
      <Container>
        <SectionHeading eyebrow="Gouvernance" title="Le bureau" highlight="bureau" />
        <p className="mt-4 max-w-2xl text-sm text-ink-soft">
          Informations relevées sur le site de l&apos;association en novembre 2026. Les mandats et
          rôles sont à confirmer à chaque renouvellement.
        </p>
        <ul className="mt-12 grid grid-cols-1 gap-x-12 gap-y-6 sm:grid-cols-2">
          {members.map((member) => (
            <li key={member.id} className="flex items-center justify-between gap-4 border-b border-ink/10 pb-4">
              {PORTRAITS[member.id] && <Portrait slot={PORTRAITS[member.id] as SiteImageSlot} />}
              <span className="flex-1 font-display text-xl text-ink">
                {member.firstName} {member.lastName}
              </span>
              <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-honey-600">
                {member.role}
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
