import type { SiteImageSlot } from '@/types/siteImages';
import type { EventCategory as EventCategoryType } from '@/types/events';
import type { GalleryCategory as GalleryCategoryType } from '@/types/gallery';
import type { FaqItem } from '@/services/faqService';
import type { MemberSection } from '@/data/member-sections';
import type { SiteImageDto } from '@/services/siteImageService';
import { apiRequest, ApiClientError, API_BASE_URL } from '@/services/api';
import { prepareGalleryPhoto, preparePageImage } from '@/features/admin/imageProcessing';

/**
 * Service d'administration. Le mot de passe admin n'est JAMAIS dans le frontend : il est
 * saisi une fois, envoyé au serveur, et la session est un cookie HttpOnly. Le jeton CSRF
 * est gardé en mémoire uniquement et joint à chaque écriture.
 */

let csrfToken: string | null = null;

export interface AdminSession {
  authenticated: boolean;
  csrfToken: string | null;
}

interface AdminSessionDto {
  authenticated: boolean;
  csrf_token: string | null;
}

function toSession(dto: AdminSessionDto): AdminSession {
  csrfToken = dto.csrf_token;
  return { authenticated: dto.authenticated, csrfToken: dto.csrf_token };
}

export async function getAdminSession(signal?: AbortSignal): Promise<AdminSession> {
  try {
    return toSession(await apiRequest<AdminSessionDto>('/admin/session', { signal }));
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 401) {
      csrfToken = null;
      return { authenticated: false, csrfToken: null };
    }
    throw error;
  }
}

export async function loginAdmin(password: string): Promise<AdminSession> {
  return toSession(await apiRequest<AdminSessionDto>('/admin/login', { method: 'POST', body: { password } }));
}

export async function logoutAdmin(): Promise<void> {
  try {
    await apiRequest<AdminSessionDto>('/admin/logout', {
      method: 'POST',
      headers: csrfToken ? { 'X-CSRF-Token': csrfToken } : undefined,
    });
  } finally {
    csrfToken = null;
  }
}

function requireCsrf(): string {
  if (!csrfToken) {
    throw new ApiClientError('http', 'Session administrateur expirée. Reconnectez-vous.', 401, 'unauthenticated');
  }
  return csrfToken;
}

export interface AlbumInput {
  title: string;
  description: string;
  album_date?: string;
  season?: string;
  category: GalleryCategoryType;
  visibility: 'public' | 'members' | 'draft';
}

export async function createAlbum(input: AlbumInput): Promise<{ id: number }> {
  return apiRequest<{ id: number }>('/admin/albums', {
    method: 'POST',
    body: input,
    headers: { 'X-CSRF-Token': requireCsrf() },
  });
}

/** Envoi multipart : le navigateur règle lui-même l'en-tête Content-Type avec la frontière. */
/** La photo est réduite et nettoyée (métadonnées, GPS) dans le navigateur avant l'envoi. */
export async function uploadPhoto(albumId: number, file: File, caption: string): Promise<{ id: number; status: string }> {
  const { photo, thumbnail } = await prepareGalleryPhoto(file);
  const form = new FormData();
  form.append('file', photo);
  form.append('thumbnail', thumbnail);
  if (caption) form.append('caption', caption);

  return sendMultipart(`/admin/albums/${String(albumId)}/photos`, 'POST', form);
}

export async function uploadResource(form: FormData): Promise<{ id: number; is_available: boolean }> {
  return sendMultipart('/admin/resources', 'POST', form);
}

export type Visibility = 'public' | 'members' | 'draft';
export type ResourceCategory = 'guides' | 'documentation' | 'livres' | 'videos' | 'liens';
export type GalleryCategory = AlbumInput['category'];

export interface AdminResource {
  id: number;
  title: string;
  description: string | null;
  category: ResourceCategory;
  type: string;
  visibility: Visibility;
  is_available: boolean;
  external_url: string | null;
  member_section: MemberSection | null;
  season: string | null;
}

export interface AdminPhoto {
  id: number;
  alt: string;
  caption: string | null;
  status: 'authorized' | 'pending';
  src_path: string | null;
  thumbnail_path: string | null;
}

export interface AdminAlbum {
  id: number;
  title: string;
  description: string;
  album_date: string | null;
  season: string | null;
  category: GalleryCategory;
  visibility: Visibility;
  photos: AdminPhoto[];
}

export interface AdminContent {
  albums: AdminAlbum[];
  resources: AdminResource[];
}

export async function getAdminContent(): Promise<AdminContent> {
  return apiRequest<AdminContent>('/admin/content');
}

export async function updateResource(
  id: number,
  patch: Partial<Pick<AdminResource, 'visibility' | 'title' | 'member_section' | 'season'> & { external_url: string }>,
): Promise<void> {
  await apiRequest(`/admin/resources/${String(id)}`, { method: 'PATCH', body: patch, headers: { 'X-CSRF-Token': requireCsrf() } });
}

export async function deleteResource(id: number): Promise<void> {
  await apiRequest(`/admin/resources/${String(id)}`, { method: 'DELETE', headers: { 'X-CSRF-Token': requireCsrf() } });
}

export async function replaceResourceFile(id: number, file: File): Promise<void> {
  const form = new FormData();
  form.append('file', file);
  await sendMultipart(`/admin/resources/${String(id)}/file`, 'PUT', form);
}

export async function deletePhoto(id: number): Promise<void> {
  await apiRequest(`/admin/photos/${String(id)}`, { method: 'DELETE', headers: { 'X-CSRF-Token': requireCsrf() } });
}

export async function publishAlbumPhotos(albumId: number): Promise<{ published: number }> {
  return apiRequest<{ published: number }>(`/admin/albums/${String(albumId)}/publish`, {
    method: 'POST',
    headers: { 'X-CSRF-Token': requireCsrf() },
  });
}

export async function updatePhoto(
  id: number,
  patch: Partial<{ caption: string | null; status: 'authorized' | 'pending' }>,
): Promise<void> {
  await apiRequest(`/admin/photos/${String(id)}`, { method: 'PATCH', body: patch, headers: { 'X-CSRF-Token': requireCsrf() } });
}

/** Remplace l'image d'une photo : elle repasse « en attente » côté serveur. */
export async function replacePhotoFile(id: number, file: File): Promise<void> {
  const { photo, thumbnail } = await prepareGalleryPhoto(file);
  const form = new FormData();
  form.append('file', photo);
  form.append('thumbnail', thumbnail);
  await sendMultipart(`/admin/photos/${String(id)}/file`, 'PUT', form);
}

export async function updateAlbum(
  id: number,
  patch: Partial<Pick<AdminAlbum, 'title' | 'description' | 'visibility' | 'category' | 'album_date'>>,
): Promise<void> {
  await apiRequest(`/admin/albums/${String(id)}`, { method: 'PATCH', body: patch, headers: { 'X-CSRF-Token': requireCsrf() } });
}

export async function deleteAlbum(id: number): Promise<void> {
  await apiRequest(`/admin/albums/${String(id)}`, { method: 'DELETE', headers: { 'X-CSRF-Token': requireCsrf() } });
}

// ─── Images des pages du site ────────────────────────────────────────────────

export async function getAdminSiteImages(): Promise<SiteImageDto[]> {
  return apiRequest<SiteImageDto[]>('/admin/site-images');
}

export async function replaceSiteImage(slot: SiteImageSlot, file: File, alt: string): Promise<void> {
  const form = new FormData();
  form.append('file', await preparePageImage(file));
  form.append('alt', alt);
  await sendMultipart(`/admin/site-images/${slot}`, 'PUT', form);
}

async function sendMultipart<T>(path: string, method: 'POST' | 'PUT', form: FormData): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      body: form,
      credentials: 'include',
      headers: { 'X-CSRF-Token': requireCsrf() },
    });
  } catch {
    throw new ApiClientError('network', 'Impossible de joindre le serveur. Vérifiez votre connexion.');
  }
  return parseMultipartResponse<T>(response);
}

async function parseMultipartResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    return (await response.json()) as T;
  }
  let message = 'L’envoi a échoué. Vérifiez le fichier et réessayez.';
  try {
    const data = (await response.json()) as { error?: { message?: string } };
    if (data.error?.message) message = data.error.message;
  } catch {
    // Corps non JSON : on garde le message générique
  }
  throw new ApiClientError('http', message, response.status);
}

// ─── Actualités internes (espace adhérents) ─────────────────────────────────

export interface AdminNews {
  id: number;
  title: string;
  body: string;
  /** Jour au format AAAA-MM-JJ */
  news_date: string;
  visibility: Visibility;
  photos: { id: number; alt: string }[];
}

export type AdminNewsInput = Omit<AdminNews, 'id' | 'photos'>;

export async function getAdminNews(): Promise<AdminNews[]> {
  return apiRequest<AdminNews[]>('/admin/news');
}

export async function createNews(input: AdminNewsInput): Promise<unknown> {
  return apiRequest('/admin/news', { method: 'POST', body: input, headers: { 'X-CSRF-Token': requireCsrf() } });
}

export async function updateNews(id: number, patch: AdminNewsInput): Promise<unknown> {
  return apiRequest(`/admin/news/${String(id)}`, {
    method: 'PATCH',
    body: patch,
    headers: { 'X-CSRF-Token': requireCsrf() },
  });
}

export async function addNewsPhoto(newsId: number, file: File, alt: string): Promise<void> {
  const form = new FormData();
  form.append('file', await preparePageImage(file));
  form.append('alt', alt);
  await sendMultipart(`/admin/news/${String(newsId)}/photos`, 'POST', form);
}

export async function deleteNewsPhoto(id: number): Promise<void> {
  await apiRequest(`/admin/news-photos/${String(id)}`, { method: 'DELETE', headers: { 'X-CSRF-Token': requireCsrf() } });
}

export async function deleteNews(id: number): Promise<void> {
  await apiRequest(`/admin/news/${String(id)}`, { method: 'DELETE', headers: { 'X-CSRF-Token': requireCsrf() } });
}

// ─── Événements (planning des activités) ─────────────────────────────────────

export type EventCategory = EventCategoryType;

export interface AdminEvent {
  id: number;
  title: string;
  description: string;
  /** Jour au format AAAA-MM-JJ */
  start_date: string;
  end_date: string | null;
  /** Heure HH:MM, facultative */
  start_time: string | null;
  end_time: string | null;
  /** Plusieurs jours : heures du 2e jour, du 3e jour… */
  day_times: { start_time: string | null; end_time: string | null }[];
  location: string | null;
  category: EventCategory;
  visibility: Visibility;
}

export type AdminEventInput = Omit<AdminEvent, 'id'>;

export async function getAdminEvents(): Promise<AdminEvent[]> {
  return apiRequest<AdminEvent[]>('/admin/events');
}

export async function createEvent(input: AdminEventInput): Promise<AdminEvent> {
  return apiRequest<AdminEvent>('/admin/events', { method: 'POST', body: input, headers: { 'X-CSRF-Token': requireCsrf() } });
}

export async function updateEvent(id: number, patch: Partial<AdminEventInput>): Promise<AdminEvent> {
  return apiRequest<AdminEvent>(`/admin/events/${String(id)}`, {
    method: 'PATCH',
    body: patch,
    headers: { 'X-CSRF-Token': requireCsrf() },
  });
}

export async function deleteEvent(id: number): Promise<void> {
  await apiRequest(`/admin/events/${String(id)}`, { method: 'DELETE', headers: { 'X-CSRF-Token': requireCsrf() } });
}

// ─── Questions fréquentes (page « Nous rejoindre ») ─────────────────────────

export interface AdminSuggestion {
  id: number;
  message: string;
  author: string | null;
  created_at: string;
}

export async function getAdminSuggestions(): Promise<AdminSuggestion[]> {
  return apiRequest<AdminSuggestion[]>('/admin/suggestions');
}

export async function deleteSuggestion(id: number): Promise<void> {
  await apiRequest(`/admin/suggestions/${String(id)}`, { method: 'DELETE', headers: { 'X-CSRF-Token': requireCsrf() } });
}

export type AdminFaqInput = Omit<FaqItem, 'id'>;

export async function getAdminFaq(): Promise<FaqItem[]> {
  return apiRequest<FaqItem[]>('/admin/faq');
}

export async function createFaq(input: AdminFaqInput): Promise<unknown> {
  return apiRequest('/admin/faq', { method: 'POST', body: input, headers: { 'X-CSRF-Token': requireCsrf() } });
}

export async function updateFaq(id: number, input: AdminFaqInput): Promise<unknown> {
  return apiRequest(`/admin/faq/${String(id)}`, { method: 'PATCH', body: input, headers: { 'X-CSRF-Token': requireCsrf() } });
}

export async function moveFaq(id: number, direction: 'up' | 'down'): Promise<void> {
  await apiRequest(`/admin/faq/${String(id)}/move`, {
    method: 'POST',
    body: { direction },
    headers: { 'X-CSRF-Token': requireCsrf() },
  });
}

export async function deleteFaq(id: number): Promise<void> {
  await apiRequest(`/admin/faq/${String(id)}`, { method: 'DELETE', headers: { 'X-CSRF-Token': requireCsrf() } });
}
