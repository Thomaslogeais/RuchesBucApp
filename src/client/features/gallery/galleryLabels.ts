import type { GalleryCategory } from '@/types/gallery';

/** Libellés français des catégories de galerie (partagés entre composants) */
export const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, string> = {
  rucher: 'Vie du rucher',
  formation: 'Formations',
  atelier: 'Ateliers',
  recolte: 'Récoltes',
  evenement: 'Événements',
  chantier: 'Chantiers',
};
