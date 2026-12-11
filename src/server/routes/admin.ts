import { Hono } from 'hono';
import { and, asc, desc, eq, max } from 'drizzle-orm';
import { z } from 'zod';
import {
  EVENT_CATEGORIES,
  GALLERY_CATEGORIES,
  MEMBER_SECTIONS,
  PHOTO_STATUSES,
  RESOURCE_CATEGORIES,
  RESOURCE_TYPES,
  SITE_IMAGE_SLOTS,
  VISIBILITIES,
  events,
  faqItems,
  galleryAlbums,
  galleryImages,
  memberNews,
  memberNewsImages,
  resources,
  siteImages,
  suggestions,
} from '../../db/schema';
import type { DayTime, EventRow, FaqRow, NewsRow } from '../../db/schema';
import { requireCsrf, requireSession } from '../auth';
import { serveGalleryPhoto } from './media';
import type { ActiveSession } from '../auth';
import { getDb } from '../db';
import { ApiError, parseId, parseOrThrow } from '../errors';
import { MAX_IMAGE_WIDTH, MAX_THUMBNAIL_WIDTH, readJpegUpload, readPdfUpload } from '../images';
import {
  deletePrivateFile,
  deletePublicMedia,
  privateKey,
  publicKey,
  publicMediaPath,
  randomName,
} from '../storage';
import type { PublicFolder } from '../storage';

/**
 * Administration (/api/admin/...) : session admin obligatoire, jeton CSRF pour toute écriture.
 * Mêmes adresses et mêmes réponses que l'ancienne API Python.
 */
export const adminRoutes = new Hono<{ Bindings: Env; Variables: { session: ActiveSession } }>();

adminRoutes.use('*', requireSession('admin'));
adminRoutes.use('*', requireCsrf);
adminRoutes.use('*', async (c, next) => {
  await next();
  c.header('Cache-Control', 'no-store');
});

const nowIso = () => new Date().toISOString();
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const day = z.string().regex(DAY).refine((value) => !Number.isNaN(Date.parse(value)), 'date invalide');
/** Heure au format HH:MM, de 00:00 à 23:59 */
const MAX_EVENT_DAYS = 31;
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const trimmed = (maxLength: number) => z.string().trim().max(maxLength);
const optionalText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .nullish()
    // undefined = champ absent d'une modification partielle : la valeur en base est conservée
    .transform((value) => (value === undefined ? undefined : value || null));
const season = z
  .string()
  .regex(/^\d{4}-\d{4}$/)
  .nullish();
const memberSection = z.enum(MEMBER_SECTIONS).nullish();
// https uniquement : jamais de lien « javascript: » ou « data: »
const webLink = z.url({ protocol: /^https$/ }).max(500);

async function readJson(request: Request): Promise<unknown> {
  return request.json().catch(() => {
    throw new ApiError(422, 'validation_error', 'Corps de requête JSON attendu.');
  });
}

/** Champ texte d'un formulaire multipart (les fichiers sont ignorés). */
function formText(form: Record<string, unknown>, name: string): string | undefined {
  const value = form[name];
  return typeof value === 'string' ? value : undefined;
}

async function storeImage(env: Env, folder: PublicFolder, bytes: Uint8Array): Promise<string> {
  const name = randomName('.jpg');
  await env.FILES.put(publicKey(folder, name), bytes, { httpMetadata: { contentType: 'image/jpeg' } });
  return publicMediaPath(folder, name);
}

// Dans l'administration, le dernier élément créé est toujours en haut de sa liste.

// ─── Vue d'ensemble ─────────────────────────────────────────────────────────

adminRoutes.get('/content', async (c) => {
  const db = getDb(c.env);
  const [albums, photos, docs] = await Promise.all([
    db.select().from(galleryAlbums).orderBy(desc(galleryAlbums.createdAt), desc(galleryAlbums.albumDate), desc(galleryAlbums.id)),
    db.select().from(galleryImages).orderBy(desc(galleryImages.position), desc(galleryImages.id)),
    db.select().from(resources).orderBy(desc(resources.id)),
  ]);
  return c.json({
    albums: albums.map((album) => ({
      id: album.id,
      title: album.title,
      description: album.description,
      album_date: album.albumDate,
      season: album.season,
      category: album.category,
      visibility: album.visibility,
      photos: photos
        .filter((p) => p.albumId === album.id)
        .map((p) => ({
          id: p.id,
          alt: p.alt,
          caption: p.caption,
          status: p.status,
          src_path: p.srcPath,
          thumbnail_path: p.thumbnailPath,
        })),
    })),
    resources: docs.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      category: r.category,
      type: r.type,
      visibility: r.visibility,
      is_available: r.isAvailable,
      external_url: r.externalUrl,
      member_section: r.memberSection,
      season: r.season,
    })),
  });
});

// ─── Activités ──────────────────────────────────────────────────────────────

function eventOut(e: EventRow) {
  return {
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
    visibility: e.visibility,
  };
}

const eventFields = {
  title: trimmed(200).min(1),
  description: trimmed(5000),
  start_date: day,
  end_date: day.nullish(),
  start_time: time.nullish(),
  end_time: time.nullish(),
  day_times: z
    .array(z.object({ start_time: time.nullable(), end_time: time.nullable() }).strict())
    .max(MAX_EVENT_DAYS - 1)
    .nullish(),
  location: optionalText(200),
  category: z.enum(EVENT_CATEGORIES),
  visibility: z.enum(VISIBILITIES),
};

const eventCreateSchema = z
  .object({ ...eventFields, description: eventFields.description.default(''), visibility: eventFields.visibility.default('public') })
  .strict();
const eventPatchSchema = z.object(eventFields).partial().strict();

interface EventWhen {
  startDate: string;
  endDate: string | null;
  startTime: string | null;
  endTime: string | null;
  dayTimes: DayTime[] | null;
}

/** Nombre de jours de l'activité, bornes comprises (dates AAAA-MM-JJ). */
function dayCount(startDate: string, endDate: string | null): number {
  if (!endDate) return 1;
  return Math.round((Date.parse(endDate) - Date.parse(startDate)) / 86_400_000) + 1;
}

/**
 * Vérifie les dates et les heures, puis ajuste les heures des jours suivants au nombre de jours
 * (une date de fin raccourcie supprime les jours en trop). Chaque jour a sa propre plage horaire ;
 * sur plusieurs jours, dès qu'une heure est donnée, chaque jour doit avoir son heure de début.
 */
function checkDates(when: EventWhen): EventWhen {
  const { startDate, endDate } = when;
  if (endDate && endDate < startDate) {
    throw new ApiError(422, 'validation_error', 'La date de fin doit être après la date de début.');
  }
  const count = dayCount(startDate, endDate);
  if (count > MAX_EVENT_DAYS) {
    throw new ApiError(422, 'validation_error', `Une activité ne peut pas durer plus de ${String(MAX_EVENT_DAYS)} jours.`);
  }
  const nextDays = Array.from({ length: count - 1 }, (_, i) => when.dayTimes?.[i] ?? { start_time: null, end_time: null });
  const days = [{ start_time: when.startTime, end_time: when.endTime }, ...nextDays];
  for (const d of days) {
    if (d.end_time && !d.start_time) {
      throw new ApiError(422, 'validation_error', 'Indiquez l’heure de début avant l’heure de fin.');
    }
    if (d.start_time && d.end_time && d.end_time <= d.start_time) {
      throw new ApiError(422, 'validation_error', 'L’heure de fin doit être après l’heure de début.');
    }
  }
  if (count > 1 && days.some((d) => d.start_time) && days.some((d) => !d.start_time)) {
    throw new ApiError(422, 'validation_error', 'Indiquez l’heure de début de chaque jour.');
  }
  const hasNextTimes = nextDays.some((d) => d.start_time);
  return { ...when, dayTimes: hasNextTimes ? nextDays : null };
}

adminRoutes.get('/events', async (c) => {
  const rows = await getDb(c.env).select().from(events).orderBy(desc(events.startDate), desc(events.startTime), desc(events.id));
  return c.json(rows.map(eventOut));
});

adminRoutes.post('/events', async (c) => {
  const input = parseOrThrow(eventCreateSchema, await readJson(c.req.raw));
  const when = checkDates({
    startDate: input.start_date,
    endDate: input.end_date ?? null,
    startTime: input.start_time ?? null,
    endTime: input.end_time ?? null,
    dayTimes: input.day_times ?? null,
  });
  const [created] = await getDb(c.env)
    .insert(events)
    .values({
      title: input.title,
      description: input.description,
      ...when,
      location: input.location,
      category: input.category,
      visibility: input.visibility,
    })
    .returning();
  if (!created) throw new ApiError(500, 'internal_error', 'Création impossible.');
  return c.json(eventOut(created), 201);
});

adminRoutes.patch('/events/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const input = parseOrThrow(eventPatchSchema, await readJson(c.req.raw));
  const db = getDb(c.env);
  const current = await db.query.events.findFirst({ where: eq(events.id, id) });
  if (!current) throw new ApiError(404, 'not_found', 'Événement introuvable.');
  const when = checkDates({
    startDate: input.start_date ?? current.startDate,
    endDate: input.end_date === undefined ? current.endDate : input.end_date,
    startTime: input.start_time === undefined ? current.startTime : input.start_time,
    endTime: input.end_time === undefined ? current.endTime : input.end_time,
    dayTimes: input.day_times === undefined ? current.dayTimes : input.day_times,
  });
  const [updated] = await db
    .update(events)
    .set({
      ...(input.title !== undefined && { title: input.title }),
      ...(input.description !== undefined && { description: input.description }),
      ...(input.location !== undefined && { location: input.location }),
      ...(input.category !== undefined && { category: input.category }),
      ...(input.visibility !== undefined && { visibility: input.visibility }),
      ...when,
      updatedAt: nowIso(),
    })
    .where(eq(events.id, id))
    .returning();
  if (!updated) throw new ApiError(404, 'not_found', 'Événement introuvable.');
  return c.json(eventOut(updated));
});

adminRoutes.delete('/events/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const deleted = await getDb(c.env).delete(events).where(eq(events.id, id)).returning({ id: events.id });
  if (deleted.length === 0) throw new ApiError(404, 'not_found', 'Événement introuvable.');
  return c.body(null, 204);
});

// ─── Documents (PDF) ────────────────────────────────────────────────────────

const resourceCreateSchema = z.object({
  title: trimmed(200).min(1),
  category: z.enum(RESOURCE_CATEGORIES),
  type: z.enum(RESOURCE_TYPES),
  visibility: z.enum(VISIBILITIES).default('draft'),
  description: optionalText(2000),
  memberSection,
  season,
  externalUrl: webLink.nullish(),
});

const resourcePatchSchema = z
  .object({
    title: trimmed(200).min(1),
    description: optionalText(2000),
    category: z.enum(RESOURCE_CATEGORIES),
    visibility: z.enum(VISIBILITIES),
    member_section: memberSection,
    season,
    external_url: webLink,
  })
  .partial()
  .strict();

/** Ajoute une ressource. Un PDF est stocké dans la partie PRIVÉE de R2, jamais servi directement. */
adminRoutes.post('/resources', async (c) => {
  const form = await c.req.parseBody();
  const input = parseOrThrow(resourceCreateSchema, {
    title: formText(form, 'title'),
    category: formText(form, 'category'),
    type: formText(form, 'type'),
    visibility: formText(form, 'visibility'),
    description: formText(form, 'description'),
    memberSection: formText(form, 'member_section') || null,
    season: formText(form, 'season') || null,
    externalUrl: formText(form, 'external_url') || null,
  });
  let fileName: string | null = null;
  if (form.file instanceof File) {
    const bytes = await readPdfUpload(form.file);
    fileName = randomName('.pdf');
    await c.env.FILES.put(privateKey(fileName), bytes, { httpMetadata: { contentType: 'application/pdf' } });
  }
  const [created] = await getDb(c.env)
    .insert(resources)
    .values({ ...input, filePath: fileName, isAvailable: fileName !== null })
    .returning();
  if (!created) throw new ApiError(500, 'internal_error', 'Création impossible.');
  return c.json({ id: created.id, is_available: created.isAvailable }, 201);
});

adminRoutes.patch('/resources/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const { member_section, external_url, ...input } = parseOrThrow(resourcePatchSchema, await readJson(c.req.raw));
  const [updated] = await getDb(c.env)
    .update(resources)
    .set({ ...input, memberSection: member_section, externalUrl: external_url, updatedAt: nowIso() })
    .where(eq(resources.id, id))
    .returning();
  if (!updated) throw new ApiError(404, 'not_found', 'Ressource introuvable.');
  return c.json({ id: updated.id, visibility: updated.visibility });
});

/** Remplace le PDF : le nouveau est enregistré, puis l'ancien supprimé. */
adminRoutes.put('/resources/:id/file', async (c) => {
  const id = parseId(c.req.param('id'));
  const db = getDb(c.env);
  const resource = await db.query.resources.findFirst({ where: eq(resources.id, id) });
  if (!resource) throw new ApiError(404, 'not_found', 'Ressource introuvable.');
  const form = await c.req.parseBody();
  const bytes = await readPdfUpload(form.file);
  const fileName = randomName('.pdf');
  await c.env.FILES.put(privateKey(fileName), bytes, { httpMetadata: { contentType: 'application/pdf' } });
  await db.update(resources).set({ filePath: fileName, isAvailable: true, updatedAt: nowIso() }).where(eq(resources.id, id));
  await deletePrivateFile(c.env.FILES, resource.filePath);
  return c.json({ id, is_available: true });
});

adminRoutes.delete('/resources/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const [deleted] = await getDb(c.env).delete(resources).where(eq(resources.id, id)).returning();
  if (!deleted) throw new ApiError(404, 'not_found', 'Ressource introuvable.');
  await deletePrivateFile(c.env.FILES, deleted.filePath);
  await deletePrivateFile(c.env.FILES, deleted.coverName);
  return c.body(null, 204);
});

// ─── Actualités internes (espace adhérents) ─────────────────────────────────

const newsFields = { title: trimmed(200).min(1), body: trimmed(5000), news_date: day, visibility: z.enum(VISIBILITIES) };
const newsCreateSchema = z
  .object({ ...newsFields, body: newsFields.body.default(''), visibility: newsFields.visibility.default('members') })
  .strict();
const newsPatchSchema = z.object(newsFields).partial().strict();

function newsOut(n: NewsRow) {
  return { id: n.id, title: n.title, body: n.body, news_date: n.newsDate, visibility: n.visibility };
}

adminRoutes.get('/news', async (c) => {
  const db = getDb(c.env);
  const [rows, photos] = await Promise.all([
    db.select().from(memberNews).orderBy(desc(memberNews.newsDate), desc(memberNews.createdAt), desc(memberNews.id)),
    db.select().from(memberNewsImages).orderBy(asc(memberNewsImages.id)),
  ]);
  return c.json(
    rows.map((n) => ({
      ...newsOut(n),
      photos: photos.filter((p) => p.newsId === n.id).map((p) => ({ id: p.id, alt: p.alt })),
    })),
  );
});

adminRoutes.post('/news', async (c) => {
  const { news_date, ...input } = parseOrThrow(newsCreateSchema, await readJson(c.req.raw));
  const [created] = await getDb(c.env)
    .insert(memberNews)
    .values({ ...input, newsDate: news_date })
    .returning();
  if (!created) throw new ApiError(500, 'internal_error', 'Création impossible.');
  return c.json(newsOut(created), 201);
});

adminRoutes.patch('/news/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const { news_date, ...input } = parseOrThrow(newsPatchSchema, await readJson(c.req.raw));
  const [updated] = await getDb(c.env)
    .update(memberNews)
    .set({ ...input, newsDate: news_date, updatedAt: nowIso() })
    .where(eq(memberNews.id, id))
    .returning();
  if (!updated) throw new ApiError(404, 'not_found', 'Actualité introuvable.');
  return c.json(newsOut(updated));
});

adminRoutes.delete('/news/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const db = getDb(c.env);
  const photos = await db.select().from(memberNewsImages).where(eq(memberNewsImages.newsId, id));
  const deleted = await db.delete(memberNews).where(eq(memberNews.id, id)).returning({ id: memberNews.id });
  if (deleted.length === 0) throw new ApiError(404, 'not_found', 'Actualité introuvable.');
  for (const photo of photos) await deletePrivateFile(c.env.FILES, photo.fileName);
  return c.body(null, 204);
});

// ── Questions fréquentes (page « Nous rejoindre ») ──
const faqFields = { question: trimmed(300).min(3), answer: trimmed(3000).min(1) };
const faqCreateSchema = z.object(faqFields).strict();
const faqPatchSchema = z.object(faqFields).partial().strict();
const faqMoveSchema = z.object({ direction: z.enum(['up', 'down']) }).strict();

function faqOut(f: FaqRow) {
  return { id: f.id, question: f.question, answer: f.answer };
}

const faqOrder = [asc(faqItems.position), asc(faqItems.id)];

adminRoutes.get('/faq', async (c) => {
  const rows = await getDb(c.env).select().from(faqItems).orderBy(...faqOrder);
  return c.json(rows.map(faqOut));
});

adminRoutes.post('/faq', async (c) => {
  const input = parseOrThrow(faqCreateSchema, await readJson(c.req.raw));
  const db = getDb(c.env);
  const [last] = await db.select({ value: max(faqItems.position) }).from(faqItems);
  const [created] = await db
    .insert(faqItems)
    .values({ ...input, position: (last?.value ?? 0) + 1 })
    .returning();
  if (!created) throw new ApiError(500, 'insert_failed', 'La question n’a pas pu être ajoutée.');
  return c.json(faqOut(created), 201);
});

adminRoutes.patch('/faq/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const input = parseOrThrow(faqPatchSchema, await readJson(c.req.raw));
  const [updated] = await getDb(c.env)
    .update(faqItems)
    .set({ ...input, updatedAt: nowIso() })
    .where(eq(faqItems.id, id))
    .returning();
  if (!updated) throw new ApiError(404, 'not_found', 'Question introuvable.');
  return c.json(faqOut(updated));
});

/** Monte ou descend une question d'un cran (échange avec sa voisine). */
adminRoutes.post('/faq/:id/move', async (c) => {
  const id = parseId(c.req.param('id'));
  const { direction } = parseOrThrow(faqMoveSchema, await readJson(c.req.raw));
  const db = getDb(c.env);
  const rows = await db.select().from(faqItems).orderBy(...faqOrder);
  const index = rows.findIndex((f) => f.id === id);
  if (index === -1) throw new ApiError(404, 'not_found', 'Question introuvable.');
  const next = index + (direction === 'up' ? -1 : 1);
  if (next < 0 || next >= rows.length) return c.body(null, 204);
  const a = rows[index];
  const b = rows[next];
  if (!a || !b) return c.body(null, 204);
  // Échange des deux positions (uniques : chaque nouvelle question prend la dernière + 1)
  await db.batch([
    db.update(faqItems).set({ position: b.position }).where(eq(faqItems.id, a.id)),
    db.update(faqItems).set({ position: a.position }).where(eq(faqItems.id, b.id)),
  ]);
  return c.body(null, 204);
});

adminRoutes.delete('/faq/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const deleted = await getDb(c.env).delete(faqItems).where(eq(faqItems.id, id)).returning({ id: faqItems.id });
  if (deleted.length === 0) throw new ApiError(404, 'not_found', 'Question introuvable.');
  return c.body(null, 204);
});

// ── Boîte à idées (envoyées depuis l'espace adhérents) ──
// shortcut: les 200 plus récentes seulement, ajouter une pagination si la liste grandit
adminRoutes.get('/suggestions', async (c) => {
  const rows = await getDb(c.env).select().from(suggestions).orderBy(desc(suggestions.createdAt), desc(suggestions.id)).limit(200);
  return c.json(rows.map((s) => ({ id: s.id, message: s.message, author: s.author, created_at: s.createdAt })));
});

adminRoutes.delete('/suggestions/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const deleted = await getDb(c.env).delete(suggestions).where(eq(suggestions.id, id)).returning({ id: suggestions.id });
  if (deleted.length === 0) throw new ApiError(404, 'not_found', 'Idée introuvable.');
  return c.body(null, 204);
});

adminRoutes.post('/news/:id/photos', async (c) => {
  const newsId = parseId(c.req.param('id'));
  const db = getDb(c.env);
  if (!(await db.query.memberNews.findFirst({ where: eq(memberNews.id, newsId) }))) {
    throw new ApiError(404, 'not_found', 'Actualité introuvable.');
  }
  const form = await c.req.parseBody();
  const { alt } = parseOrThrow(z.object({ alt: trimmed(300).min(3) }), { alt: formText(form, 'alt') });
  const { bytes, info } = await readJpegUpload(form.file, MAX_IMAGE_WIDTH);
  const fileName = randomName('.jpg');
  await c.env.FILES.put(privateKey(fileName), bytes, { httpMetadata: { contentType: 'image/jpeg' } });
  const [created] = await db.insert(memberNewsImages).values({ newsId, fileName, alt, ...info }).returning();
  return c.json({ id: created?.id }, 201);
});

adminRoutes.delete('/news-photos/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const [deleted] = await getDb(c.env).delete(memberNewsImages).where(eq(memberNewsImages.id, id)).returning();
  if (!deleted) throw new ApiError(404, 'not_found', 'Photo introuvable.');
  await deletePrivateFile(c.env.FILES, deleted.fileName);
  return c.body(null, 204);
});

// ─── Galerie ────────────────────────────────────────────────────────────────

const albumFields = {
  title: trimmed(200).min(1),
  description: trimmed(2000),
  album_date: day.nullish(),
  season: z
    .string()
    .regex(/^\d{4}-\d{4}$/)
    .nullish(),
  category: z.enum(GALLERY_CATEGORIES),
  visibility: z.enum(VISIBILITIES),
};
const albumCreateSchema = z
  .object({ ...albumFields, description: albumFields.description.default(''), visibility: albumFields.visibility.default('draft') })
  .strict();
const albumPatchSchema = z.object(albumFields).partial().strict();

adminRoutes.post('/albums', async (c) => {
  const input = parseOrThrow(albumCreateSchema, await readJson(c.req.raw));
  const [created] = await getDb(c.env)
    .insert(galleryAlbums)
    .values({
      title: input.title,
      description: input.description,
      albumDate: input.album_date ?? null,
      season: input.season ?? null,
      category: input.category,
      visibility: input.visibility,
    })
    .returning();
  if (!created) throw new ApiError(500, 'internal_error', 'Création impossible.');
  return c.json({ id: created.id }, 201);
});

adminRoutes.patch('/albums/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const input = parseOrThrow(albumPatchSchema, await readJson(c.req.raw));
  const [updated] = await getDb(c.env)
    .update(galleryAlbums)
    .set({
      ...(input.title !== undefined && { title: input.title }),
      ...(input.description !== undefined && { description: input.description }),
      ...(input.album_date !== undefined && { albumDate: input.album_date }),
      ...(input.season !== undefined && { season: input.season }),
      ...(input.category !== undefined && { category: input.category }),
      ...(input.visibility !== undefined && { visibility: input.visibility }),
      updatedAt: nowIso(),
    })
    .where(eq(galleryAlbums.id, id))
    .returning();
  if (!updated) throw new ApiError(404, 'not_found', 'Album introuvable.');
  return c.json({ id: updated.id, visibility: updated.visibility });
});

adminRoutes.delete('/albums/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const db = getDb(c.env);
  const photos = await db.select().from(galleryImages).where(eq(galleryImages.albumId, id));
  const deleted = await db.delete(galleryAlbums).where(eq(galleryAlbums.id, id)).returning({ id: galleryAlbums.id });
  if (deleted.length === 0) throw new ApiError(404, 'not_found', 'Album introuvable.');
  for (const photo of photos) {
    await deletePublicMedia(c.env.FILES, photo.srcPath);
    await deletePublicMedia(c.env.FILES, photo.thumbnailPath);
  }
  return c.body(null, 204);
});

/** Légende facultative, affichée sous la photo (environ deux lignes). */
const MAX_CAPTION = 100;
const photoTextSchema = z.object({ alt: trimmed(300).min(3).optional(), caption: optionalText(MAX_CAPTION) });

/**
 * Ajoute une photo à un album. Le navigateur envoie la photo déjà réduite (« file ») et sa
 * miniature (« thumbnail »), toutes deux vérifiées ici. La photo reste EN ATTENTE jusqu'à publication.
 */
adminRoutes.post('/albums/:id/photos', async (c) => {
  const albumId = parseId(c.req.param('id'));
  const db = getDb(c.env);
  const album = await db.query.galleryAlbums.findFirst({ where: eq(galleryAlbums.id, albumId) });
  if (!album) throw new ApiError(404, 'not_found', 'Album introuvable.');
  const form = await c.req.parseBody();
  const text = parseOrThrow(photoTextSchema, { alt: formText(form, 'alt'), caption: formText(form, 'caption') });
  const main = await readJpegUpload(form.file, MAX_IMAGE_WIDTH);
  const thumb = await readJpegUpload(form.thumbnail, MAX_THUMBNAIL_WIDTH);

  const srcPath = await storeImage(c.env, 'gallery', main.bytes);
  const thumbnailPath = await storeImage(c.env, 'gallery', thumb.bytes);
  const [last] = await db
    .select({ position: max(galleryImages.position) })
    .from(galleryImages)
    .where(eq(galleryImages.albumId, albumId));
  const [photo] = await db
    .insert(galleryImages)
    .values({
      albumId,
      position: (last?.position ?? 0) + 1,
      // Texte lu par les personnes malvoyantes : la légende, sinon le nom de l'album
      alt: text.alt ?? text.caption ?? `Photo de l’album « ${album.title} »`,
      caption: text.caption,
      srcPath,
      thumbnailPath,
      width: main.info.width,
      height: main.info.height,
      status: 'pending',
    })
    .returning();
  if (!photo) throw new ApiError(500, 'internal_error', 'Création impossible.');
  return c.json({ id: photo.id, status: photo.status }, 201);
});

const photoPatchSchema = z
  .object({ alt: trimmed(300).min(3), caption: optionalText(MAX_CAPTION), status: z.enum(PHOTO_STATUSES) })
  .partial()
  .strict();

/** Modifie une photo. status « authorized » uniquement après accord écrit des personnes visibles. */
/** Publie d'un coup toutes les photos en attente d'un album (l'admin a confirmé avoir les accords). */
adminRoutes.post('/albums/:id/publish', async (c) => {
  const albumId = parseId(c.req.param('id'));
  const published = await getDb(c.env)
    .update(galleryImages)
    .set({ status: 'authorized', updatedAt: nowIso() })
    .where(and(eq(galleryImages.albumId, albumId), eq(galleryImages.status, 'pending')))
    .returning({ id: galleryImages.id });
  return c.json({ published: published.length });
});

/** Aperçu d'une photo dans l'administration, quel que soit l'album (public, adhérents, brouillon). */
adminRoutes.get('/media/gallery/:name', (c) => serveGalleryPhoto(c.env, c.req.param('name'), () => true, 'private, max-age=3600'));

adminRoutes.patch('/photos/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const input = parseOrThrow(photoPatchSchema, await readJson(c.req.raw));
  const [updated] = await getDb(c.env)
    .update(galleryImages)
    .set({
      ...(input.caption !== undefined && { alt: input.caption ?? 'Photo de la galerie' }),
      ...input,
      updatedAt: nowIso(),
    })
    .where(eq(galleryImages.id, id))
    .returning();
  if (!updated) throw new ApiError(404, 'not_found', 'Photo introuvable.');
  return c.json({ id: updated.id, status: updated.status });
});

/**
 * Remplace l'image d'une photo. Elle repasse EN ATTENTE : la nouvelle image peut montrer
 * d'autres personnes, l'autorisation doit être confirmée à nouveau.
 */
adminRoutes.put('/photos/:id/file', async (c) => {
  const id = parseId(c.req.param('id'));
  const db = getDb(c.env);
  const photo = await db.query.galleryImages.findFirst({ where: eq(galleryImages.id, id) });
  if (!photo) throw new ApiError(404, 'not_found', 'Photo introuvable.');
  const form = await c.req.parseBody();
  const main = await readJpegUpload(form.file, MAX_IMAGE_WIDTH);
  const thumb = await readJpegUpload(form.thumbnail, MAX_THUMBNAIL_WIDTH);
  const srcPath = await storeImage(c.env, 'gallery', main.bytes);
  const thumbnailPath = await storeImage(c.env, 'gallery', thumb.bytes);
  await db
    .update(galleryImages)
    .set({ srcPath, thumbnailPath, width: main.info.width, height: main.info.height, status: 'pending', updatedAt: nowIso() })
    .where(eq(galleryImages.id, id));
  await deletePublicMedia(c.env.FILES, photo.srcPath);
  await deletePublicMedia(c.env.FILES, photo.thumbnailPath);
  return c.json({ id, status: 'pending' });
});

adminRoutes.delete('/photos/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  const [deleted] = await getDb(c.env).delete(galleryImages).where(eq(galleryImages.id, id)).returning();
  if (!deleted) throw new ApiError(404, 'not_found', 'Photo introuvable.');
  await deletePublicMedia(c.env.FILES, deleted.srcPath);
  await deletePublicMedia(c.env.FILES, deleted.thumbnailPath);
  return c.body(null, 204);
});

// ─── Images des pages ───────────────────────────────────────────────────────

const slotSchema = z.enum(SITE_IMAGE_SLOTS);

adminRoutes.get('/site-images', async (c) => {
  const rows = await getDb(c.env).select().from(siteImages).orderBy(asc(siteImages.slot));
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

/**
 * Remplace l'image d'un emplacement de page (publiée immédiatement).
 * Volontairement, aucune route ne supprime une image de page : elle ne peut qu'être remplacée.
 */
adminRoutes.put('/site-images/:slot', async (c) => {
  const slotResult = slotSchema.safeParse(c.req.param('slot'));
  if (!slotResult.success) throw new ApiError(422, 'validation_error', 'Emplacement d’image inconnu.');
  const slot = slotResult.data;
  const form = await c.req.parseBody();
  const { alt } = parseOrThrow(z.object({ alt: trimmed(300).min(3) }), { alt: formText(form, 'alt') });
  const main = await readJpegUpload(form.file, MAX_IMAGE_WIDTH);

  const db = getDb(c.env);
  const previous = await db.query.siteImages.findFirst({ where: eq(siteImages.slot, slot) });
  const srcPath = await storeImage(c.env, 'site', main.bytes);
  const values = { srcPath, alt, width: main.info.width, height: main.info.height, updatedAt: nowIso() };
  await db
    .insert(siteImages)
    .values({ slot, ...values })
    .onConflictDoUpdate({ target: siteImages.slot, set: values });
  await deletePublicMedia(c.env.FILES, previous?.srcPath);
  return c.json({ slot, src_path: srcPath, alt, width: main.info.width, height: main.info.height });
});
