import { Button } from '@/components/ui/Button';
import { JoinButton } from '@/components/ui/JoinButton';
import { Container } from '@/components/ui/Container';
import { useSiteImage } from '@/hooks/useSiteImage';

/**
 * Hero éditorial de la page « L'association ».
 * Photographie : placeholder local explicite en attendant une photo autorisée de l'association.
 */
export function AssociationHero() {
  const image = useSiteImage('association-hero');
  return (
    <section className="relative overflow-hidden bg-cream-100 py-14 sm:py-20 lg:py-24">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="text-center lg:text-left">
          <p className="eyebrow mb-5">Qui sommes-nous</p>
          <h1 className="page-title">
            Une passion commune, <span className="text-highlight">une aventure collective</span>.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink-muted lg:mx-0">
            Les Ruches de Buc réunit des apiculteurs de loisir autour de ruchers collectifs, de la
            formation et de l&apos;entraide, à Buc dans les Yvelines.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start">
            <JoinButton />
            <Button to="#histoire" variant="outline">
              Notre histoire
            </Button>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <img
            src={image.src}
            alt={image.alt}
            className="aspect-[4/3] sm:aspect-[4/5] w-full object-cover"
            style={{
              maskImage: 'radial-gradient(ellipse 72% 78% at 50% 48%, black 60%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 72% 78% at 50% 48%, black 60%, transparent 100%)',
            }}
            decoding="async"
          />
        </div>
      </Container>
    </section>
  );
}
