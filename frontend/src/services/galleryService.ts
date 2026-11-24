import type { GalleryAlbum } from '@/types/gallery';
import { GALLERY_ALBUMS } from '@/data/gallery-albums';

/**
 * Contrat du service de galerie. Phase actuelle : données locales.
 * Phase 2 : implémentation HTTP (FastAPI) sans changement côté UI.
 */
export interface GalleryService {
  getAlbums(): Promise<GalleryAlbum[]>;
  getAlbumById(id: string): Promise<GalleryAlbum | undefined>;
}

export const localGalleryService: GalleryService = {
  getAlbums() {
    return Promise.resolve(GALLERY_ALBUMS);
  },
  getAlbumById(id: string) {
    return Promise.resolve(GALLERY_ALBUMS.find((album) => album.id === id));
  },
};
