import type { Category } from '@/types/category';

/** Libellés des types, communs aux activités et à la galerie. */
export const CATEGORY_LABELS: Record<Category, string> = {
  atelier: 'Atelier',
  autre: 'Autre',
  chantier: 'Chantier',
  evenement: 'Événement',
  extraction: 'Extraction',
  fete: 'Fête',
  formation: 'Formation',
  forum: 'Forum',
  recolte: 'Récolte',
  repas: 'Repas',
  reunion: 'Réunion',
  rucher: 'Rucher',
  sensibilisation: 'Sensibilisation',
  vente: 'Vente',
  visite: 'Visite',
};

/** Types par ordre alphabétique (accents compris), « Autre » en dernier. */
export const CATEGORY_OPTIONS = (Object.keys(CATEGORY_LABELS) as Category[]).sort((a, b) =>
  a === 'autre' ? 1 : b === 'autre' ? -1 : CATEGORY_LABELS[a].localeCompare(CATEGORY_LABELS[b], 'fr'),
);
