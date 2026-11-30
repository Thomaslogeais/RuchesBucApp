import { ImageCard } from './ImageCard';
import { useSiteImage } from '@/hooks/useSiteImage';
import type { SiteImageSlot } from '@/types/siteImages';

interface SiteImageCardProps {
  slot: SiteImageSlot;
  aspect: 'square' | 'portrait' | 'landscape';
  className?: string;
}

/** Carte dont la photo se choisit dans l'administration (« Photo à venir » tant qu'il n'y en a pas). */
export function SiteImageCard({ slot, aspect, className }: SiteImageCardProps) {
  const image = useSiteImage(slot);
  return (
    <ImageCard
      src={image.custom ? image.src : undefined}
      alt={image.alt}
      aspect={aspect}
      className={className}
    />
  );
}
