import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/**
 * Schéma D1 (SQLite) du site Les Ruches de Buc.
 * Dates : texte ISO. Jours seuls au format AAAA-MM-JJ (le site n'affiche que le jour),
 * horodatages complets en ISO 8601 UTC.
 */

/** Heures d'un jour d'une activité sur plusieurs jours (HH:MM, facultatives) */
export interface DayTime {
  start_time: string | null;
  end_time: string | null;
}

export const VISIBILITIES = ['public', 'members', 'draft'] as const;
/** Types communs aux activités et aux albums photo (une seule liste pour les deux) */
export const CATEGORIES = [
  'atelier',
  'autre',
  'chantier',
  'evenement',
  'extraction',
  'fete',
  'formation',
  'forum',
  'recolte',
  'repas',
  'reunion',
  'rucher',
  'sensibilisation',
  'vente',
  'visite',
] as const;
export const EVENT_CATEGORIES = CATEGORIES;
export const RESOURCE_CATEGORIES = ['guides', 'documentation', 'livres', 'videos', 'liens'] as const;
export const RESOURCE_TYPES = ['pdf', 'book', 'video', 'external-link'] as const;
export const GALLERY_CATEGORIES = CATEGORIES;
export const PHOTO_STATUSES = ['authorized', 'pending'] as const;
export const SITE_IMAGE_SLOTS = [
  'home-hero',
  'home-formations',
  'home-ruchers',
  'home-recoltes',
  'home-about',
  'association-hero',
  'association-history',
  'association-operating',
  'activities-hero',
  'join-hero',
  'operating-activites',
  'operating-debutants',
  'operating-ruchers',
  'board-president',
  'board-tresorier',
  'board-vice-president',
  'board-secretaire',
] as const;
export const SESSION_ROLES = ['admin', 'member'] as const;
/** Rubriques de l'espace adhérents (les actualités ont leur propre table). */
export const MEMBER_SECTIONS = ['formations', 'comptes-rendus', 'administratif', 'ruchers', 'archives'] as const;

const timestamps = {
  createdAt: text('created_at')
    .notNull()
    .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
  updatedAt: text('updated_at')
    .notNull()
    .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
};

export const events = sqliteTable(
  'events',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    startDate: text('start_date').notNull(),
    endDate: text('end_date'),
    // Heures facultatives au format HH:MM (heure de Paris), pour le premier jour
    startTime: text('start_time'),
    endTime: text('end_time'),
    // Activité sur plusieurs jours : heures des jours suivants (2e jour, 3e jour…), en JSON
    dayTimes: text('day_times', { mode: 'json' }).$type<DayTime[]>(),
    location: text('location'),
    category: text('category', { enum: EVENT_CATEGORIES }).notNull(),
    imagePath: text('image_path'),
    visibility: text('visibility', { enum: VISIBILITIES }).notNull().default('draft'),
    ...timestamps,
  },
  (table) => [index('events_visibility_start_idx').on(table.visibility, table.startDate)],
);

export const resources = sqliteTable(
  'resources',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    title: text('title').notNull(),
    description: text('description'),
    category: text('category', { enum: RESOURCE_CATEGORIES }).notNull(),
    type: text('type', { enum: RESOURCE_TYPES }).notNull(),
    creator: text('creator'),
    resourceDate: text('resource_date'),
    fileSize: text('file_size'),
    // Nom aléatoire du PDF dans R2 (clé private/<nom>) ; jamais exposé aux visiteurs
    filePath: text('file_path'),
    externalUrl: text('external_url'),
    // Rubrique de l'espace adhérents ; sans rubrique, le document y apparaît dans les archives
    memberSection: text('member_section', { enum: MEMBER_SECTIONS }),
    // Saison apicole, ex. « 2026-2027 »
    season: text('season'),
    // Vignette (R2, clé private/<nom>) affichée dans l'espace adhérents uniquement
    coverName: text('cover_name'),
    // Un document n'est proposé au téléchargement que s'il est réellement présent
    isAvailable: integer('is_available', { mode: 'boolean' }).notNull().default(false),
    visibility: text('visibility', { enum: VISIBILITIES }).notNull().default('draft'),
    ...timestamps,
  },
  (table) => [index('resources_visibility_idx').on(table.visibility)],
);

export const galleryAlbums = sqliteTable(
  'gallery_albums',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    albumDate: text('album_date'),
    season: text('season'),
    category: text('category', { enum: GALLERY_CATEGORIES }).notNull(),
    visibility: text('visibility', { enum: VISIBILITIES }).notNull().default('draft'),
    ...timestamps,
  },
  (table) => [index('gallery_albums_visibility_idx').on(table.visibility)],
);

export const galleryImages = sqliteTable(
  'gallery_images',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    albumId: integer('album_id')
      .notNull()
      .references(() => galleryAlbums.id, { onDelete: 'cascade' }),
    position: integer('position').notNull().default(0),
    alt: text('alt').notNull(),
    caption: text('caption'),
    srcPath: text('src_path'),
    thumbnailPath: text('thumbnail_path'),
    width: integer('width').notNull(),
    height: integer('height').notNull(),
    // Une photo n'est jamais publiée sans autorisation explicite
    status: text('status', { enum: PHOTO_STATUSES }).notNull().default('pending'),
    ...timestamps,
  },
  (table) => [
    index('gallery_images_album_idx').on(table.albumId, table.position),
    // Le service des images (/media/gallery) retrouve l'album d'une photo par son chemin
    index('gallery_images_src_idx').on(table.srcPath),
    index('gallery_images_thumbnail_idx').on(table.thumbnailPath),
  ],
);

export const siteImages = sqliteTable('site_images', {
  slot: text('slot', { enum: SITE_IMAGE_SLOTS }).primaryKey(),
  srcPath: text('src_path').notNull(),
  alt: text('alt').notNull(),
  width: integer('width').notNull(),
  height: integer('height').notNull(),
  ...timestamps,
});

/**
 * Sessions (admin ou adhérent). Le jeton du cookie n'est jamais stocké en clair : seul son SHA-256.
 * passwordFingerprint : empreinte du mot de passe en vigueur à la connexion. Si le mot de passe
 * change (secret Cloudflare), les anciennes sessions deviennent invalides automatiquement.
 */
export const sessions = sqliteTable(
  'sessions',
  {
    tokenHash: text('token_hash').primaryKey(),
    role: text('role', { enum: SESSION_ROLES }).notNull(),
    csrfToken: text('csrf_token').notNull(),
    passwordFingerprint: text('password_fingerprint').notNull(),
    createdAt: text('created_at').notNull(),
    lastSeenAt: text('last_seen_at').notNull(),
    expiresAt: text('expires_at').notNull(),
  },
  (table) => [index('sessions_expires_idx').on(table.expiresAt)],
);

/** Verrouillage après plusieurs échecs de connexion, par adresse IP (stockée sous forme d'empreinte). */
export const loginAttempts = sqliteTable('login_attempts', {
  clientKey: text('client_key').primaryKey(),
  failures: integer('failures').notNull().default(0),
  lockedUntil: text('locked_until'),
});

/** Limitation de débit simple (ex. formulaires : 5 envois par minute et par adresse IP). */
export const rateLimits = sqliteTable('rate_limits', {
  key: text('key').primaryKey(),
  windowStart: text('window_start').notNull(),
  count: integer('count').notNull().default(0),
});

/** Actualités : publiques (accueil du site), réservées aux adhérents, ou brouillon. */
export const memberNews = sqliteTable(
  'member_news',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    title: text('title').notNull(),
    body: text('body').notNull().default(''),
    newsDate: text('news_date').notNull(),
    // Les actualités créées avant ce choix étaient réservées aux adhérents
    visibility: text('visibility', { enum: VISIBILITIES }).notNull().default('members'),
    ...timestamps,
  },
  (table) => [index('member_news_visibility_date_idx').on(table.visibility, table.newsDate)],
);

/** Photos d'une actualité : privées, servies uniquement aux adhérents connectés. */
export const memberNewsImages = sqliteTable(
  'member_news_images',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    newsId: integer('news_id')
      .notNull()
      .references(() => memberNews.id, { onDelete: 'cascade' }),
    // Nom aléatoire dans R2 (clé private/<nom>) ; jamais exposé
    fileName: text('file_name').notNull(),
    alt: text('alt').notNull(),
    width: integer('width').notNull(),
    height: integer('height').notNull(),
  },
  (table) => [index('member_news_images_news_idx').on(table.newsId)],
);

export type NewsRow = typeof memberNews.$inferSelect;
export type EventRow = typeof events.$inferSelect;
export type ResourceRow = typeof resources.$inferSelect;
export type AlbumRow = typeof galleryAlbums.$inferSelect;
export type ImageRow = typeof galleryImages.$inferSelect;
export type SiteImageRow = typeof siteImages.$inferSelect;
export type Visibility = (typeof VISIBILITIES)[number];

/** Questions fréquentes de la page « Nous rejoindre », modifiables depuis l'administration. */
export const faqItems = sqliteTable('faq_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  /** Ordre d'affichage (croissant) */
  position: integer('position').notNull().default(0),
  ...timestamps,
});

export type FaqRow = typeof faqItems.$inferSelect;

/** Boîte à idées de l'espace adhérents : lue uniquement depuis l'administration. */
export const suggestions = sqliteTable(
  'suggestions',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    message: text('message').notNull(),
    /** Nom facultatif : vide = idée anonyme */
    author: text('author'),
    createdAt: timestamps.createdAt,
  },
  (t) => [index('suggestions_created_at_idx').on(t.createdAt)],
);
