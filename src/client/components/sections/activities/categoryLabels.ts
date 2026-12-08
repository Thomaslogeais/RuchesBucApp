import type { EventCategory } from '@/types/events';

/** Libellés français des catégories d'événements (partagés par toute la page Activités) */
export const CATEGORY_LABELS: Record<EventCategory, string> = {
  formation: 'Formation',
  visite: 'Visite',
  recolte: 'Récolte',
  sensibilisation: 'Sensibilisation',
  forum: 'Forum',
  fete: 'Fête',
  repas: 'Repas',
  reunion: 'Réunion',
  extraction: 'Extraction',
  vente: 'Vente',
  autre: 'Autre',
};

/** Catégories proposées dans les filtres ('all' = toutes) */
export const FILTER_CATEGORIES = [
  'all',
  'formation',
  'visite',
  'recolte',
  'sensibilisation',
  'forum',
  'fete',
  'repas',
  'reunion',
  'extraction',
  'vente',
  'autre',
] as const;
