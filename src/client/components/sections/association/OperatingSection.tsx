import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { OPERATING_ITEMS } from '@/data/association-page';
import { useSiteImage } from '@/hooks/useSiteImage';
import type { SiteImageSlot } from '@/types/siteImages';

/** Une image par bloc, modifiable dans l'administration. */
const SLOTS: Record<string, SiteImageSlot> = {
  organisation: 'association-operating',
  'activites-collectives': 'operating-activites',
  debutants: 'operating-debutants',
  ruchers: 'operating-ruchers',
};

function OperatingImage({ itemId }: { itemId: string }) {
  const image = useSiteImage(SLOTS[itemId] ?? 'association-operating');
  return (
    <img
      src={image.src}
      alt={image.alt}
      loading="lazy"
      decoding="async"
      className="aspect-[4/3] w-full rounded-xl2 bg-cream-200 object-cover"
    />
  );
}

/**
 * Fonctionnement : composition texte/image alternée avec fond blanc.
 * Présentation éditoriale (titres + paragraphes), sans grille de cartes.
 */
export function OperatingSection() {
  return (
    <section aria-labelledby="operating-heading" className="bg-white py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Au quotidien"
          title="Notre fonctionnement"
          highlight="fonctionnement"
        />
        <div className="mt-12 space-y-14">
          {OPERATING_ITEMS.map((item, index) => (
            <article
              key={item.id}
              className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-16 ${
                index % 2 === 1 ? 'lg:[&>div:first-child]:order-last' : ''
              }`}
            >
              <div>
                <h3 className="font-display text-2xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-4 text-base leading-relaxed text-ink-muted">{item.description}</p>
                <p className="mt-3 text-xs text-ink-soft">Source : {item.source}</p>
              </div>
              <OperatingImage itemId={item.id} />
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
