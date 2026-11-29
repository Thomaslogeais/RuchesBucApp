// ─── Types de contenu public — Les Ruches de Buc ─────────────────────────────
// Source : https://ruchesdebuc.jimdofree.com/ — Audit novembre 2026
// ⚠️ Ne jamais inventer de valeurs sans source officielle.

export interface Apiary {
  id: string;
  name: string;
  description: string;
  openedYear: number;
  landPartner?: string;
  gpsCoordinates?: { lat: number; lng: number };
}

export interface SeasonStats {
  members?: number;
  associativeHives?: number;
  memberHives?: number;
  teachingHives?: number;
  apiaryCount?: number;
  associationHoneyKg?: number;
  memberHoneyKg?: number;
}

export type DataReliability = 'confirmed' | 'approximate' | 'conflicting' | 'unknown';

export interface Season {
  number: number;
  startYear: number;
  endYear: number;
  label: string;
  stats?: SeasonStats;
  highlights: string[];
  dataReliability: DataReliability;
  dataNote?: string;
}

export interface BureauMemberPublic {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  order: number;
  photoUrl?: string;
}

export type PartnerType =
  | 'affiliation'
  | 'territorial'
  | 'formation'
  | 'laboratoire'
  | 'fournisseur';

export interface Partner {
  id: string;
  name: string;
  type: PartnerType;
  role: string;
  since?: number;
  isActive: boolean | null;
  url?: string;
  /** Confirmer avec l'asso avant de citer les fournisseurs */
  publicMention: boolean;
}

export interface Recipe {
  id: string;
  title: string;
  author?: string;
  ingredients: string[];
  steps: string[];
  temperature?: number;
  cookingTimeMin?: number;
  cookingTimeMax?: number;
  notes?: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  publisher?: string;
  collection?: string;
  year?: number;
  isbn?: string;
  availableFrom?: string;
  description?: string;
}

export type LearningResourceType = 'pdf-guide' | 'video-replay' | 'mooc' | 'external-link';

export interface LearningResource {
  id: string;
  title: string;
  type: LearningResourceType;
  description?: string;
  url?: string;
  fileSize?: string;
  date?: string;
  speakers?: string[];
  organization?: string;
}

export type EventStatus = 'upcoming' | 'past' | 'recurring';
export type EventCategory =
  | 'forum' | 'fete' | 'formation' | 'repas'
  | 'reunion' | 'masterclasse' | 'recolte' | 'autre';

export interface PublicEvent {
  id: string;
  title: string;
  date?: string;
  location?: string;
  description?: string;
  category: EventCategory;
  status: EventStatus;
  documentUrl?: string;
  registrationRequired?: boolean;
}

export interface GalleryMoment {
  id: string;
  caption: string;
  date?: string;
  season?: string;
  /**
   * Intentionnellement absent jusqu'à obtention des autorisations
   * de publication auprès de l'association.
   */
  imageUrl?: string;
  tags?: string[];
}

export type DocumentCategory =
  | 'programme' | 'planning' | 'reglement' | 'statuts'
  | 'analyse' | 'formation' | 'administratif' | 'evenement' | 'autre';

export interface PublicDocument {
  id: string;
  title: string;
  fileUrl: string;
  fileType: 'pdf' | 'jpg' | 'png' | 'doc' | 'other';
  category: DocumentCategory;
  size?: string;
  date?: string;
  membersOnly: boolean;
  /** true si le fichier est déjà présent dans public/documents/ */
  available: boolean;
}
