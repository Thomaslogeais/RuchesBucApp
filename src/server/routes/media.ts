import { Hono } from 'hono';
import { eq, or } from 'drizzle-orm';
import { galleryAlbums, galleryImages } from '../../db/schema';
import type { Visibility } from '../../db/schema';
import { getDb } from '../db';
import { ApiError } from '../errors';
import { isPublicFolder, MEDIA_NAME, publicKey, publicMediaPath } from '../storage';

/**
 * Images publiées (galerie, pages), lues dans R2. Les noms étant aléatoires et jamais
 * réutilisés, la réponse peut être mise en cache longtemps par le navigateur.
 * Une photo d'album non public n'est jamais servie ici : elle passe par l'espace adhérents
 * ou l'administration (/api/...), où le cookie de session est envoyé et vérifié.
 */
export const mediaRoutes = new Hono<{ Bindings: Env }>();

/** Visibilité de l'album d'une photo de galerie (null : fichier inconnu). */
export async function galleryPhotoVisibility(env: Env, name: string): Promise<Visibility | null> {
  const path = publicMediaPath('gallery', name);
  const [row] = await getDb(env)
    .select({ visibility: galleryAlbums.visibility })
    .from(galleryImages)
    .innerJoin(galleryAlbums, eq(galleryImages.albumId, galleryAlbums.id))
    .where(or(eq(galleryImages.srcPath, path), eq(galleryImages.thumbnailPath, path)))
    .limit(1);
  return row?.visibility ?? null;
}

/** Lit une image de galerie si son nom est valide et si `allowed` accepte la visibilité de son album. */
export async function serveGalleryPhoto(
  env: Env,
  name: string,
  allowed: (visibility: Visibility) => boolean,
  cacheControl: string,
): Promise<Response> {
  const visibility = MEDIA_NAME.test(name) ? await galleryPhotoVisibility(env, name) : null;
  const object = visibility && allowed(visibility) ? await env.FILES.get(publicKey('gallery', name)) : null;
  if (!object) throw new ApiError(404, 'not_found', 'Image introuvable.');
  return new Response(object.body, {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': cacheControl, 'X-Content-Type-Options': 'nosniff', ETag: object.httpEtag },
  });
}

mediaRoutes.get('/media/:folder/:name', async (c) => {
  const { folder, name } = c.req.param();
  if (!isPublicFolder(folder) || !MEDIA_NAME.test(name)) {
    throw new ApiError(404, 'not_found', 'Image introuvable.');
  }
  if (folder === 'gallery') {
    return serveGalleryPhoto(c.env, name, (v) => v === 'public', 'public, max-age=31536000, immutable');
  }
  const object = await c.env.FILES.get(publicKey(folder, name));
  if (!object) throw new ApiError(404, 'not_found', 'Image introuvable.');
  return new Response(object.body, {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      ETag: object.httpEtag,
    },
  });
});
