import { Container } from '@/components/ui/Container';
import { JoinButton } from '@/components/ui/JoinButton';
import { Meadow } from '@/components/ui/Meadow';

/**
 * Appel à l'adhésion en fin de page, fond vert forêt surmonté de la prairie.
 */
export function JoinCtaSection() {
  return (
    <>
      <Meadow />
      <section aria-labelledby="join-heading" className="bg-forest-700 py-16 sm:py-20">
        <Container size="narrow" className="text-center">
          <h2
            id="join-heading"
            className="font-display text-3xl font-semibold text-white sm:text-4xl"
          >
            Et si vous deveniez apiculteur&nbsp;?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-cream-100/90">
            Débutant ou passionné, venez partager l&apos;aventure avec nous : formations, ruchers
            collectifs et entraide entre adhérents vous attendent à Buc.
          </p>
          <div className="mt-8">
            <JoinButton />
          </div>
        </Container>
      </section>
    </>
  );
}
