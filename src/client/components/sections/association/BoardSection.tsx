import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { BUREAU_MEMBERS } from '@/data/bureau';

/**
 * Le bureau : affiché uniquement avec les noms et rôles relevés sur la page publique du site.
 * Aucune photo, biographie ou coordonnée individuelle n'est présentée.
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
            <li key={member.id} className="flex items-baseline justify-between gap-4 border-b border-ink/10 pb-4">
              <span className="font-display text-xl text-ink">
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
