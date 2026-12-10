import { env } from 'cloudflare:workers';
import { beforeEach, describe, expect, it } from 'vitest';
import { events, galleryAlbums, galleryImages, resources, siteImages } from '../../db/schema';
import { getDb } from '../db';
import { api, json, mediaName, resetState } from '../test/helpers';

beforeEach(resetState);

describe('API publique', () => {
  it('ne renvoie que les activités publiques, triées par date', async () => {
    await getDb(env)
      .insert(events)
      .values([
        { title: 'Fête', startDate: '2027-05-30', category: 'fete', visibility: 'public' },
        { title: 'Forum', startDate: '2026-09-05', category: 'forum', visibility: 'public', location: 'Buc' },
        { title: 'Brouillon', startDate: '2026-01-01', category: 'autre', visibility: 'draft' },
        { title: 'Adhérents', startDate: '2026-02-01', category: 'reunion', visibility: 'members' },
      ]);
    const body = await json<{ title: string; start_date: string; location: string | null }[]>(await api('/api/events'));
    expect(body.map((e) => e.title)).toEqual(['Forum', 'Fête']);
    expect(body[0]).toMatchObject({ start_date: '2026-09-05', location: 'Buc' });
  });

  it('ne révèle jamais le nom interne d’un document', async () => {
    await getDb(env)
      .insert(resources)
      .values([
        { title: 'Guide', category: 'guides', type: 'pdf', filePath: 'secret.pdf', isAvailable: true, visibility: 'public' },
        { title: 'Réservé', category: 'documentation', type: 'pdf', visibility: 'members' },
      ]);
    const body = await json<{ title: string; file_path: null; has_file: boolean }[]>(await api('/api/resources'));
    expect(body).toHaveLength(1);
    expect(body[0]).toMatchObject({ title: 'Guide', file_path: null, has_file: true });
    expect(JSON.stringify(body)).not.toContain('secret');
  });

  it('télécharge un PDF public présent dans R2, refuse les autres', async () => {
    const [pub, members, missing] = await getDb(env)
      .insert(resources)
      .values([
        { title: 'Public', category: 'guides', type: 'pdf', filePath: 'a.pdf', isAvailable: true, visibility: 'public' },
        { title: 'Membres', category: 'guides', type: 'pdf', filePath: 'b.pdf', isAvailable: true, visibility: 'members' },
        { title: 'Absent', category: 'guides', type: 'pdf', filePath: 'c.pdf', isAvailable: true, visibility: 'public' },
      ])
      .returning();
    await env.FILES.put('private/a.pdf', '%PDF-1.4 public');
    await env.FILES.put('private/b.pdf', '%PDF-1.4 membres');

    const ok = await api(`/api/resources/${String(pub?.id)}/file`);
    expect(ok.status).toBe(200);
    expect(ok.headers.get('content-type')).toBe('application/pdf');
    expect(await ok.text()).toBe('%PDF-1.4 public');

    expect((await api(`/api/resources/${String(members?.id)}/file`)).status).toBe(404);
    expect((await api(`/api/resources/${String(missing?.id)}/file`)).status).toBe(404);
    expect((await api('/api/resources/abc/file')).status).toBe(404);
  });

  it('cache les photos en attente et les albums non publics', async () => {
    const db = getDb(env);
    const [album, hidden] = await db
      .insert(galleryAlbums)
      .values([
        { title: 'Récolte', category: 'recolte', visibility: 'public' },
        { title: 'Caché', category: 'rucher', visibility: 'draft' },
      ])
      .returning();
    if (!album || !hidden) throw new Error('albums non créés');
    await db.insert(galleryImages).values([
      { albumId: album.id, alt: 'Publiée', status: 'authorized', width: 4, height: 3, thumbnailPath: '/media/gallery/t.jpg', position: 2 },
      { albumId: album.id, alt: 'En attente', status: 'pending', width: 4, height: 3, srcPath: '/media/gallery/secret.jpg' },
    ]);

    const list = await json<{ id: number; photo_count: number; cover_thumbnail_path: string | null }[]>(
      await api('/api/albums'),
    );
    expect(list).toEqual([expect.objectContaining({ id: album.id, photo_count: 1, cover_thumbnail_path: '/media/gallery/t.jpg' })]);

    const detail = await api(`/api/albums/${String(album.id)}`);
    const body = await json<{ images: { alt: string }[] }>(detail);
    expect(body.images.map((p) => p.alt)).toEqual(['Publiée']);
    expect(JSON.stringify(body)).not.toContain('secret');

    expect((await api(`/api/albums/${String(hidden.id)}`)).status).toBe(404);

    // L'aperçu de l'accueil respecte les mêmes règles
    await db.insert(galleryImages).values({ albumId: hidden.id, alt: 'Brouillon', status: 'authorized', width: 4, height: 3, thumbnailPath: '/media/gallery/b.jpg' });
    const preview = await json<{ alt: string; album_id: number }[]>(await api('/api/gallery-preview'));
    expect(preview.map((p) => [p.alt, p.album_id])).toEqual([['Publiée', album.id]]);
  });

  it('renvoie les images de page choisies par l’admin', async () => {
    await getDb(env).insert(siteImages).values({ slot: 'home-hero', srcPath: '/media/site/x.jpg', alt: 'Ruches', width: 1920, height: 1280 });
    const body = await json<unknown[]>(await api('/api/site-images'));
    expect(body).toEqual([{ slot: 'home-hero', src_path: '/media/site/x.jpg', alt: 'Ruches', width: 1920, height: 1280 }]);
  });
});

describe('médias', () => {
  it('sert une image publiée depuis R2 avec un cache long', async () => {
    const name = mediaName('a');
    await env.FILES.put(`public/gallery/${name}`, 'jpeg');
    const [album] = await getDb(env)
      .insert(galleryAlbums)
      .values({ title: 'Rucher', category: 'rucher', visibility: 'public' })
      .returning();
    await getDb(env)
      .insert(galleryImages)
      .values({ albumId: album?.id ?? 0, alt: 'Ruche', srcPath: `/media/gallery/${name}`, width: 10, height: 10 });
    const response = await api(`/media/gallery/${name}`);
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/jpeg');
    expect(response.headers.get('cache-control')).toContain('immutable');
  });

  it('refuse les dossiers et noms inattendus', async () => {
    await env.FILES.put('private/doc.pdf', '%PDF');
    expect((await api('/media/private/doc.pdf')).status).toBe(404);
    expect((await api(`/media/private/${mediaName('a')}`)).status).toBe(404);
    expect((await api('/media/gallery/..%2Fprivate%2Fdoc.pdf')).status).toBe(404);
    expect((await api(`/media/gallery/${mediaName('b')}`)).status).toBe(404);
  });
});
