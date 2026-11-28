import type { SiteImageSlot } from '@/types/siteImages';
import { apiRequest, mediaUrl } from '@/services/api';

/** Forme renvoyée par GET /api/site-images (schéma PublicSiteImageOut du backend) */
export interface SiteImageDto {
  slot: SiteImageSlot;
  src_path: string;
  alt: string;
  width: number;
  height: number;
}

export interface CustomSiteImage {
  src: string;
  alt: string;
}

let cache: Promise<Map<SiteImageSlot, CustomSiteImage>> | null = null;

/**
 * Images choisies par l'administration, chargées UNE fois pour toutes les pages.
 * En cas d'erreur (API indisponible, données locales), le site garde ses images par défaut.
 */
export function getCustomSiteImages(): Promise<Map<SiteImageSlot, CustomSiteImage>> {
  if (import.meta.env.VITE_USE_LOCAL_DATA === 'true') {
    return Promise.resolve(new Map<SiteImageSlot, CustomSiteImage>());
  }
  cache ??= apiRequest<SiteImageDto[]>('/site-images')
    .then(
      (items) =>
        new Map<SiteImageSlot, CustomSiteImage>(
          items.map((item) => [item.slot, { src: mediaUrl(item.src_path), alt: item.alt }]),
        ),
    )
    .catch(() => {
      cache = null; // nouvel essai au prochain affichage
      return new Map<SiteImageSlot, CustomSiteImage>();
    });
  return cache;
}

/** À appeler après une modification dans l'administration. */
export function clearSiteImageCache(): void {
  cache = null;
}
