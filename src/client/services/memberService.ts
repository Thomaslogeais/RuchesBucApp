import type { MemberSection } from '@/data/member-sections';
import { apiRequest, ApiClientError } from '@/services/api';

/**
 * Espace adhérents : appels à l'API. Le cookie de session est HttpOnly : il est invisible
 * pour JavaScript et n'est jamais stocké par le frontend. Le jeton CSRF est gardé en
 * mémoire uniquement, et renvoyé par le serveur à chaque connexion ou vérification.
 */

export interface MemberSessionState {
  authenticated: boolean;
  csrfToken: string | null;
  expiresAt: string | null;
}

interface SessionDto {
  authenticated: boolean;
  csrf_token: string | null;
  expires_at: string | null;
}

export interface MemberDocument {
  id: number;
  title: string;
  description: string | null;
  category: string;
  type: string;
  is_available: boolean;
  external_url: string | null;
  file_size: string | null;
  member_section: MemberSection | null;
  season: string | null;
  has_cover: boolean;
}

export interface MemberNews {
  id: number;
  title: string;
  body: string;
  /** Jour au format AAAA-MM-JJ */
  news_date: string;
  photos: { id: number; alt: string; width: number; height: number }[];
}

function toState(dto: SessionDto): MemberSessionState {
  return { authenticated: dto.authenticated, csrfToken: dto.csrf_token, expiresAt: dto.expires_at };
}

const UNAUTHENTICATED: MemberSessionState = { authenticated: false, csrfToken: null, expiresAt: null };

/** Mémoire de session côté client (jamais persistée). */
let csrfTokenInMemory: string | null = null;

export function setCsrfToken(token: string | null): void {
  csrfTokenInMemory = token;
}

export async function getMemberSession(signal?: AbortSignal): Promise<MemberSessionState> {
  try {
    const state = toState(await apiRequest<SessionDto>('/auth/member/session', { signal }));
    setCsrfToken(state.csrfToken);
    return state;
  } catch (error) {
    // Seul un refus du serveur signifie « pas connecté ». Une requête annulée (page quittée) ou
    // une erreur réseau ne dit rien de la session : on ne suppose pas l'état, on le signale
    if (!(error instanceof ApiClientError) || error.kind !== 'http') throw error;
    setCsrfToken(null);
    return UNAUTHENTICATED;
  }
}

export async function loginMember(password: string): Promise<MemberSessionState> {
  const state = toState(
    await apiRequest<SessionDto>('/auth/member/login', {
      method: 'POST',
      body: { password },
    }),
  );
  setCsrfToken(state.csrfToken);
  return state;
}

export async function logoutMember(): Promise<void> {
  try {
    // Le CSRF est exigé par les routes d'état : on le joint quand on le connaît
    await apiRequest<SessionDto>('/auth/member/logout', {
      method: 'POST',
      headers: csrfTokenInMemory ? { 'X-CSRF-Token': csrfTokenInMemory } : undefined,
    });
  } finally {
    setCsrfToken(null);
  }
}

export async function listMemberDocuments(signal?: AbortSignal): Promise<MemberDocument[]> {
  return apiRequest<MemberDocument[]>('/private/member/resources', { signal });
}

export async function listMemberNews(signal?: AbortSignal): Promise<MemberNews[]> {
  return apiRequest<MemberNews[]>('/private/member/news', { signal });
}

/** Boîte à idées : `author` vide = idée anonyme. */
export async function sendSuggestion(input: { message: string; author: string }): Promise<void> {
  await apiRequest('/private/member/suggestions', {
    method: 'POST',
    body: input,
    headers: csrfTokenInMemory ? { 'X-CSRF-Token': csrfTokenInMemory } : undefined,
  });
}

/** Adresse du téléchargement authentifié : le cookie de session est envoyé par le navigateur. */
export function memberDocumentUrl(filename: string): string {
  return `${API_BASE_URL_FOR_DOWNLOAD}/private/member/documents/${encodeURIComponent(filename)}`;
}

/** Vignette d'un document : servie uniquement avec la session adhérent. */
export function memberCoverUrl(id: number): string {
  return `${API_BASE_URL_FOR_DOWNLOAD}/private/member/covers/${String(id)}`;
}

/** Photo d'une actualité : servie uniquement avec la session adhérent. */
export function memberNewsPhotoUrl(id: number): string {
  return `${API_BASE_URL_FOR_DOWNLOAD}/private/member/news-photos/${String(id)}`;
}

const API_BASE_URL_FOR_DOWNLOAD = '/api';
