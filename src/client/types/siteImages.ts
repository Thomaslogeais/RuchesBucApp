/** Emplacements d'image des pages publiques (identiques à SiteImageSlot côté backend). */
export type SiteImageSlot =
  | 'home-hero'
  | 'home-formations'
  | 'home-ruchers'
  | 'home-recoltes'
  | 'home-about'
  | 'association-hero'
  | 'association-history'
  | 'association-operating'
  | 'activities-hero'
  | 'join-hero'
  | 'operating-activites'
  | 'operating-debutants'
  | 'operating-ruchers'
  | 'board-president'
  | 'board-tresorier'
  | 'board-vice-president'
  | 'board-secretaire';

/** Image affichée à un emplacement : celle choisie par l'admin, ou l'image par défaut. */
export interface SiteImage {
  src: string;
  alt: string;
  /** true si l'admin a remplacé l'image par défaut */
  custom: boolean;
}

export interface SiteImageSlotInfo {
  slot: SiteImageSlot;
  /** Libellé affiché dans l'administration */
  label: string;
  /** Page où l'image apparaît */
  page: string;
  defaultSrc: string;
  defaultAlt: string;
}
