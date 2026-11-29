import { Hono } from 'hono';
import { ApiError } from '../errors';
import { isPublicFolder, MEDIA_NAME, publicKey } from '../storage';

/**
 * Images publiées (galerie, pages), lues dans R2. Les noms étant aléatoires et jamais
 * réutilisés, la réponse peut être mise en cache longtemps par le navigateur.
 */
export const mediaRoutes = new Hono<{ Bindings: Env }>();

mediaRoutes.get('/media/:folder/:name', async (c) => {
  const { folder, name } = c.req.param();
  if (!isPublicFolder(folder) || !MEDIA_NAME.test(name)) {
    throw new ApiError(404, 'not_found', 'Image introuvable.');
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
