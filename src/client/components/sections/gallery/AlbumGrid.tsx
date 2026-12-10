import { Link } from 'react-router-dom';
import { ImageIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDateFr, formatMonthFr } from '@/features/activities/eventUtils';
import { countAuthorizedPhotos } from '@/features/gallery/galleryUtils';
import type { GalleryAlbum } from '@/types/gallery';
import { GALLERY_CATEGORY_LABELS } from '@/features/gallery/galleryLabels';

/** Formate la date d'un album : jour complet ou mois seul */
function formatAlbumDate(date: string): string {
  return date.length === 7 ? formatMonthFr(date) : formatDateFr(date);
}

interface AlbumGridProps {
  albums: GalleryAlbum[];
  /** Adresse de la page d'un album (galerie publique ou espace adhérents) */
  basePath?: string;
}

/** Grille d'albums : vignette de couverture (placeholder explicite si non autorisée) + métadonnées */
export function AlbumGrid({ albums, basePath = '/galerie' }: AlbumGridProps) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-3 sm:gap-x-8 sm:gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {albums.map((album) => {
        const authorizedCount = countAuthorizedPhotos(album);
        const isPending = album.coverImage.status === 'pending';
        return (
          <li key={album.id}>
            <Link to={`${basePath}/${album.id}`} className="group block">
              <Card className="h-full overflow-hidden p-0 max-sm:!p-0 border-ink/10 shadow-none">
                <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
                  <img
                    src={album.coverImage.thumbnail}
                    alt={album.coverImage.alt}
                    width={album.coverImage.width * 100}
                    height={album.coverImage.height * 100}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-250 group-hover:scale-[1.02]"
                  />
                  {isPending && (
                    <span className="absolute bottom-3 left-3 rounded-pill bg-white/90 px-3 py-1 text-xs text-ink-muted">
                      Photo en attente
                    </span>
                  )}
                </div>
                <div className="space-y-2 p-3 sm:p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="forest">{GALLERY_CATEGORY_LABELS[album.category]}</Badge>
                    {album.date && <span className="text-xs text-ink-soft">{formatAlbumDate(album.date)}</span>}
                  </div>
                  <h3 className="font-display text-base text-ink sm:text-xl">{album.title}</h3>
                  <p className="hidden text-sm sm:line-clamp-2 leading-relaxed text-ink-muted">{album.description}</p>
                  <p className="flex items-center gap-1.5 pt-1 text-xs text-ink-soft">
                    <ImageIcon size={14} aria-hidden="true" />
                    {authorizedCount > 0
                      ? `${String(authorizedCount)} photo${authorizedCount > 1 ? 's' : ''}`
                      : 'Photos à venir'}
                  </p>
                </div>
              </Card>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
