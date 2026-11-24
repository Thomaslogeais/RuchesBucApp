import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryPhoto } from '@/types/gallery';
import { nextIndex, previousIndex } from '@/features/gallery/galleryUtils';

interface LightboxProps {
  photos: GalleryPhoto[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

/**
 * Visionneuse accessible :
 * - Escape ferme, flèches gauche/droite naviguent (clavier) ;
 * - le focus entre dans la boîte à l'ouverture et revient au déclencheur à la fermeture ;
 * - le focus reste piégé à l'intérieur (Tab) ;
 * - compteur « n / total » ; boutons tactiles larges sur mobile ;
 * - verrouille le défilement de la page pendant l'affichage.
 */
export function Lightbox({ photos, index, onIndexChange, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<Element | null>(null);
  const total = photos.length;
  const photo = photos[index];

  useEffect(() => {
    previouslyFocused.current = document.activeElement;
    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused.current instanceof HTMLElement) {
        previouslyFocused.current.focus();
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowRight') {
        onIndexChange(nextIndex(index, total));
      } else if (event.key === 'ArrowLeft') {
        onIndexChange(previousIndex(index, total));
      } else if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [index, total, onClose, onIndexChange]);

  if (!photo) return null;

  const imageSrc = photo.src ?? photo.thumbnail;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Visionneuse de photographies"
      className="fixed inset-0 z-[60] flex flex-col bg-ink/95 text-white"
    >
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <p className="text-sm tabular-nums" aria-live="polite">
          {index + 1} / {total}
        </p>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Fermer la visionneuse"
          className="rounded-pill p-2 text-white/90 transition-colors duration-250 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey-400"
        >
          <X size={24} aria-hidden="true" />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-4 pb-6 sm:px-16">
        <button
          type="button"
          onClick={() => {
            onIndexChange(previousIndex(index, total));
          }}
          aria-label="Photographie précédente"
          className="absolute left-2 top-1/2 -translate-y-1/2 rounded-pill bg-white/10 p-3 text-white transition-colors duration-250 hover:bg-white/20 sm:left-4"
        >
          <ChevronLeft size={24} aria-hidden="true" />
        </button>

        <figure className="flex max-h-full w-full flex-col items-center">
          {photo.status === 'pending' || !imageSrc ? (
            <div
              className="flex aspect-[4/3] w-full max-w-3xl items-center justify-center rounded-xl2 bg-cream-200 p-8 text-center text-ink-soft"
              role="img"
              aria-label={photo.alt}
            >
              Photo en attente d&apos;autorisation
            </div>
          ) : (
            <img
              src={imageSrc}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              decoding="async"
              className="max-h-[75vh] w-auto max-w-full rounded-xl2 object-contain"
            />
          )}
          {photo.caption && (
            <figcaption className="mt-4 max-w-2xl text-center text-sm text-white/80">{photo.caption}</figcaption>
          )}
        </figure>

        <button
          type="button"
          onClick={() => {
            onIndexChange(nextIndex(index, total));
          }}
          aria-label="Photographie suivante"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-pill bg-white/10 p-3 text-white transition-colors duration-250 hover:bg-white/20 sm:right-4"
        >
          <ChevronRight size={24} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
