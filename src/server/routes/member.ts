import { Hono } from 'hono';
import { asc, desc, eq, inArray } from 'drizzle-orm';
import { memberNews, memberNewsImages, resources } from '../../db/schema';
import { requireSession } from '../auth';
import type { ActiveSession } from '../auth';
import { getDb } from '../db';
import { ApiError, parseId } from '../errors';
import { privateKey } from '../storage';

/** Espace adhérents (/api/private/...) : session adhérent obligatoire, réponses jamais mises en cache. */
export const memberRoutes = new Hono<{ Bindings: Env; Variables: { session: ActiveSession } }>();

memberRoutes.use('*', requireSession('member'));
memberRoutes.use('*', async (c, next) => {
  await next();
  c.header('Cache-Control', 'private, no-store, max-age=0');
  c.header('Pragma', 'no-cache');
  c.header('X-Content-Type-Options', 'nosniff');
});

/** Ressources visibles par les adhérents : publiques ET réservées aux membres. */
memberRoutes.get('/member/resources', async (c) => {
  const rows = await getDb(c.env)
    .select()
    .from(resources)
    .where(inArray(resources.visibility, ['public', 'members']))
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

/** Actualités internes, de la plus récente à la plus ancienne. */
memberRoutes.get('/member/news', async (c) => {
  const db = getDb(c.env);
  const rows = await db.select().from(memberNews).orderBy(desc(memberNews.newsDate)).limit(50);
  const photos = await db
    .select()
    .from(memberNewsImages)
    .where(inArray(memberNewsImages.newsId, rows.map((n) => n.id)))
    .orderBy(asc(memberNewsImages.id));
  return c.json(
    rows.map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      news_date: n.newsDate,
      photos: photos
        .filter((p) => p.newsId === n.id)
        .map((p) => ({ id: p.id, alt: p.alt, width: p.width, height: p.height })),
    })),
  );
});

/** Photo d'une actualité : jamais accessible sans session adhérent. */
memberRoutes.get('/member/news-photos/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const photo = await getDb(c.env).query.memberNewsImages.findFirst({ where: eq(memberNewsImages.id, id) });
  const object = photo && (await c.env.FILES.get(privateKey(photo.fileName)));
  if (!object) throw new ApiError(404, 'not_found', 'Photo introuvable.');
  return new Response(object.body, { headers: { 'Content-Type': 'image/jpeg' } });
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
