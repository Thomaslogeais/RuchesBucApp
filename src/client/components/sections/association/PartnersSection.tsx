import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PUBLIC_PARTNERS } from '@/data/partners';

/**
 * Partenaires publics vérifiés. Un logo ou un lien n'est affiché que s'il a été
 * fourni avec l'autorisation du partenaire (aucun logo n'est disponible à ce jour).
 */
export function PartnersSection() {
  return (
    <section aria-labelledby="partners-heading" className="bg-cream-100 py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Ils nous accompagnent"
          title="Nos partenaires"
          highlight="partenaires"
        />
        <ul className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl2 border border-ink/10 bg-ink/10 sm:grid-cols-2">
          {PUBLIC_PARTNERS.map((partner) => (
            <li key={partner.id} className="flex flex-col gap-1 bg-white p-6">
              <p className="font-display text-lg text-ink">
                {partner.url ? (
                  <a
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-honey-400 underline-offset-4 hover:text-forest-700"
                  >
                    {partner.name}
                    <span className="sr-only"> (site du partenaire, nouvel onglet)</span>
                  </a>
                ) : (
                  partner.name
                )}
              </p>
              <p className="text-sm text-ink-muted">{partner.role}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs text-ink-soft">
          Les logos des partenaires seront ajoutés avec leur accord écrit.
        </p>
      </Container>
    </section>
  );
}
