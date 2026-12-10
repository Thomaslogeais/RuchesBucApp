import { useEffect, useState } from 'react';
import type { GalleryAlbum } from '@/types/gallery';
import { galleryService, type GalleryService } from '@/services/galleryService';

interface UseGalleryAlbumsResult {
  albums: GalleryAlbum[];
  isLoading: boolean;
  error: string | null;
}

/** Charge les albums via le service de galerie, avec états chargement / erreur. */
export function useGalleryAlbums(service: GalleryService = galleryService): UseGalleryAlbumsResult {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    service
      .getAlbums()
      .then((data: GalleryAlbum[]) => {
        if (!cancelled) {
          setAlbums(data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Impossible de charger la galerie.');
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [service]);

  return { albums, isLoading, error };
}
