import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ImageIcon } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Container } from '@/components/ui/Container';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Lightbox } from '@/components/ui/Lightbox';
import { GALLERY_ALBUMS } from '@/data/gallery-albums';
import { GALLERY_CATEGORY_LABELS } from '@/features/gallery/galleryLabels';
import { formatDateFr } from '@/features/activities/eventUtils';

/** Page de détail d'un album : grille de photos et lightbox. Route : /galerie/:albumId */
export function GalleryAlbumPage() {
  const { albumId } = useParams<{ albumId: string }>();
  const album = GALLERY_ALBUMS.find((item) => item.id === albumId);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  usePageMeta({
    title: album ? album.title : 'Album introuvable',
    description: album?.description,
  });

  if (!album) {
    return (
      <Container className="py-20">
        <EmptyState
          title="Album introuvable"
          description="Cet album n'existe pas ou a été déplacé."
          action={
            <Link to="/galerie" className="text-sm font-medium text-honey-600 hover:text-honey-700">
              Retour à la galerie
            </Link>
          }
        />
      </Container>
    );
  }

  const photos = album.images.filter((photo) => photo.status === 'authorized' || photo.thumbnail);
  const hasPendingOnly = album.images.every((photo) => photo.status === 'pending');

  return (
    <article className="bg-cream-100 py-14 sm:py-20">
      <Container>
        <Link to="/galerie" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
          <ArrowLeft size={14} aria-hidden="true" />
          Toute la galerie
        </Link>

        <header className="mt-8 max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="forest">{GALLERY_CATEGORY_LABELS[album.category]}</Badge>
            {album.date && <span className="text-sm text-ink-soft">{album.date.length === 7 ? album.date : formatDateFr(album.date)}</span>}
          </div>
          <h1 className="page-title mt-4">{album.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-ink-muted">{album.description}</p>
          <p className="mt-3 text-xs text-ink-soft">Source : {album.source}</p>
        </header>

        <div className="mt-12">
          {hasPendingOnly ? (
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
                    className="group block w-full overflow-hidden rounded-xl2 bg-cream-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey-600"
                    aria-label={`Agrandir : ${photo.alt}`}
                  >
                    <img
                      src={photo.thumbnail}
                      alt=""
                      width={photo.width * 150}
                      height={photo.height * 150}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-250 group-hover:scale-[1.02]"
                    />
                  </button>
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
