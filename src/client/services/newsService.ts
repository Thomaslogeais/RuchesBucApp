import { apiRequest } from '@/services/api';

/** Actualité publique (GET /api/news : les 3 dernières). */
export interface PublicNews {
  id: number;
  title: string;
  body: string;
  /** Jour au format AAAA-MM-JJ */
  news_date: string;
  photos: { id: number; alt: string; width: number; height: number }[];
}

export async function getPublicNews(): Promise<PublicNews[]> {
  return apiRequest<PublicNews[]>('/news');
}

/** Photo d'une actualité publique. */
export function publicNewsPhotoUrl(id: number): string {
  return `/api/news-photos/${String(id)}`;
}
