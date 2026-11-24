import { cn } from '@/utils/cn';

interface ImageCardProps {
  src?: string;
  alt: string;
  caption?: string;
  subcaption?: string;
  className?: string;
  /** Ratio d'aspect de l'image */
  aspect?: 'square' | 'portrait' | 'landscape';
}

const ASPECT_STYLES: Record<NonNullable<ImageCardProps['aspect']>, string> = {
  square: 'aspect-square',
  portrait: 'aspect-[3/4]',
  landscape: 'aspect-[4/3]',
};

/**
 * Carte image avec légende, utilisée pour les galeries et contenus illustrés.
 * Si `src` est absent, affiche un placeholder neutre (en attendant les photos officielles).
 */
export function ImageCard({ src, alt, caption, subcaption, className, aspect = 'landscape' }: ImageCardProps) {
  return (
    <figure className={cn('group overflow-hidden rounded-xl2', className)}>
      <div className={cn('overflow-hidden rounded-xl2 bg-cream-200', ASPECT_STYLES[aspect])}>
        {src ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-250 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center bg-cream-200 text-ink-soft text-sm"
            role="img"
            aria-label={alt}
          >
            Photo à venir
          </div>
        )}
      </div>
      {(caption || subcaption) && (
        <figcaption className="pt-3">
          {caption && <p className="font-display text-lg text-ink">{caption}</p>}
          {subcaption && <p className="text-sm text-ink-soft">{subcaption}</p>}
        </figcaption>
      )}
    </figure>
  );
}
