import { useCallback, useEffect, useState } from 'react';
import type { GalleryAlbum } from '@/types/gallery';
import { galleryService } from '@/services/galleryService';

interface UseGalleryAlbumResult {
  /** null : album inexistant ou non public */
  album: GalleryAlbum | null;
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}

/** Charge un album et ses photos publiées. */
export function useGalleryAlbum(id: string): UseGalleryAlbumResult {
  const [album, setAlbum] = useState<GalleryAlbum | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setAlbum(null);
    setIsLoading(true);
    setError(null);
    galleryService
      .getAlbum(id)
      .then((data) => {
        if (!cancelled) {
          setAlbum(data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Impossible de charger l'album.");
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  const reload = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  return { album, isLoading, error, reload };
}
