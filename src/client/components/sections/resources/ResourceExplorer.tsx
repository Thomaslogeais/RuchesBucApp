import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useResources } from '@/hooks/useResources';
import {
  filterResourcesByCategory,
  searchResources,
  sortResources,
  type CategoryFilter,
  type SortKey,
} from '@/features/resources/resourceUtils';
import { ResourceCard } from './ResourceCard';

const CATEGORY_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'guides', label: 'Guides apicoles' },
  { value: 'documentation', label: 'Documentation' },
  { value: 'livres', label: 'Livres et lectures' },
  { value: 'videos', label: 'Vidéos' },
  { value: 'liens', label: 'Liens utiles' },
];

/** Cartes montrées d’abord sur téléphone. */
const MOBILE_LIMIT = 6;

/**
 * Explorateur de ressources : recherche, filtres par catégorie, tri, cartes et états.
 * Les recettes ont leur propre page de détail (voir RecipesSection).
 */
export function ResourceExplorer() {
  const { resources, isLoading, error, reload } = useResources();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('title');

  const [showAll, setShowAll] = useState(false);

  const visible = useMemo(() => {
    const byCategory = filterResourcesByCategory(resources, category);
    const byQuery = searchResources(byCategory, query);
    return sortResources(byQuery, sortKey);
  }, [resources, category, query, sortKey]);

  return (
    <section aria-labelledby="explorer-heading" className="bg-cream-100 py-12 sm:py-16">
      <Container>
        <h2 id="explorer-heading" className="section-title">
          Guides, documents et <span className="text-highlight">lectures</span>
        </h2>

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full lg:max-w-md">
            <span className="sr-only">Rechercher une ressource</span>
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
              }}
              placeholder="Rechercher un titre, un auteur…"
              className="w-full rounded-pill border border-ink/15 bg-white py-3 pl-11 pr-4 text-sm text-ink placeholder:text-ink-soft focus:border-honey-500 focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              Trier par
              <select
                value={sortKey}
                onChange={(event) => {
                  setSortKey(event.target.value as SortKey);
                }}
                className="rounded-pill border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
              >
                <option value="title">Titre</option>
                <option value="date">Date</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filtrer par catégorie">
          {CATEGORY_OPTIONS.map((option) => {
            const active = category === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCategory(option.value);
                }}
                className={`rounded-pill border px-3 py-1.5 text-xs font-medium transition-colors duration-250 ${
                  active
                    ? 'border-honey-500 bg-honey-500 text-white'
                    : 'border-ink/15 bg-white text-ink-muted hover:border-honey-400 hover:text-ink'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="mt-10" aria-live="polite">
          {isLoading && <LoadingState label="Chargement des ressources…" />}

          {error && (
            <ErrorState description="Les ressources n'ont pas pu être chargées." onRetry={reload} />
          )}

          {!isLoading && !error && visible.length === 0 && (
            <EmptyState
              title="Aucune ressource ne correspond à votre recherche"
              description="Essayez d'autres mots-clés ou réinitialisez les filtres."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('all');
                  }}
                  className="text-sm font-medium text-honey-600 hover:text-honey-700"
                >
                  Réinitialiser
                </button>
              }
            />
          )}

          {!isLoading && !error && visible.length > 0 && (
            <>
              <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((resource, index) => (
                  <li
                    key={resource.id}
                    className={!showAll && index >= MOBILE_LIMIT ? 'max-sm:hidden' : undefined}
                  >
                    <ResourceCard resource={resource} />
                  </li>
                ))}
              </ul>
              {!showAll && visible.length > MOBILE_LIMIT && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAll(true);
                  }}
                  className="mt-6 w-full rounded-pill border border-honey-500 bg-white px-5 py-3 text-sm font-medium text-honey-800 sm:hidden"
                >
                  Tout afficher ({visible.length})
                </button>
              )}
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
