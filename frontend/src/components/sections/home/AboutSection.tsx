import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { ImageCard } from '@/components/ui/ImageCard';
import { ASSOCIATION_INFO } from '@/data/association';

/**
 * Composition éditoriale présentant l'association : grande photographie
 * et texte sur l'histoire et les valeurs, basés uniquement sur des faits vérifiés.
 */
export function AboutSection() {
  return (
    <section aria-labelledby="about-heading" className="py-16 sm:py-20">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <ImageCard
            alt="Adhérents de l'association réunis au rucher du Pré Clos"
            aspect="portrait"
            className="order-last lg:order-first"
          />

          <div>
            <p className="eyebrow mb-4">Depuis {ASSOCIATION_INFO.foundedYear}</p>
            <h2 id="about-heading" className="section-title">
              Notre <span className="text-highlight">association</span>
            </h2>
            <p className="mt-6 text-base leading-relaxed text-ink-muted">
              {ASSOCIATION_INFO.name} est une {ASSOCIATION_INFO.legalForm.toLowerCase()} fondée en{' '}
              {ASSOCIATION_INFO.foundedYear} à {ASSOCIATION_INFO.address.city} (
              {ASSOCIATION_INFO.address.postalCode}). Réunissant des apiculteurs passionnés autour de
              ruchers collectifs, elle place la formation, l&apos;entraide et la préservation de la
              biodiversité au cœur de son projet associatif.
            </p>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              Affiliée au {ASSOCIATION_INFO.affiliations.join(' et au ')}, l&apos;association organise
              chaque saison des cours théoriques et des séances pratiques au rucher, ouverts aux
              débutants comme aux apiculteurs confirmés.
            </p>
            <div className="mt-8">
              <Button to="/association" icon={<ArrowRight size={16} aria-hidden="true" />}>
                Découvrir l&apos;association
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
