import type { AssociationEvent } from '@/types/events';

/**
 * Événements PUBLICS vérifiés de l'association (source : site officiel, audit novembre 2026).
 *
 * ⚠️ Règles :
 * - Ne contient que des événements confirmés par le site officiel.
 * - Les dates non confirmées ne sont PAS inventées : ces événements sont exclus.
 * - Les événements privés ne doivent jamais figurer ici.
 */
export const ASSOCIATION_EVENTS: AssociationEvent[] = [
  {
    id: 'forum-associations-2026',
    title: 'Forum des associations de Buc',
    description:
      'Participation de l\u2019association au forum des associations de Buc, pour échanger avec les personnes souhaitant rejoindre l\u2019association.',
    startDate: '2026-09-05',
    location: 'Buc',
    category: 'forum',
    visibility: 'public',
  },
  {
    id: 'fete-abeille-2027',
    title: 'Fête de l\u2019Abeille',
    description: 'Participation de l\u2019association à la Fête de l\u2019Abeille au Château de Buc.',
    startDate: '2027-05-30',
    location: 'Château de Buc',
    category: 'fete',
    visibility: 'public',
  },
  {
    id: 'masterclasse-reine-2020',
    title: 'Master Classe « Élevage de Reine »',
    description:
      'Master Classe organisée en partenariat avec Les Ruchers de Jouy, chez un apiculteur de Gometz-La-Ville.',
    startDate: '2020-03-07',
    location: 'Gometz-La-Ville (91400)',
    category: 'formation',
    visibility: 'public',
  },
  {
    id: 'premiere-recolte-2019',
    title: 'Première récolte collective',
    description: 'Première miellée collective de l\u2019association, à la Maison des Associations de Buc.',
    startDate: '2019-07-21',
    location: 'Maison des Associations de Buc',
    category: 'recolte',
    visibility: 'public',
  },
];

/** Rendez-vous annuels récurrents, sans date fixe (affichés comme information, pas comme date) */
export const RECURRING_RENDEZVOUS: { id: string; title: string; description: string; category: AssociationEvent['category']; period: string }[] = [
  {
    id: 'fete-rucher-annuelle',
    title: 'Fête du Rucher — Portes ouvertes',
    description: 'Portes ouvertes au rucher.',
    category: 'fete',
    period: 'Chaque année, fin juin',
  },
  {
    id: 'repas-rentree-annuel',
    title: 'Repas de rentrée',
    description: 'Accueil des nouveaux adhérents et retrouvailles.',
    category: 'repas',
    period: 'Chaque année, en septembre',
  },
  {
    id: 'forum-annuel',
    title: 'Forum des associations de Buc',
    description: 'Présence de l\u2019association pour accueillir les futurs adhérents.',
    category: 'forum',
    period: 'Chaque année, en septembre',
  },
  {
    id: 'ag-annuelle',
    title: 'Assemblée générale',
    description: 'Assemblée générale annuelle de l\u2019association.',
    category: 'reunion',
    period: 'Chaque année',
  },
];
