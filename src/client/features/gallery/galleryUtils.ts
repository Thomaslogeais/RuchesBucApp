import type { GalleryAlbum, GalleryCategory } from '@/types/gallery';

export type CategoryFilter = GalleryCategory | 'all';

/** Filtre les albums par catégorie ('all' = toutes) */
export function filterAlbumsByCategory(albums: GalleryAlbum[], category: CategoryFilter): GalleryAlbum[] {
  if (category === 'all') return albums;
  return albums.filter((album) => album.category === category);
}

/** Filtre les albums par saison ("2021-2022"). Chaîne vide = toutes */
export function filterAlbumsBySeason(albums: GalleryAlbum[], season: string): GalleryAlbum[] {
  if (season === '') return albums;
  return albums.filter((album) => album.season === season);
}

/** Saisons présentes dans les albums, de la plus récente à la plus ancienne */
export function getAvailableSeasons(albums: GalleryAlbum[]): string[] {
  const seasons = new Set<string>();
  for (const album of albums) {
    if (album.season) seasons.add(album.season);
  }
  return [...seasons].sort((a, b) => b.localeCompare(a));
}

interface SortableAlbum {
  id: string;
  date?: string | null;
  season?: string | null;
}

/** Date servant au tri : celle de l'album, sinon la rentrée (septembre) de sa saison, sinon vide. */
function sortKey(album: SortableAlbum): string {
  if (album.date) return album.date;
  return album.season ? `${album.season.slice(0, 4)}-09` : '';
}

/** Du plus récent au plus ancien ; à date égale, le dernier créé (plus grand identifiant) d'abord. */
function compareNewestFirst(a: SortableAlbum, b: SortableAlbum): number {
  return sortKey(b).localeCompare(sortKey(a)) || b.id.localeCompare(a.id, 'fr', { numeric: true });
}

/** Tri chronologique décroissant (les plus récents d'abord) ; les albums sans date ni saison en fin */
export function sortAlbumsNewestFirst(albums: GalleryAlbum[]): GalleryAlbum[] {
  return [...albums].sort((a, b) => compareNewestFirst(a, b));
}

/** Même ordre que la galerie publique, pour les albums de l'administration. */
export function sortAdminAlbums<T extends { id: number | string; album_date: string | null; season: string | null }>(albums: T[]): T[] {
  const sortable = ({ id, album_date, season }: T): SortableAlbum => ({ id: String(id), date: album_date, season });
  return [...albums].sort((a, b) => compareNewestFirst(sortable(a), sortable(b)));
}

/** Compte les photos réellement affichables (authorized uniquement) */
export function countAuthorizedPhotos(album: GalleryAlbum): number {
  return album.photoCount ?? album.images.filter((photo) => photo.status === 'authorized').length;
}

/** Index circulaire pour la navigation de la lightbox */
export function nextIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (current + 1) % total;
}

export function previousIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (current - 1 + total) % total;
}
