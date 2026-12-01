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

/** Date servant au tri : celle de l'album, sinon la rentrée (septembre) de sa saison, sinon vide. */
function sortKey(album: GalleryAlbum): string {
  if (album.date) return album.date;
  return album.season ? `${album.season.slice(0, 4)}-09` : '';
}

/** Tri chronologique décroissant (les plus récents d'abord) ; les albums sans date ni saison en fin */
export function sortAlbumsNewestFirst(albums: GalleryAlbum[]): GalleryAlbum[] {
  return [...albums].sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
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
