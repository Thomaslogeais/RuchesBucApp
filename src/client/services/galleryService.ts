import type { GalleryAlbum, GalleryCategory, GalleryPhoto, PhotoStatus } from '@/types/gallery';
import { GALLERY_ALBUMS } from '@/data/gallery-albums';
import { ApiClientError, apiRequest, mediaUrl } from '@/services/api';

/**
 * Contrat du service de galerie.
 * L'implémentation HTTP (API Hono) est utilisée par défaut ;
 * l'implémentation locale reste disponible en repli explicite.
 */
export interface GalleryService {
  /** Résumés d'albums publics (sans le détail des photos) */
  getAlbums(): Promise<GalleryAlbum[]>;
  /** Détail d'un album (photos autorisées uniquement) */
  getAlbum(id: string): Promise<GalleryAlbum | null>;
}

/** Forme renvoyée par GET /api/albums (schéma PublicAlbumSummaryOut du backend) */
interface PublicAlbumSummaryDto {
  id: number;
  title: string;
  description: string;
  album_date: string | null;
  season: string | null;
  category: GalleryCategory;
  photo_count: number;
  cover_thumbnail_path: string | null;
}

/** Forme renvoyée par GET /api/albums/{id} (schéma PublicAlbumOut du backend) */
interface PublicPhotoDto {
  id: number;
  alt: string;
  caption: string | null;
  src_path: string | null;
  thumbnail_path: string | null;
  width: number;
  height: number;
  status: PhotoStatus;
}

interface PublicAlbumDetailDto extends PublicAlbumSummaryDto {
  images: PublicPhotoDto[];
}

const PLACEHOLDER = '/images/gallery/placeholder-photo.svg';

function mapPhotoDto(dto: PublicPhotoDto): GalleryPhoto {
  return {
    id: String(dto.id),
    src: dto.src_path ? mediaUrl(dto.src_path) : undefined,
    thumbnail: dto.thumbnail_path ? mediaUrl(dto.thumbnail_path) : PLACEHOLDER,
    alt: dto.alt,
    caption: dto.caption ?? undefined,
    width: dto.width,
    height: dto.height,
    status: dto.status,
  };
}

function coverPhoto(dto: PublicAlbumSummaryDto): GalleryPhoto {
  return {
    id: `${String(dto.id)}-cover`,
    thumbnail: dto.cover_thumbnail_path ? mediaUrl(dto.cover_thumbnail_path) : PLACEHOLDER,
    alt: dto.cover_thumbnail_path ? dto.title : `Photo en attente : ${dto.title}`,
    width: 4,
    height: 3,
    status: dto.cover_thumbnail_path ? 'authorized' : 'pending',
  };
}

function mapSummaryDto(dto: PublicAlbumSummaryDto): GalleryAlbum {
  return {
    id: String(dto.id),
    title: dto.title,
    description: dto.description,
    date: dto.album_date ?? undefined,
    season: dto.season ?? undefined,
    category: dto.category,
    coverImage: coverPhoto(dto),
    images: [],
    photoCount: dto.photo_count,
    source: 'API',
  };
}

export interface PreviewPhoto {
  id: number;
  album_id: number;
  alt: string;
  thumbnail_path: string;
}

/** Photos publiées tirées au hasard par le serveur (aperçu de l'accueil). */
export async function getRandomPhotos(): Promise<PreviewPhoto[]> {
  return apiRequest<PreviewPhoto[]>('/gallery-preview');
}

/** Implémentation HTTP : consomme GET /api/albums et GET /api/albums/{id}. */
export const apiGalleryService: GalleryService = {
  async getAlbums() {
    const items = await apiRequest<PublicAlbumSummaryDto[]>('/albums');
    return items.map(mapSummaryDto);
  },
  async getAlbum(id) {
    try {
      const dto = await apiRequest<PublicAlbumDetailDto>(`/albums/${encodeURIComponent(id)}`);
      return {
        ...mapSummaryDto(dto),
        images: dto.images.map(mapPhotoDto),
      };
    } catch (error) {
      // Album inexistant ou non public : ce n'est pas une panne
      if (error instanceof ApiClientError && error.status === 404) return null;
      throw error;
    }
  },
};

/**
 * Implémentation locale : lit les données statiques vérifiées (albums en attente de photos).
 */
export const localGalleryService: GalleryService = {
  getAlbums() {
    return Promise.resolve(GALLERY_ALBUMS);
  },
  getAlbum(id) {
    return Promise.resolve(GALLERY_ALBUMS.find((album) => album.id === id) ?? null);
  },
};

/**
 * Service utilisé par l'application : l'API est la source par défaut.
 * Le repli local (données vérifiées) n'est utilisé que si l'API est explicitement désactivée.
 */
export const galleryService: GalleryService =
  import.meta.env.VITE_USE_LOCAL_DATA === 'true' ? localGalleryService : apiGalleryService;
