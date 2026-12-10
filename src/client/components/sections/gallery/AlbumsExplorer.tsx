import { useMemo, useState } from 'react';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useGalleryAlbums } from '@/hooks/useGalleryAlbums';
import {
  filterAlbumsByCategory,
  filterAlbumsBySeason,
  getAvailableSeasons,
  sortAlbumsNewestFirst,
  type CategoryFilter,
} from '@/features/gallery/galleryUtils';
import { GALLERY_CATEGORY_LABELS } from '@/features/gallery/galleryLabels';
import { CATEGORY_OPTIONS } from '@/data/categories';
import { AlbumGrid } from './AlbumGrid';

/** Liste des albums avec filtres par catégorie et par saison, tri le plus récent d'abord. */
export function AlbumsExplorer() {
  const { albums, isLoading, error } = useGalleryAlbums();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [season, setSeason] = useState<string>('');

  const seasons = useMemo(() => getAvailableSeasons(albums), [albums]);
  // Filtres : seulement les types présents, par ordre alphabétique
  const filters = useMemo<CategoryFilter[]>(
    () => ['all', ...CATEGORY_OPTIONS.filter((c) => albums.some((a) => a.category === c))],
    [albums],
  );
  const visible = useMemo(
    () => sortAlbumsNewestFirst(filterAlbumsBySeason(filterAlbumsByCategory(albums, category), season)),
    [albums, category, season],
  );

  return (
    <section aria-labelledby="albums-heading" className="bg-cream-100 py-14 sm:py-20">
      <Container>
        <h2 id="albums-heading" className="section-title">
          Les <span className="text-highlight">albums</span>
        </h2>

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par catégorie">
            {filters.map((value) => {
              const active = category === value;
              const label = value === 'all' ? 'Toutes' : GALLERY_CATEGORY_LABELS[value];
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategory(value);
                  }}
                  className={`rounded-pill border px-3 py-1.5 text-xs font-medium transition-colors duration-250 ${
                    active
                      ? 'border-honey-500 bg-honey-500 text-white'
                      : 'border-ink/15 bg-white text-ink-muted hover:border-honey-400 hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {seasons.length > 0 && (
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              Saison
              <select
                value={season}
                onChange={(event) => {
                  setSeason(event.target.value);
                }}
                className="rounded-pill border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
              >
                <option value="">Toutes</option>
                {seasons.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="mt-10">
          {isLoading && <LoadingState label="Chargement de la galerie…" />}
          {error && <ErrorState description={error} />}
          {!isLoading && !error && visible.length === 0 && (
            <EmptyState
              title="Aucun album pour ces filtres"
              description="Essayez une autre catégorie ou une autre saison."
            />
          )}
          {!isLoading && !error && visible.length > 0 && <AlbumGrid albums={visible} />}
        </div>
      </Container>
    </section>
  );
}
