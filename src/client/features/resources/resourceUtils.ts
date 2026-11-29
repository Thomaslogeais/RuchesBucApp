import type { Resource, ResourceCategory } from '@/types/resources';

export type SortKey = 'title' | 'date';
export type CategoryFilter = ResourceCategory | 'all';

/** Normalise un texte pour la recherche : minuscules, sans accents, sans ponctuation superflue */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Recherche textuelle : chaque mot saisi doit apparaître dans le titre, la description
 * ou l'auteur. Insensible à la casse et aux accents. Requête vide = tout.
 */
export function searchResources(resources: Resource[], query: string): Resource[] {
  const terms = normalizeText(query).split(' ').filter(Boolean);
  if (terms.length === 0) return resources;

  return resources.filter((resource) => {
    const haystack = normalizeText(
      [resource.title, resource.description ?? '', resource.creator ?? ''].join(' '),
    );
    return terms.every((term) => haystack.includes(term));
  });
}

/** Filtre par catégorie ('all' = toutes) */
export function filterResourcesByCategory(
  resources: Resource[],
  category: CategoryFilter,
): Resource[] {
  if (category === 'all') return resources;
  return resources.filter((resource) => resource.category === category);
}

/**
 * Tri par titre (alphabétique, français) ou par date.
 * Les ressources sans date sont placées en fin de liste lors d'un tri par date.
 */
export function sortResources(resources: Resource[], key: SortKey, direction: 'asc' | 'desc' = 'asc'): Resource[] {
  const sign = direction === 'asc' ? 1 : -1;
  return [...resources].sort((a, b) => {
    if (key === 'title') {
      return sign * a.title.localeCompare(b.title, 'fr', { sensitivity: 'base' });
    }
    if (!a.date && !b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return sign * a.date.localeCompare(b.date);
  });
}
