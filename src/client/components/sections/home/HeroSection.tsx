import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { JoinButton } from '@/components/ui/JoinButton';
import { useSiteImage } from '@/hooks/useSiteImage';

/**
 * Section "hero" de la page d'accueil.
 * Composition inspirée de references/design-reference.png :
 * texte à gauche, grande photographie à droite se fondant dans le fond crème
 * (dégradé en bord d'image, aucun cadre visible).
 *
 * L'image est chargée en priorité (fetchPriority="high", pas de lazy-loading)
 * car elle constitue le Largest Contentful Paint (LCP) de la page.
 */
export function HeroSection() {
  const image = useSiteImage('home-hero');
  return (
    <section className="relative overflow-hidden bg-cream-100 py-14 sm:py-20 lg:min-h-[600px] lg:py-0">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-8 lg:py-20">
        {/* Texte */}
        <div className="relative z-10 text-center lg:text-left">
          <p className="eyebrow mb-5">APICULTURE · PARTAGE · BIODIVERSITÉ</p>
          <h1 className="page-title text-ink">
            Cultivons ensemble l&apos;avenir des <span className="text-highlight">abeilles</span>.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink-muted lg:mx-0">
            Découvrez une association de passionnés qui fait vivre une apiculture locale, accessible
            et solidaire à Buc.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
            <JoinButton />
            <Button
              to="/association"
              variant="outline"
              icon={<ArrowRight size={16} aria-hidden="true" />}
            >
              Découvrir notre histoire
            </Button>
          </div>
        </div>

        {/* Photographie — se fond dans le fond crème via un dégradé en bord d'image */}
        <div className="relative mx-auto aspect-[4/3] sm:aspect-[4/5] w-full max-w-md lg:max-w-none">
          <div
            className="absolute inset-0 overflow-hidden rounded-[2rem]"
            style={{
              maskImage: 'radial-gradient(ellipse 72% 78% at 50% 48%, black 60%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 72% 78% at 50% 48%, black 60%, transparent 100%)',
            }}
          >
            <img
              src={image.src}
              alt={image.alt}
              className="h-full w-full object-cover"
              // Image prioritaire : elle constitue le LCP de la page d'accueil.
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
