import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ImageIcon } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useGalleryAlbum } from '@/hooks/useGalleryAlbum';
import type { GalleryService } from '@/services/galleryService';
import { Container } from '@/components/ui/Container';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Lightbox } from '@/components/ui/Lightbox';
import { GALLERY_CATEGORY_LABELS } from '@/features/gallery/galleryLabels';
import { formatDateFr, formatMonthFr } from '@/features/activities/eventUtils';

interface GalleryAlbumPageProps {
  /** Source des albums : galerie publique par défaut, ou albums réservés aux adhérents */
  service?: GalleryService;
  /** Page de retour (liste des albums) */
  backPath?: string;
}

/** Page d'un album : grille des photos publiées et visionneuse. Routes : /galerie/:albumId et /adherents/espace/galerie/:albumId */
export function GalleryAlbumPage({ service, backPath = '/galerie' }: GalleryAlbumPageProps = {}) {
  const { albumId = '' } = useParams<{ albumId: string }>();
  const { album, isLoading, error, reload } = useGalleryAlbum(albumId, service);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  usePageMeta({
    title: album ? album.title : isLoading || error ? 'Galerie' : 'Album introuvable',
    description: album?.description,
  });

  if (isLoading || error) {
    return (
      <Container className="py-20">
        {error ? <ErrorState description={error} onRetry={reload} /> : <LoadingState label="Chargement de l'album…" />}
      </Container>
    );
  }

  if (!album) {
    return (
      <Container className="py-20">
        <EmptyState
          title="Album introuvable"
          description="Cet album n'existe pas ou a été déplacé."
          action={
            <Link to={backPath} className="text-sm font-medium text-honey-700 hover:text-honey-800">
              Retour à la galerie
            </Link>
          }
        />
      </Container>
    );
  }

  // Une photo en attente d'autorisation n'est jamais affichée, quelle que soit la source
  const photos = album.images.filter((photo) => photo.status === 'authorized');

  return (
    <article className="bg-cream-100 py-14 sm:py-20">
      <Container>
        <Link
          to={backPath}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Toute la galerie
        </Link>

        <header className="mt-8 max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="forest">{GALLERY_CATEGORY_LABELS[album.category]}</Badge>
            {album.date && (
              <span className="text-sm text-ink-soft">
                {album.date.length === 7 ? formatMonthFr(album.date) : formatDateFr(album.date)}
              </span>
            )}
          </div>
          <h1 className="page-title mt-4">{album.title}</h1>
          {album.description && <p className="mt-5 text-lg leading-relaxed text-ink-muted">{album.description}</p>}
        </header>

        <div className="mt-12">
          {photos.length === 0 ? (
            <EmptyState
              title="Photographies à venir"
              description="Les photographies de cet album seront publiées avec l'accord des personnes concernées."
              icon={<ImageIcon size={22} aria-hidden="true" />}
            />
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {photos.map((photo, index) => (
                <li key={photo.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenIndex(index);
                    }}
                    className="group block w-full overflow-hidden rounded-xl2 bg-cream-200"
                    aria-label={`Agrandir : ${photo.alt}`}
                  >
                    <img
                      src={photo.thumbnail}
                      alt=""
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-250 group-hover:scale-[1.02]"
                    />
                  </button>
                  {photo.caption && (
                    <p className="mt-2 line-clamp-2 break-words text-xs leading-snug text-ink-muted sm:text-sm">
                      {photo.caption}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>

      {openIndex !== null && (
        <Lightbox
          photos={photos}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => {
            setOpenIndex(null);
          }}
        />
      )}
    </article>
  );
}
