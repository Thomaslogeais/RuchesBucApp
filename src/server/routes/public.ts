import { Hono } from 'hono';
import { and, asc, desc, eq, inArray, isNotNull, sql } from 'drizzle-orm';
import { events, faqItems, galleryAlbums, galleryImages, memberNews, memberNewsImages, resources, siteImages } from '../../db/schema';
import type { AlbumRow, ImageRow, ResourceRow, Visibility } from '../../db/schema';
import { getDb } from '../db';
import { ApiError, parseId } from '../errors';
import { privateKey } from '../storage';

/**
 * API publique : contenus « public » uniquement. Les brouillons, les contenus réservés
 * aux adhérents et les photos en attente ne sont jamais renvoyés ici.
 * Format des réponses identique à l'ancienne API (champs en snake_case).
 */
export const publicRoutes = new Hono<{ Bindings: Env }>();

/** Activités des visibilités demandées (public seul ici ; public + adhérents dans l'espace adhérents). */
export async function listEvents(env: Env, visibilities: Visibility[]) {
  const rows = await getDb(env)
    .select()
    .from(events)
    .where(inArray(events.visibility, visibilities))
    .orderBy(asc(events.startDate), asc(events.startTime));
  return rows.map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      start_date: e.startDate,
      end_date: e.endDate,
      start_time: e.startTime,
      end_time: e.endTime,
      day_times: e.dayTimes ?? [],
      location: e.location,
      category: e.category,
      image_path: e.imagePath,
      visibility: e.visibility,
  }));
}

publicRoutes.get('/events', async (c) => c.json(await listEvents(c.env, ['public'])));

function resourceOut(r: ResourceRow) {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    category: r.category,
    type: r.type,
    creator: r.creator,
    resource_date: r.resourceDate,
    file_size: r.fileSize,
    // Le nom de fichier interne n'est jamais exposé : seulement l'existence du document
    file_path: null,
    has_file: Boolean(r.isAvailable && r.filePath),
    external_url: r.externalUrl,
  };
}

publicRoutes.get('/resources', async (c) => {
  const rows = await getDb(c.env)
    .select()
    .from(resources)
    .where(eq(resources.visibility, 'public'))
    .orderBy(asc(resources.title));
  return c.json(rows.map(resourceOut));
});

/** Téléchargement d'un document PUBLIC disponible. Les documents réservés passent par l'espace adhérents. */
publicRoutes.get('/resources/:id/file', async (c) => {
  const id = parseId(c.req.param('id'));
  const resource = await getDb(c.env).query.resources.findFirst({ where: eq(resources.id, id) });
  if (!resource || resource.visibility !== 'public' || !resource.isAvailable || !resource.filePath) {
    throw new ApiError(404, 'not_found', 'Document introuvable.');
  }
  const object = await c.env.FILES.get(privateKey(resource.filePath));
  if (!object) throw new ApiError(404, 'not_found', 'Document introuvable.');
  return new Response(object.body, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="document-${String(resource.id)}.pdf"`,
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
});

function photoOut(p: ImageRow) {
  return {
    id: p.id,
    alt: p.alt,
    caption: p.caption,
    src_path: p.srcPath,
    thumbnail_path: p.thumbnailPath,
    width: p.width,
    height: p.height,
    status: p.status,
  };
}

function albumSummary(album: AlbumRow, authorizedPhotos: ImageRow[]) {
  return {
    id: album.id,
    title: album.title,
    description: album.description,
    album_date: album.albumDate,
    season: album.season,
    category: album.category,
    photo_count: authorizedPhotos.length,
    cover_thumbnail_path: authorizedPhotos[0]?.thumbnailPath ?? null,
  };
}

async function authorizedPhotosByAlbum(env: Env, albumIds: number[]): Promise<Map<number, ImageRow[]>> {
  const byAlbum = new Map<number, ImageRow[]>();
  if (albumIds.length === 0) return byAlbum;
  // Seules les photos autorisées : une photo en attente n'est jamais publique
  const photos = await getDb(env)
    .select()
    .from(galleryImages)
    .where(and(inArray(galleryImages.albumId, albumIds), eq(galleryImages.status, 'authorized')))
    .orderBy(asc(galleryImages.position), asc(galleryImages.id));
  for (const photo of photos) {
    byAlbum.set(photo.albumId, [...(byAlbum.get(photo.albumId) ?? []), photo]);
  }
  return byAlbum;
}

/** Albums d'une visibilité : 'public' pour la galerie du site, 'members' pour l'espace adhérents. */
export async function listAlbums(env: Env, visibility: Visibility) {
  const albums = await getDb(env)
    .select()
    .from(galleryAlbums)
    .where(eq(galleryAlbums.visibility, visibility))
    .orderBy(desc(galleryAlbums.albumDate));
  const photos = await authorizedPhotosByAlbum(
    env,
    albums.map((a) => a.id),
  );
  return albums.map((album) => albumSummary(album, photos.get(album.id) ?? []));
}

publicRoutes.get('/albums', async (c) => c.json(await listAlbums(c.env, 'public')));

/** Photos publiées tirées au hasard, pour l'aperçu de la page d'accueil. */
publicRoutes.get('/gallery-preview', async (c) => {
  const rows = await getDb(c.env)
    .select({
      id: galleryImages.id,
      album_id: galleryImages.albumId,
      alt: galleryImages.alt,
      thumbnail_path: galleryImages.thumbnailPath,
    })
    .from(galleryImages)
    .innerJoin(galleryAlbums, eq(galleryImages.albumId, galleryAlbums.id))
    .where(
      and(
        eq(galleryAlbums.visibility, 'public'),
        eq(galleryImages.status, 'authorized'),
        isNotNull(galleryImages.thumbnailPath),
      ),
    )
    .orderBy(sql`RANDOM()`)
    .limit(8);
  c.header('Cache-Control', 'no-store');
  return c.json(rows);
});

export async function getAlbum(env: Env, id: number, visibility: Visibility) {
  const album = await getDb(env).query.galleryAlbums.findFirst({
    where: and(eq(galleryAlbums.id, id), eq(galleryAlbums.visibility, visibility)),
  });
  if (!album) throw new ApiError(404, 'not_found', "Cet album n'existe pas.");
  const photos = (await authorizedPhotosByAlbum(env, [album.id])).get(album.id) ?? [];
  return { ...albumSummary(album, photos), images: photos.map(photoOut) };
}

publicRoutes.get('/albums/:id', async (c) => c.json(await getAlbum(c.env, parseId(c.req.param('id')), 'public')));

/** Actualités d'une visibilité, de la plus récente à la plus ancienne, avec leurs photos. */
export async function listNews(env: Env, visibility: Visibility, limit: number) {
  const db = getDb(env);
  const rows = await db
    .select()
    .from(memberNews)
    .where(eq(memberNews.visibility, visibility))
    .orderBy(desc(memberNews.newsDate), desc(memberNews.id))
    .limit(limit);
  const photos =
    rows.length === 0
      ? []
      : await db
          .select()
          .from(memberNewsImages)
          .where(inArray(memberNewsImages.newsId, rows.map((n) => n.id)))
          .orderBy(asc(memberNewsImages.id));
  return rows.map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    news_date: n.newsDate,
    photos: photos
      .filter((p) => p.newsId === n.id)
      .map((p) => ({ id: p.id, alt: p.alt, width: p.width, height: p.height })),
  }));
}

/** Les 3 dernières actualités publiques (accueil du site). */
publicRoutes.get('/news', async (c) => c.json(await listNews(c.env, 'public', 3)));

/** Photo d'une actualité publique (les photos d'actualités sont rangées dans la partie privée de R2). */
publicRoutes.get('/news-photos/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const [photo] = await getDb(c.env)
    .select({ fileName: memberNewsImages.fileName })
    .from(memberNewsImages)
    .innerJoin(memberNews, eq(memberNewsImages.newsId, memberNews.id))
    .where(and(eq(memberNewsImages.id, id), eq(memberNews.visibility, 'public')));
  const object = photo && (await c.env.FILES.get(privateKey(photo.fileName)));
  if (!object) throw new ApiError(404, 'not_found', 'Photo introuvable.');
  return new Response(object.body, {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' },
  });
});

/** Images choisies par l'administration. Un emplacement absent garde son image par défaut. */
publicRoutes.get('/site-images', async (c) => {
  const rows = await getDb(c.env).select().from(siteImages);
  c.header('Cache-Control', 'public, max-age=60');
  return c.json(
    rows.map((image) => ({
      slot: image.slot,
      src_path: image.srcPath,
      alt: image.alt,
      width: image.width,
      height: image.height,
    })),
  );
});

/** Questions fréquentes de la page « Nous rejoindre », dans l'ordre choisi par l'administration. */
publicRoutes.get('/faq', async (c) => {
  const rows = await getDb(c.env).select().from(faqItems).orderBy(asc(faqItems.position), asc(faqItems.id));
  return c.json(rows.map((f) => ({ id: f.id, question: f.question, answer: f.answer })));
});
