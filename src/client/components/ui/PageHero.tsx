import type { ReactNode } from 'react';
import { Container } from './Container';
import { cn } from '@/utils/cn';

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  highlight?: string;
  description?: string;
  actions?: ReactNode;
  /** Image illustrative affichée à droite sur desktop */
  image?: ReactNode;
  className?: string;
}

/**
 * En-tête de page type "hero" éditorial (utilisé en haut des pages principales).
 * Deux colonnes sur desktop (texte + image), empilées sur mobile.
 */
export function PageHero({
  eyebrow,
  title,
  highlight,
  description,
  actions,
  image,
  className,
}: PageHeroProps) {
  const titleParts = highlight && title.includes(highlight) ? title.split(highlight) : null;

  return (
    <section className={cn('bg-cream-100 py-16 sm:py-22', className)}>
      <Container>
        <div className={cn('grid gap-12 items-center', Boolean(image) && 'lg:grid-cols-2')}>
          <div>
            {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
            <h1 className="page-title">
              {titleParts ? (
                <>
                  {titleParts[0]}
                  <span className="text-highlight">{highlight}</span>
                  {titleParts[1]}
                </>
              ) : (
                title
              )}
            </h1>
            {description && (
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">{description}</p>
            )}
            {actions && <div className="mt-8 flex flex-wrap items-center gap-4">{actions}</div>}
          </div>
          {image && <div className="relative">{image}</div>}
        </div>
      </Container>
    </section>
  );
}
