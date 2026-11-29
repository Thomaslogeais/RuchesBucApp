import { env } from 'cloudflare:workers';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { galleryAlbums, galleryImages } from '../db/schema';
import { getDb } from './db';

describe('schéma D1', () => {
  it('crée les tables et applique les valeurs par défaut', async () => {
    const db = getDb(env);
    const [album] = await db
      .insert(galleryAlbums)
      .values({ title: 'Rucher', category: 'rucher' })
      .returning();
    expect(album?.visibility).toBe('draft');
    expect(album?.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('supprime les photos avec leur album (clé étrangère en cascade)', async () => {
    const db = getDb(env);
    const [album] = await db.insert(galleryAlbums).values({ title: 'A', category: 'rucher' }).returning();
    if (!album) throw new Error('album non créé');
    await db.insert(galleryImages).values({ albumId: album.id, alt: 'Cadre', width: 4, height: 3 });
    await db.delete(galleryAlbums).where(eq(galleryAlbums.id, album.id));
    const remaining = await db.select().from(galleryImages).where(eq(galleryImages.albumId, album.id));
    expect(remaining).toEqual([]);
  });
});
