// ─── Types des événements et du calendrier apicole ───────────────────────────
// Dates au format ISO 8601 (YYYY-MM-DD ou YYYY-MM-DDTHH:mm).
// Les événements PRIVÉS ne doivent jamais figurer dans les fichiers publics du frontend.

/** Catégorie d'un événement public */
export type EventCategory =
  | 'formation'
  | 'visite'
  | 'recolte'
  | 'sensibilisation'
  | 'forum'
  | 'fete'
  | 'repas'
  | 'reunion'
  | 'extraction'
  | 'vente'
  | 'autre';

/**
 * Visibilité d'un événement.
 * - public : affiché sur le site
 * - members : réservé aux adhérents (jamais chargé côté public en phase 1-2)
 * - draft : non publié
 */
export type EventVisibility = 'public' | 'members' | 'draft';

/** Événement de l'association */
export interface AssociationEvent {
  id: string;
  title: string;
  description: string;
  /** Date de début, ISO 8601 */
  startDate: string;
  /** Date de fin, ISO 8601 (optionnelle) */
  endDate?: string;
  /** Heure de début, HH:MM (heure de Paris) */
  startTime?: string;
  /** Heure de fin, HH:MM */
  endTime?: string;
  /** Sur plusieurs jours : heures des jours suivants (2e jour, 3e jour…) */
  dayTimes?: { startTime?: string; endTime?: string }[];
  location?: string;
  category: EventCategory;
  /** Chemin d'image local (public/images/...) — jamais une URL externe aléatoire */
  image?: string;
  visibility: EventVisibility;
  /** true pour les données de démonstration (dev uniquement) */
  isDemo?: boolean;
}

/** Saisons apicoles (calendrier pédagogique) */
export type ApiarySeason = 'printemps' | 'ete' | 'automne' | 'hiver';

/** Travail apicole typique d'une saison (pédagogique, non officiel) */
export interface ApiaryWorkItem {
  id: string;
  label: string;
  description: string;
}

/** Entrée du calendrier pédagogique apicole */
export interface ApiarySeasonInfo {
  season: ApiarySeason;
  label: string;
  /** Mois indicatifs, à titre pédagogique */
  months: string;
  works: ApiaryWorkItem[];
}

/** Activité proposée par l'association */
export interface AssociationActivity {
  id: string;
  title: string;
  description: string;
  /** Source : page du site officiel dont provient l'information */
  source: 'programme' | 'activites-rucher' | 'ruches-collectives';
}
