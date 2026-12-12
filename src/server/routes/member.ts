import { Hono } from 'hono';
import { z } from 'zod';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { memberNews, memberNewsImages, resources, suggestions } from '../../db/schema';
import { serveGalleryPhoto } from './media';
import { getAlbum, listAlbums, listEvents, listNews } from './public';
import { requireCsrf, requireSession } from '../auth';
import { enforceRateLimit } from '../rateLimit';
import type { ActiveSession } from '../auth';
import { getDb } from '../db';
import { ApiError, parseId, parseOrThrow } from '../errors';
import { privateKey } from '../storage';

/** Espace adhérents (/api/private/...) : session adhérent obligatoire, réponses jamais mises en cache. */
export const memberRoutes = new Hono<{ Bindings: Env; Variables: { session: ActiveSession } }>();

memberRoutes.use('*', requireSession('member'));
memberRoutes.use('*', requireCsrf);
memberRoutes.use('*', async (c, next) => {
  await next();
  c.header('Cache-Control', 'private, no-store, max-age=0');
  c.header('Pragma', 'no-cache');
  c.header('X-Content-Type-Options', 'nosniff');
});

/** Planning commun : activités publiques ET réservées aux adhérents. */
memberRoutes.get('/member/events', async (c) => c.json(await listEvents(c.env, ['public', 'members'])));

/** Ressources réservées aux adhérents (les ressources publiques sont sur le site public). */
memberRoutes.get('/member/resources', async (c) => {
  const rows = await getDb(c.env)
    .select()
    .from(resources)
    .where(eq(resources.visibility, 'members'))
    .orderBy(desc(resources.season), asc(resources.id));
  return c.json(
    rows.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      category: r.category,
      type: r.type,
      visibility: r.visibility,
      is_available: r.isAvailable,
      external_url: r.externalUrl,
      file_size: r.fileSize,
      member_section: r.memberSection,
      season: r.season,
      has_cover: r.coverName !== null,
    })),
  );
});

/** Actualités réservées aux adhérents, de la plus récente à la plus ancienne. */
memberRoutes.get('/member/news', async (c) => c.json(await listNews(c.env, 'members', 50)));

/** Albums réservés aux adhérents (les albums publics sont dans la galerie du site). */
memberRoutes.get('/member/albums', async (c) => c.json(await listAlbums(c.env, 'members')));
memberRoutes.get('/member/albums/:id', async (c) => c.json(await getAlbum(c.env, parseId(c.req.param('id')), 'members')));

/** Photo d'un album réservé aux adhérents (ou public) : jamais celle d'un brouillon. */
memberRoutes.get('/member/media/gallery/:name', (c) =>
  serveGalleryPhoto(c.env, c.req.param('name'), (v) => v !== 'draft', 'private, max-age=3600'),
);

/** Photo d'une actualité : jamais accessible sans session adhérent. */
memberRoutes.get('/member/news-photos/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const [photo] = await getDb(c.env)
    .select({ fileName: memberNewsImages.fileName })
    .from(memberNewsImages)
    .innerJoin(memberNews, eq(memberNewsImages.newsId, memberNews.id))
    .where(and(eq(memberNewsImages.id, id), inArray(memberNews.visibility, ['public', 'members'])));
  const object = photo && (await c.env.FILES.get(privateKey(photo.fileName)));
  if (!object) throw new ApiError(404, 'not_found', 'Photo introuvable.');
  return new Response(object.body, { headers: { 'Content-Type': 'image/jpeg' } });
});

const suggestionSchema = z
  .object({
    message: z.string().trim().min(3).max(2000),
    author: z.string().trim().max(100).nullish().transform((value) => value || null),
  })
  .strict();

/** Boîte à idées : une idée, signée ou anonyme, lisible seulement par l'administration. */
memberRoutes.post('/member/suggestions', async (c) => {
  await enforceRateLimit(c, 'suggestion', 5, 60);
  const body: unknown = await c.req.json().catch(() => {
    throw new ApiError(422, 'validation_error', 'Corps de requête JSON attendu.');
  });
  await getDb(c.env).insert(suggestions).values(parseOrThrow(suggestionSchema, body));
  return c.body(null, 204);
});

/** Vignette d'un document, avec les mêmes droits que le document lui-même. */
memberRoutes.get('/member/covers/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const resource = await getDb(c.env).query.resources.findFirst({ where: eq(resources.id, id) });
  const object =
    resource?.coverName && resource.visibility !== 'draft' ? await c.env.FILES.get(privateKey(resource.coverName)) : null;
  if (!object) throw new ApiError(404, 'not_found', 'Image introuvable.');
  return new Response(object.body, { headers: { 'Content-Type': 'image/jpeg' } });
});

/** Téléchargement par identifiant : le nom du fichier n'est jamais fourni par le visiteur. */
memberRoutes.get('/member/documents/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const resource = await getDb(c.env).query.resources.findFirst({ where: eq(resources.id, id) });
  if (
    !resource ||
    !['public', 'members'].includes(resource.visibility) ||
    !resource.isAvailable ||
    !resource.filePath
  ) {
    throw new ApiError(404, 'not_found', 'Document introuvable.');
  }
  const object = await c.env.FILES.get(privateKey(resource.filePath));
  if (!object) throw new ApiError(404, 'not_found', 'Document introuvable.');
  return new Response(object.body, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="document-${String(resource.id)}.pdf"`,
      'Cache-Control': 'private, no-store, max-age=0',
      Pragma: 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    },
  });
});
