// ─── Types des ressources publiques ───────────────────────────────────────────

/** Catégories de ressources affichées sur la page Ressources */
export type ResourceCategory =
  | 'guides'
  | 'documentation'
  | 'livres'
  | 'recettes'
  | 'videos'
  | 'liens';

/** Type technique d'une ressource (détermine l'action proposée) */
export type ResourceType = 'pdf' | 'book' | 'recipe' | 'video' | 'external-link';

/**
 * Statut de disponibilité.
 * - available : fichier présent dans public/ ou lien externe vérifié
 * - pending   : référencé mais pas encore migré (aucun bouton d'action)
 */
export type ResourceAvailability = 'available' | 'pending';

export interface Resource {
  id: string;
  title: string;
  description?: string;
  category: ResourceCategory;
  type: ResourceType;
  /** Date ISO (AAAA-MM-JJ) si connue */
  date?: string;
  /** Taille lisible du fichier, uniquement si connue (ex. "139.9 KB") */
  fileSize?: string;
  /** Chemin local (public/documents/...) pour les documents téléchargeables */
  fileUrl?: string;
  /** URL externe vérifiée */
  externalUrl?: string;
  availability: ResourceAvailability;
  /** Provenance de l'information (page du site officiel) */
  source: string;
  /** Auteur, intervenant ou organisme, si connu */
  creator?: string;
}

/** Les recettes utilisent le type `Recipe` de `types/content.ts` (source unique). */
export type { Recipe } from '@/types/content';
