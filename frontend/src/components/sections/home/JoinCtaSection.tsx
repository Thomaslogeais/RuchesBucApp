import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';

/**
 * Appel à l'adhésion en fin de page d'accueil, fond vert forêt.
 */
export function JoinCtaSection() {
  return (
    <section aria-labelledby="join-heading" className="bg-forest-700 py-16 sm:py-20">
      <Container size="narrow" className="text-center">
        <h2 id="join-heading" className="font-display text-3xl font-semibold text-white sm:text-4xl">
          Et si vous deveniez apiculteur&nbsp;?
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-cream-100/80">
          Débutant ou passionné, venez partager l&apos;aventure avec nous : formations, ruchers
          collectifs et entraide entre adhérents vous attendent à Buc.
        </p>
        <div className="mt-8">
          <Button to="/nous-rejoindre" icon={<ArrowRight size={16} aria-hidden="true" />}>
            Nous rejoindre
          </Button>
        </div>
      </Container>
    </section>
  );
}
