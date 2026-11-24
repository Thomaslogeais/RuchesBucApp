// ─── Types de l'interface d'administration ────────────────────────────────────
// Ces types décrivent les entités gérables par l'administrateur.
// En phase 1 : données stockées localement (JSON/localStorage).
// En phase 2 : remplacées par des appels API FastAPI.

export interface Article {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  date: string; // ISO 8601
  imageUrl?: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // ISO 8601
  endDate?: string; // ISO 8601, si événement sur plusieurs jours
  location?: string;
  description: string;
  type: 'reunion' | 'sortie' | 'formation' | 'evenement' | 'autre';
  published: boolean;
}

export interface GalleryItem {
  id: string;
  url: string;
  thumbnailUrl?: string;
  caption?: string;
  season: string; // ex: "2024-2025"
  uploadedAt: string;
}

export interface Document {
  id: string;
  title: string;
  fileUrl: string;
  fileType: 'pdf' | 'doc' | 'xls' | 'other';
  category: 'programme' | 'planning' | 'compte-rendu' | 'administratif' | 'formation' | 'autre';
  season?: string;
  date: string;
  membersOnly: boolean;
}

export interface BureauMember {
  id: string;
  name: string;
  role: string;
  photoUrl?: string;
  order: number; // Pour trier l'affichage
}

// ─── Auth admin (phase 1 — temporaire) ────────────────────────────────────────

export interface AdminAuthState {
  isAuthenticated: boolean;
}

// ─── Types utilitaires ────────────────────────────────────────────────────────

export type AdminSection =
  | 'dashboard'
  | 'actualites'
  | 'evenements'
  | 'galerie'
  | 'documents'
  | 'bureau';

export interface AdminNavItem {
  section: AdminSection;
  label: string;
  path: string;
  icon: string;
}
