import type { Category } from './category';
// ─── Types de la galerie photographique ───────────────────────────────────────

/** Type d'un album : même liste que les activités */
export type GalleryCategory = Category;

/**
 * Statut d'une photo :
 * - 'authorized' : fichier présent dans public/images/galerie/ et autorisé à la publication
 * - 'pending'    : légende vérifiée, photo non encore fournie ou non autorisée
 */
export type PhotoStatus = 'authorized' | 'pending';

export interface GalleryPhoto {
  id: string;
  /** Image haute résolution (chargée uniquement à l'ouverture de la lightbox) */
  src?: string;
  /** Miniature adaptée à l'affichage en grille */
  thumbnail?: string;
  /** Texte alternatif décrivant réellement la photo */
  alt: string;
  caption?: string;
  width: number;
  height: number;
  status: PhotoStatus;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  description: string;
  /** Date ISO (AAAA-MM-JJ) ou AAAA-MM si seul le mois est connu */
  date?: string;
  /** Saison apicole au format "2021-2022" */
  season?: string;
  category: GalleryCategory;
  /** Image de couverture (placeholder explicite tant que non autorisée) */
  coverImage: GalleryPhoto;
  images: GalleryPhoto[];
  /** Nombre de photos publiées, quand la liste est chargée sans le détail des photos */
  photoCount?: number;
  /** Provenance de l'information */
  source: string;
}
