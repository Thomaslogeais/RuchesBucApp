import type { PublicEvent } from '@/types/content';

/**
 * Événements publics de l'association Les Ruches de Buc.
 * Source : https://ruchesdebuc.jimdofree.com/ — Audit novembre 2026.
 *
 * ⚠️ RÈGLES IMPORTANTES :
 * - Ne jamais présenter un événement historique comme un événement futur.
 * - Les événements avec status 'upcoming' sont ceux confirmés sur le site au moment de l'audit.
 * - Les événements avec status 'past' sont des événements historiques (informatifs uniquement).
 * - Les événements avec status 'recurring' se répètent chaque année (sans date fixe).
 * - Ce fichier doit être mis à jour par l'administrateur via l'interface admin (phase 2).
 */
export const PUBLIC_EVENTS: PublicEvent[] = [
  // ─── Événements futurs confirmés (au moment de l'audit, novembre 2026) ───
  {
    id: 'fete-abeille-2027',
    title: 'Fête de l\'Abeille',
    date: '2027-05-30',
    location: 'Château de Buc',
    description: 'Participation de l\'association à la fête de l\'abeille au Château de Buc.',
    category: 'fete',
    status: 'upcoming',
    documentUrl: '/documents/affiche-fete-abeille.pdf',
  },
  {
    id: 'forum-associations-2026',
    title: 'Forum des Associations de Buc',
    date: '2026-09-05',
    location: 'Buc',
    description: 'Participation de l\'association au Forum des associations de Buc. L\'occasion pour les néophytes souhaitant nous rejoindre d\'échanger avec les membres de l\'association.',
    category: 'forum',
    status: 'upcoming',
  },
  {
    id: 'vente-miel',
    title: 'Vente de Miel',
    description: 'Vente de miel de l\'association. Dates et lieu à confirmer.',
    category: 'autre',
    status: 'upcoming',
  },

  // ─── Événements récurrents (sans date fixe) ───────────────────────────────
  {
    id: 'forum-associations-annuel',
    title: 'Forum des Associations de Buc',
    location: 'Buc',
    description: 'Chaque année en septembre, l\'association est présente au Forum des associations de Buc pour accueillir les futurs adhérents.',
    category: 'forum',
    status: 'recurring',
  },
  {
    id: 'fete-rucher-annuelle',
    title: 'Fête du Rucher — Portes ouvertes',
    description: 'Portes ouvertes au rucher, organisées chaque année fin juin.',
    category: 'fete',
    status: 'recurring',
  },
  {
    id: 'repas-rentree-annuel',
    title: 'Repas de rentrée',
    description: 'Chaque septembre, repas de rentrée pour accueillir les nouveaux adhérents et retrouver les anciens.',
    category: 'repas',
    status: 'recurring',
  },
  {
    id: 'ag-annuelle',
    title: 'Assemblée Générale',
    description: 'Assemblée Générale annuelle de l\'association.',
    category: 'reunion',
    status: 'recurring',
  },

  // ─── Événements historiques notables (informatifs) ────────────────────────
  {
    id: 'masterclasse-reine-2020',
    title: 'Master Classe "Élevage de Reine"',
    date: '2020-03-07',
    location: 'Apihappy, Gometz-La-Ville (91400)',
    description: 'Master Classe "Élevage de Reine" en partenariat avec Les Ruchers de Jouy, organisée chez Julien d\'Apihappy. Session de 9h30 à 12h30, sur inscription (20€). Session complète.',
    category: 'masterclasse',
    status: 'past',
  },
  {
    id: 'premiere-recolte-2019',
    title: 'Première récolte collective',
    date: '2019-07-21',
    location: 'Maison des Associations de Buc',
    description: '38 kg de miel récoltés dont 10 kg sur les ruches collectives. 1 pot de 800g distribué à chaque adhérent.',
    category: 'recolte',
    status: 'past',
  },
];

/** Événements futurs uniquement (pour affichage sur la page d'accueil) */
export const UPCOMING_EVENTS = PUBLIC_EVENTS.filter((e) => e.status === 'upcoming');

/** Événements récurrents (pour la page activités) */
export const RECURRING_EVENTS = PUBLIC_EVENTS.filter((e) => e.status === 'recurring');
