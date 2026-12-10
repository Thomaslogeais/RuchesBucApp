import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { AlbumGrid } from '@/components/sections/gallery/AlbumGrid';
import { useGalleryAlbums } from '@/hooks/useGalleryAlbums';
import { memberGalleryService } from '@/services/galleryService';

export const MEMBER_GALLERY_PATH = '/adherents/espace/galerie';

/** Albums réservés aux adhérents (les albums publics sont dans la galerie du site). */
export function MemberGalleryPage() {
  const { albums, isLoading, error } = useGalleryAlbums(memberGalleryService);
  return (
    <Container className="py-10 sm:py-14">
      <h2 className="sr-only">Galerie des adhérents</h2>
      {isLoading && <LoadingState label="Chargement des albums…" />}
      {error && <ErrorState description={error} />}
      {!isLoading && !error && albums.length === 0 && (
        <EmptyState title="Aucun album réservé aux adhérents pour le moment" />
      )}
      {albums.length > 0 && <AlbumGrid albums={albums} basePath={MEMBER_GALLERY_PATH} />}
    </Container>
  );
}
