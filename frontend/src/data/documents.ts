import type { PublicDocument } from '@/types/content';

/**
 * Documents publics de l'association Les Ruches de Buc.
 * Source : https://ruchesdebuc.jimdofree.com/ — Audit novembre 2026.
 *
 * ⚠️ available: false = le fichier est référencé sur Jimdo mais pas encore
 *    déposé dans public/documents/ du nouveau site.
 *    Récupérer chaque fichier manuellement depuis Jimdo.
 *    Voir references/missing-content.md §2 pour la liste complète.
 */
export const PUBLIC_DOCUMENTS: PublicDocument[] = [
  {
    id: 'statuts',
    title: 'Statuts de l\'association',
    fileUrl: '/documents/statuts-association.pdf',
    fileType: 'pdf',
    category: 'statuts',
    membersOnly: false,
    available: false,
  },
  {
    id: 'reglement-interieur',
    title: 'Règlement Intérieur des Ruches de Buc',
    fileUrl: '/documents/reglement-interieur.pdf',
    fileType: 'pdf',
    category: 'reglement',
    size: '611.7 KB',
    membersOnly: false,
    available: false,
  },
  {
    id: 'programme-2025-2026',
    title: 'Programme de la saison 2025-2026',
    fileUrl: '/documents/programme-2025-2026.pdf',
    fileType: 'pdf',
    category: 'programme',
    size: '53.8 KB',
    date: '2025-09-01',
    membersOnly: false,
    available: false,
  },
  {
    id: 'planning-2025-2026',
    title: 'Planning des activités 2025-2026',
    fileUrl: '/documents/planning-activites-2025-2026.pdf',
    fileType: 'pdf',
    category: 'planning',
    size: '429.2 KB',
    date: '2026-03-19',
    membersOnly: false,
    available: false,
  },
  {
    id: 'fiche-visite',
    title: 'Fiche de visite vierge (ruches collectives)',
    fileUrl: '/documents/fiche-visite.pdf',
    fileType: 'pdf',
    category: 'formation',
    size: '75.3 KB',
    membersOnly: false,
    available: false,
  },
  {
    id: 'poids-theorique-ruche',
    title: 'Calcul du poids théorique d\'une ruche',
    fileUrl: '/documents/poids-theorique-ruche.pdf',
    fileType: 'pdf',
    category: 'formation',
    size: '9.5 KB',
    membersOnly: false,
    available: false,
  },
  {
    id: 'analyse-miel-printemps-2022',
    title: 'Analyse de miel de printemps (CETAM, décembre 2022)',
    fileUrl: '/documents/analyse-miel-printemps-2022.pdf',
    fileType: 'pdf',
    category: 'autre',
    size: '279 KB',
    date: '2022-12-01',
    membersOnly: false,
    available: false,
  },
  {
    id: 'analyse-miel-ete-2022',
    title: 'Analyse de miel d\'été (CETAM, décembre 2022)',
    fileUrl: '/documents/analyse-miel-ete-2022.pdf',
    fileType: 'pdf',
    category: 'autre',
    size: '280 KB',
    date: '2022-12-01',
    membersOnly: false,
    available: false,
  },
  {
    id: 'guide-hivernage',
    title: 'Guide des bonnes pratiques de mise en hivernage des colonies',
    fileUrl: '/documents/guide-hivernage.pdf',
    fileType: 'pdf',
    category: 'formation',
    size: '139.9 KB',
    membersOnly: false,
    available: false,
  },
  {
    id: 'guide-debutants',
    title: 'Guide d\'Apiculture pour les débutants',
    fileUrl: '/documents/guide-apiculture-debutants.pdf',
    fileType: 'pdf',
    category: 'formation',
    size: '5.2 MB',
    membersOnly: false,
    available: false,
  },
  {
    id: 'bibliotheque-catalogue',
    title: 'Catalogue de la bibliothèque du Rucher',
    fileUrl: '/documents/bibliotheque-du-rucher.pdf',
    fileType: 'pdf',
    category: 'autre',
    size: '5.2 MB',
    membersOnly: false,
    available: false,
  },
  {
    id: 'affiche-fete-abeille-2027',
    title: 'Affiche — Fête de l\'Abeille 2027',
    fileUrl: '/documents/affiche-fete-abeille-2027.pdf',
    fileType: 'pdf',
    category: 'evenement',
    size: '724.5 KB',
    date: '2027-05-30',
    membersOnly: false,
    available: false,
  },
];

/** Documents déjà disponibles dans public/documents/ */
export const AVAILABLE_DOCUMENTS = PUBLIC_DOCUMENTS.filter((d) => d.available);

/** Documents publics (non réservés aux membres) */
export const PUBLIC_ONLY_DOCUMENTS = PUBLIC_DOCUMENTS.filter((d) => !d.membersOnly);
