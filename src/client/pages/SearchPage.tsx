import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAssociationEvents } from '@/hooks/useAssociationEvents';
import { useGalleryAlbums } from '@/hooks/useGalleryAlbums';
import { useResources } from '@/hooks/useResources';
import { useFaq } from '@/hooks/useFaq';
import { SEARCH_GROUPS, SITE_ENTRIES, contentEntries, excerpt, searchEntries, type SearchEntry } from '@/features/search/search';

/**
 * Recherche dans tout le site public. Tout se passe dans le navigateur : les contenus publics
 * sont chargés une fois (activités, documents, albums) puis filtrés à chaque lettre tapée.
 * Le mot cherché reste dans l'adresse (?q=) pour pouvoir revenir en arrière ou partager le lien.
 */
export function SearchPage() {
  usePageMeta({ title: 'Rechercher', description: 'Rechercher sur le site des Ruches de Buc.' });
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const { events, isLoading: loadingEvents } = useAssociationEvents();
  const { resources, isLoading: loadingResources } = useResources();
  const { albums, isLoading: loadingAlbums } = useGalleryAlbums();
  const { faq, isLoading: loadingFaq } = useFaq();
  const loading = loadingEvents || loadingResources || loadingAlbums || loadingFaq;

  const entries = useMemo(
    () => [...SITE_ENTRIES, ...contentEntries(events, resources, albums, faq)],
    [events, resources, albums, faq],
  );
  const results = useMemo(() => searchEntries(entries, query), [entries, query]);
  const hasQuery = query.trim().length >= 2;

  return (
    <section className="bg-cream-100 py-14 sm:py-20">
      <Container className="max-w-3xl">
        <h1 className="page-title">Rechercher</h1>
        <form role="search" className="relative mt-8" onSubmit={(event) => { event.preventDefault(); }}>
          <label htmlFor="site-search" className="sr-only">
            Rechercher sur le site
          </label>
          <Search size={20} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
          <input
            id="site-search"
            type="search"
            autoFocus
            autoComplete="off"
            value={query}
            onChange={(event) => { setParams(event.target.value ? { q: event.target.value } : {}, { replace: true }); }}
            placeholder="Ex. : récolte, formation, miel, cotisation…"
            className="w-full rounded-pill border border-ink/15 bg-white py-4 pl-14 pr-5 text-base text-ink shadow-soft outline-none focus:border-honey-500 focus:ring-2 focus:ring-honey-200"
          />
        </form>

        <div aria-live="polite" className="mt-10">
          {!hasQuery ? (
            <p className="text-ink-muted">Tapez au moins deux lettres : activités, documents, albums photos, recettes et pages du site.</p>
          ) : results.length === 0 ? (
            <p className="text-ink-muted">
              {loading ? 'Recherche en cours…' : `Aucun résultat pour « ${query.trim()} ». Essayez un autre mot.`}
            </p>
          ) : (
            <>
              <p className="text-sm text-ink-soft">
                {results.length} résultat{results.length > 1 ? 's' : ''}
              </p>
              {SEARCH_GROUPS.map((group) => {
                const items = results.filter((entry) => entry.group === group);
                if (items.length === 0) return null;
                return (
                  <div key={group} className="mt-8">
                    <h2 className="font-display text-xl text-ink">{group}</h2>
                    <ul className="mt-3 divide-y divide-ink/10 rounded-xl2 bg-white px-5 shadow-soft">
                      {items.map((entry) => (
                        <li key={`${entry.to}-${entry.title}`}>
                          <ResultLink entry={entry} query={query} />
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </Container>
    </section>
  );
}

function ResultLink({ entry, query }: { entry: SearchEntry; query: string }) {
  const extract = excerpt(entry, query);
  const content = (
    <>
      <span className="font-medium text-ink group-hover:text-honey-700">{entry.title}</span>
      {entry.external && (
        <ArrowUpRight size={14} className="ml-1 inline text-ink-soft" aria-label="(s’ouvre dans un nouvel onglet)" />
      )}
      {entry.detail && <span className="mt-0.5 block text-sm text-ink-muted">{entry.detail}</span>}
      {extract && <span className="mt-1 block text-sm italic text-ink-soft">{extract}</span>}
    </>
  );
  const className = 'group block py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-honey-500';
  if (entry.external) {
    return (
      <a href={entry.to} target="_blank" rel="noopener noreferrer" className={className}>
        {content}
      </a>
    );
  }
  return (
    <Link to={entry.to} className={className}>
      {content}
    </Link>
  );
}
