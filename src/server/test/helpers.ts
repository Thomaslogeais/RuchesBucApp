import { env, exports } from 'cloudflare:workers';
import {
  events,
  galleryAlbums,
  galleryImages,
  loginAttempts,
  memberNews,
  memberNewsImages,
  rateLimits,
  resources,
  sessions,
  siteImages,
  suggestions,
} from '../../db/schema';
import { getDb } from '../db';

/** Vide toutes les tables et le bucket R2 de test : chaque test part d'un état connu. */
export async function resetState(): Promise<void> {
  const db = getDb(env);
  for (const table of [memberNewsImages, galleryImages, galleryAlbums, events, resources, siteImages, sessions, loginAttempts, rateLimits, memberNews, suggestions]) {
    await db.delete(table);
  }
  const listed = await env.FILES.list();
  if (listed.objects.length) await env.FILES.delete(listed.objects.map((o) => o.key));
}

export function api(path: string, init?: RequestInit): Promise<Response> {
  return exports.default.fetch(`https://ruches.test${path}`, init);
}

export async function json<T>(response: Response): Promise<T> {
  return (await response.json());
}

/** Nom d'image valide (32 caractères hexadécimaux + .jpg). */
export function mediaName(seed: string): string {
  return `${seed.repeat(32).slice(0, 32)}.jpg`;
}
