import { Container } from '@/components/ui/Container';
import { ASSOCIATION_INFO } from '@/data/association';
import { useSiteImage } from '@/hooks/useSiteImage';

/**
 * Origine et évolution de l'association.
 * Texte limité aux faits vérifiés (fondation, terrain, affiliations, rucher du Golf).
 */
export function HistorySection() {
  const image = useSiteImage('association-history');
  return (
    <section id="histoire" aria-labelledby="history-heading" className="bg-white py-16 sm:py-24">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="order-last lg:order-first">
          <img
            src={image.src}
            alt={image.alt}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] sm:aspect-[4/5] w-full rounded-xl2 bg-cream-200 object-cover"
          />
        </div>
        <div>
          <p className="eyebrow mb-4">Depuis {ASSOCIATION_INFO.foundedYear}</p>
          <h2 id="history-heading" className="section-title">
            Notre <span className="text-highlight">histoire</span>
          </h2>
          <p className="mt-6 text-base leading-relaxed text-ink-muted">
            L&apos;association a été fondée en avril 2019 à Buc, dans les Yvelines. Son premier
            rucher s&apos;installe au Pré Clos, sur un terrain de 3 000 m² mis à disposition par la
            commune.
          </p>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            Dès ses premières saisons, l&apos;association organise des formations, des récoltes
            collectives et la fabrication de matériel pédagogique. En 2021, un second rucher ouvre
            au Golf de Buc, dans le cadre d&apos;un partenariat local.
          </p>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            Aujourd&apos;hui, l&apos;association est affiliée au{' '}
            {ASSOCIATION_INFO.affiliations.join(' et au ')}.
          </p>
        </div>
      </Container>
    </section>
  );
}
