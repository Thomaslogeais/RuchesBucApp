import { useEffect, useState } from 'react';
import type { SiteImage, SiteImageSlot } from '@/types/siteImages';
import { getSiteImageSlotInfo } from '@/data/site-images';
import { getCustomSiteImages } from '@/services/siteImageService';

/**
 * Image d'un emplacement de page : l'image choisie par l'admin si elle existe,
 * sinon l'image par défaut (affichée immédiatement, sans attendre l'API).
 */
export function useSiteImage(slot: SiteImageSlot): SiteImage {
  const info = getSiteImageSlotInfo(slot);
  const [image, setImage] = useState<SiteImage>({ src: info.defaultSrc, alt: info.defaultAlt, custom: false });

  useEffect(() => {
    let cancelled = false;
    void getCustomSiteImages().then((images) => {
      const custom = images.get(slot);
      if (!cancelled && custom) setImage({ src: custom.src, alt: custom.alt, custom: true });
    });
    return () => {
      cancelled = true;
    };
  }, [slot]);

  return image;
}
