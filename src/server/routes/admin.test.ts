import { env } from 'cloudflare:workers';
import { beforeEach, describe, expect, it } from 'vitest';
import { galleryAlbums, galleryImages, memberNewsImages, resources, siteImages } from '../../db/schema';
import { getDb } from '../db';
import { api, json, resetState } from '../test/helpers';
import { eq } from 'drizzle-orm';

beforeEach(resetState);

const ascii = (text: string) => [...new TextEncoder().encode(text)];

/** JPEG minimal (en-têtes réels) : SOI, APP0 JFIF, éventuellement APP1 Exif, SOF0 avec dimensions, EOI. */
function fakeJpeg(width: number, height: number, withExif = false): Uint8Array {
  const app0 = [0xff, 0xe0, 0x00, 0x10, ...ascii('JFIF'), 0, 1, 1, 0, 0, 1, 0, 1, 0, 0];
  const exif = withExif ? [0xff, 0xe1, 0x00, 0x08, ...ascii('Exif'), 0, 0] : [];
  const sof0 = [0xff, 0xc0, 0x00, 0x0b, 8, height >> 8, height & 0xff, width >> 8, width & 0xff, 1, 1, 0x11, 0];
  return new Uint8Array([0xff, 0xd8, ...app0, ...exif, ...sof0, 0xff, 0xd9]);
}

function jpegFile(width: number, height: number, withExif = false): File {
  return new File([fakeJpeg(width, height, withExif)], 'photo.jpg', { type: 'image/jpeg' });
}

interface Admin {
  headers: Record<string, string>;
}

async function loginAdmin(): Promise<Admin> {
  const response = await api('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.50' },
    body: JSON.stringify({ password: env.ADMIN_PASSWORD }),
  });
  const { csrf_token: csrf } = await json<{ csrf_token: string }>(response);
  const cookie = (response.headers.get('set-cookie') ?? '').split(';')[0] ?? '';
  return { headers: { Cookie: cookie, 'X-CSRF-Token': csrf } };
}

function send(admin: Admin, path: string, method: string, body?: unknown) {
  return api(`/api/admin${path}`, {
    method,
    headers: { ...admin.headers, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function upload(admin: Admin, path: string, method: string, fields: Record<string, string | File>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.append(key, value);
  return api(`/api/admin${path}`, { method, headers: admin.headers, body: form });
}

async function createAlbum(admin: Admin): Promise<number> {
  const response = await send(admin, '/albums', 'POST', { title: 'Rucher', category: 'rucher', visibility: 'public' });
  expect(response.status).toBe(201);
  return (await json<{ id: number }>(response)).id;
}

describe('protection de l’administration', () => {
  it('refuse sans session (401), puis sans jeton CSRF (403)', async () => {
    expect((await api('/api/admin/content')).status).toBe(401);
    const admin = await loginAdmin();
    const { Cookie } = admin.headers;
    const noCsrf = await api('/api/admin/albums', {
      method: 'POST',
      headers: { Cookie: Cookie ?? '', 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'X', category: 'rucher' }),
    });
    expect(noCsrf.status).toBe(403);
    expect((await api('/api/admin/content', { headers: { Cookie: Cookie ?? '' } })).status).toBe(200);
  });

  it('une session adhérent ne donne pas accès', async () => {
    const response = await api('/api/auth/member/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: env.MEMBER_PASSWORD }),
    });
    const cookie = (response.headers.get('set-cookie') ?? '').split(';')[0] ?? '';
    expect((await api('/api/admin/content', { headers: { Cookie: cookie } })).status).toBe(401);
  });
});

describe('activités', () => {
  it('crée, liste, modifie et supprime ; une activité publique apparaît sur le site', async () => {
    const admin = await loginAdmin();
    const created = await send(admin, '/events', 'POST', {
      title: 'Forum',
      start_date: '2027-09-04',
      category: 'forum',
      location: 'Buc',
    });
    expect(created.status).toBe(201);
    const { id } = await json<{ id: number }>(created);
    expect((await json<{ title: string }[]>(await api('/api/events'))).map((e) => e.title)).toEqual(['Forum']);

    const patched = await send(admin, `/events/${String(id)}`, 'PATCH', { end_date: '2027-09-05', location: '' });
    expect(await json<object>(patched)).toMatchObject({ end_date: '2027-09-05', location: null });

    expect((await send(admin, `/events/${String(id)}`, 'DELETE')).status).toBe(204);
    expect(await json<unknown[]>(await send(admin, '/events', 'GET'))).toEqual([]);
  });

  it('refuse une date de fin avant le début et les brouillons restent cachés', async () => {
    const admin = await loginAdmin();
    const bad = await send(admin, '/events', 'POST', { title: 'X', start_date: '2027-09-04', end_date: '2027-09-01', category: 'autre' });
    expect(bad.status).toBe(422);
    await send(admin, '/events', 'POST', { title: 'Brouillon', start_date: '2027-01-01', category: 'autre', visibility: 'draft' });
    expect(await json<unknown[]>(await api('/api/events'))).toEqual([]);
  });

  it('enregistre les heures, le type vente et trie par date, la plus tardive en haut', async () => {
    const admin = await loginAdmin();
    await send(admin, '/events', 'POST', { title: 'Tardive', start_date: '2027-10-01', category: 'formation' });
    const created = await send(admin, '/events', 'POST', {
      title: 'Vente',
      start_date: '2027-06-12',
      start_time: '14:30',
      end_time: '18:00',
      category: 'vente',
    });
    expect(created.status).toBe(201);
    await send(admin, '/events', 'POST', { title: 'Matin', start_date: '2027-06-12', start_time: '09:00', category: 'autre' });

    const listed = await json<{ id: number; title: string }[]>(await send(admin, '/events', 'GET'));
    expect(listed.map((e) => e.title)).toEqual(['Tardive', 'Vente', 'Matin']);
    expect(await json<object[]>(await api('/api/events'))).toContainEqual(
      expect.objectContaining({ title: 'Vente', start_time: '14:30', end_time: '18:00', category: 'vente' }),
    );

    // Comme le formulaire « Modifier » : tous les champs renvoyés, sans rien changer
    const vente = (await json<{ id: number }>(created)).id;
    const same = await send(admin, `/events/${String(vente)}`, 'PATCH', {
      title: 'Vente',
      description: '',
      start_date: '2027-06-12',
      end_date: null,
      start_time: '14:30',
      end_time: '18:00',
      location: null,
      category: 'vente',
      visibility: 'public',
    });
    expect(same.status).toBe(200);
  });

  it('refuse une heure de fin avant le début ou sans heure de début', async () => {
    const admin = await loginAdmin();
    const base = { title: 'X', start_date: '2027-09-04', category: 'autre' };
    expect((await send(admin, '/events', 'POST', { ...base, start_time: '14:00', end_time: '10:00' })).status).toBe(422);
    expect((await send(admin, '/events', 'POST', { ...base, end_time: '10:00' })).status).toBe(422);
    expect((await send(admin, '/events', 'POST', { ...base, start_time: '25:00' })).status).toBe(422);
  });

  it('enregistre les heures de chaque jour d’une activité sur plusieurs jours', async () => {
    const admin = await loginAdmin();
    const base = { title: 'Marché', start_date: '2027-12-08', end_date: '2027-12-09', category: 'extraction' };
    const created = await send(admin, '/events', 'POST', {
      ...base,
      start_time: '14:00',
      end_time: '15:00',
      day_times: [{ start_time: '14:00', end_time: '19:00' }],
    });
    expect(created.status).toBe(201);
    const event = await json<{ id: number; day_times: unknown }>(created);
    expect(event.day_times).toEqual([{ start_time: '14:00', end_time: '19:00' }]);

    // Chaque jour a besoin de son heure de début dès qu'une heure est donnée
    expect((await send(admin, '/events', 'POST', { ...base, start_time: '14:00' })).status).toBe(422);
    // L'heure de fin de chaque jour doit suivre son heure de début
    expect(
      (await send(admin, '/events', 'POST', { ...base, start_time: '14:00', day_times: [{ start_time: '14:00', end_time: '10:00' }] })).status,
    ).toBe(422);
    expect((await send(admin, '/events', 'POST', { ...base, end_date: '2028-02-01' })).status).toBe(422);

    // Une date de fin raccourcie supprime les heures des jours en trop
    const patched = await send(admin, `/events/${String(event.id)}`, 'PATCH', { end_date: null });
    expect(await json<{ day_times: unknown }>(patched)).toEqual(expect.objectContaining({ day_times: [] }));
  });
});

describe('documents', () => {
  it('ajoute un PDF dans la partie privée de R2, le remplace puis le supprime', async () => {
    const admin = await loginAdmin();
    const created = await upload(admin, '/resources', 'POST', {
      title: 'Statuts',
      category: 'documentation',
      type: 'pdf',
      visibility: 'public',
      file: new File(['%PDF-1.4 statuts'], 'statuts.pdf'),
    });
    expect(created.status).toBe(201);
    const { id } = await json<{ id: number }>(created);
    const row = await getDb(env).query.resources.findFirst({ where: eq(resources.id, id) });
    expect(row?.filePath).toMatch(/^[0-9a-f]{32}\.pdf$/);
    expect(await env.FILES.get(`private/${row?.filePath ?? ''}`)).not.toBeNull();

    const replaced = await upload(admin, `/resources/${String(id)}/file`, 'PUT', {
      file: new File(['%PDF-1.4 v2'], 'v2.pdf'),
    });
    expect(replaced.status).toBe(200);
    expect(await env.FILES.get(`private/${row?.filePath ?? ''}`)).toBeNull(); // ancien fichier supprimé
    expect(await (await api(`/api/resources/${String(id)}/file`)).text()).toBe('%PDF-1.4 v2');

    expect((await send(admin, `/resources/${String(id)}`, 'DELETE')).status).toBe(204);
    expect((await env.FILES.list({ prefix: 'private/' })).objects).toEqual([]);
  });

  it('refuse un faux PDF', async () => {
    const admin = await loginAdmin();
    const response = await upload(admin, '/resources', 'POST', {
      title: 'Piège',
      category: 'documentation',
      type: 'pdf',
      file: new File(['<script>alert(1)</script>'], 'piege.pdf'),
    });
    expect(response.status).toBe(415);
  });

  it('change la visibilité', async () => {
    const admin = await loginAdmin();
    const [row] = await getDb(env).insert(resources).values({ title: 'Guide', category: 'guides', type: 'pdf' }).returning();
    const response = await send(admin, `/resources/${String(row?.id)}`, 'PATCH', { visibility: 'members' });
    expect(await json<object>(response)).toEqual({ id: row?.id, visibility: 'members' });
  });
});

describe('galerie', () => {
  it('une photo ajoutée reste en attente, puis apparaît une fois publiée', async () => {
    const admin = await loginAdmin();
    const albumId = await createAlbum(admin);
    const response = await upload(admin, `/albums/${String(albumId)}/photos`, 'POST', {
      alt: 'Cadre de couvain',
      file: jpegFile(1600, 1200),
      thumbnail: jpegFile(480, 360),
    });
    expect(response.status).toBe(201);
    const { id, status } = await json<{ id: number; status: string }>(response);
    expect(status).toBe('pending');

    const photo = await getDb(env).query.galleryImages.findFirst({ where: eq(galleryImages.id, id) });
    expect(photo).toMatchObject({ width: 1600, height: 1200 }); // dimensions lues dans le fichier
    expect(photo?.srcPath).toMatch(/^\/media\/gallery\/[0-9a-f]{32}\.jpg$/);
    expect((await json<{ images: unknown[] }>(await api(`/api/albums/${String(albumId)}`))).images).toEqual([]);

    await send(admin, `/photos/${String(id)}`, 'PATCH', { status: 'authorized' });
    const images = (await json<{ images: { src_path: string }[] }>(await api(`/api/albums/${String(albumId)}`))).images;
    expect(images).toHaveLength(1);
    expect((await api(images[0]?.src_path ?? '')).status).toBe(200);
  });

  it('« Publier toutes les photos » publie seulement les photos en attente de cet album', async () => {
    const admin = await loginAdmin();
    const albumId = await createAlbum(admin);
    const otherId = await createAlbum(admin);
    const add = (id: number) =>
      upload(admin, `/albums/${String(id)}/photos`, 'POST', { file: jpegFile(800, 600), thumbnail: jpegFile(400, 300) });
    for (const id of [albumId, albumId, otherId]) expect((await add(id)).status).toBe(201);

    const response = await send(admin, `/albums/${String(albumId)}/publish`, 'POST');
    expect(await json<{ published: number }>(response)).toEqual({ published: 2 });
    expect((await json<{ images: unknown[] }>(await api(`/api/albums/${String(albumId)}`))).images).toHaveLength(2);
    expect((await json<{ images: unknown[] }>(await api(`/api/albums/${String(otherId)}`))).images).toEqual([]);
  });

  it('légende facultative : affichée si elle existe, limitée à 100 caractères, modifiable et effaçable', async () => {
    const admin = await loginAdmin();
    const albumId = await createAlbum(admin);
    const add = (caption?: string) =>
      upload(admin, `/albums/${String(albumId)}/photos`, 'POST', {
        ...(caption !== undefined && { caption }),
        file: jpegFile(800, 600),
        thumbnail: jpegFile(480, 360),
      });
    expect((await add('x'.repeat(101))).status).toBe(422);
    const { id } = await json<{ id: number }>(await add());
    const read = () => getDb(env).query.galleryImages.findFirst({ where: eq(galleryImages.id, id) });
    expect(await read()).toMatchObject({ caption: null, alt: 'Photo de l’album « Rucher »' });

    const path = `/photos/${String(id)}`;
    await send(admin, path, 'PATCH', { caption: 'Le miel coule' });
    await send(admin, path, 'PATCH', { status: 'authorized' }); // ne touche pas à la légende
    expect(await read()).toMatchObject({ caption: 'Le miel coule', alt: 'Le miel coule', status: 'authorized' });
    expect((await send(admin, path, 'PATCH', { caption: 'x'.repeat(101) })).status).toBe(422);
    await send(admin, path, 'PATCH', { caption: null });
    expect(await read()).toMatchObject({ caption: null, alt: 'Photo de la galerie' });
  });

  it('le dernier album créé est en haut, même si sa date est ancienne, et garde sa description', async () => {
    const admin = await loginAdmin();
    const create = (title: string, album_date: string) =>
      send(admin, '/albums', 'POST', { title, album_date, category: 'rucher', description: 'Résumé' });
    await create('Premier', '2026-01-01');
    await new Promise((resolve) => setTimeout(resolve, 5));
    await create('Dernier', '2019-01-01');
    const content = await json<{ albums: { title: string; description: string }[] }>(await send(admin, '/content', 'GET'));
    expect(content.albums.map((a) => [a.title, a.description])).toEqual([
      ['Dernier', 'Résumé'],
      ['Premier', 'Résumé'],
    ]);
  });

  it('refuse une photo contenant encore des métadonnées EXIF (GPS)', async () => {
    const admin = await loginAdmin();
    const albumId = await createAlbum(admin);
    const response = await upload(admin, `/albums/${String(albumId)}/photos`, 'POST', {
      alt: 'Photo GPS',
      file: jpegFile(1600, 1200, true),
      thumbnail: jpegFile(480, 360),
    });
    expect(response.status).toBe(415);
    expect((await env.FILES.list()).objects).toEqual([]);
  });

  it('refuse une image non réduite ou qui n’est pas un JPEG', async () => {
    const admin = await loginAdmin();
    const albumId = await createAlbum(admin);
    const tooWide = await upload(admin, `/albums/${String(albumId)}/photos`, 'POST', {
      alt: 'Trop large',
      file: jpegFile(4000, 3000),
      thumbnail: jpegFile(480, 360),
    });
    expect(tooWide.status).toBe(415);
    const notJpeg = await upload(admin, `/albums/${String(albumId)}/photos`, 'POST', {
      alt: 'Pas une image',
      file: new File(['<html>'], 'x.jpg'),
      thumbnail: jpegFile(480, 360),
    });
    expect(notJpeg.status).toBe(415);
  });

  it('remplacer une photo supprime l’ancienne et la remet en attente ; supprimer l’album efface tout', async () => {
    const admin = await loginAdmin();
    const albumId = await createAlbum(admin);
    const { id } = await json<{ id: number }>(
      await upload(admin, `/albums/${String(albumId)}/photos`, 'POST', {
        alt: 'Avant',
        file: jpegFile(800, 600),
        thumbnail: jpegFile(480, 360),
      }),
    );
    await send(admin, `/photos/${String(id)}`, 'PATCH', { status: 'authorized' });
    const replaced = await upload(admin, `/photos/${String(id)}/file`, 'PUT', {
      file: jpegFile(1200, 900),
      thumbnail: jpegFile(400, 300),
    });
    expect(await json<object>(replaced)).toEqual({ id, status: 'pending' });
    expect((await env.FILES.list()).objects).toHaveLength(2); // nouvelle photo + nouvelle miniature

    expect((await send(admin, `/albums/${String(albumId)}`, 'DELETE')).status).toBe(204);
    expect((await env.FILES.list()).objects).toEqual([]);
    expect(await getDb(env).select().from(galleryAlbums)).toEqual([]);
  });
});

describe('images des pages', () => {
  it('remplace une image de page (l’ancienne est supprimée) ; aucune suppression possible', async () => {
    const admin = await loginAdmin();
    const first = await upload(admin, '/site-images/home-hero', 'PUT', { alt: 'Ruches au rucher', file: jpegFile(1920, 1080) });
    expect(first.status).toBe(200);
    const { src_path: firstPath } = await json<{ src_path: string }>(first);

    await upload(admin, '/site-images/home-hero', 'PUT', { alt: 'Nouvelle bannière', file: jpegFile(1600, 900) });
    expect((await api(firstPath)).status).toBe(404);
    expect((await env.FILES.list()).objects).toHaveLength(1);
    expect(await json<{ alt: string }[]>(await api('/api/site-images'))).toEqual([
      expect.objectContaining({ slot: 'home-hero', alt: 'Nouvelle bannière', width: 1600 }),
    ]);

    expect((await send(admin, '/site-images/home-hero', 'DELETE')).status).toBe(404);
    expect(await getDb(env).select().from(siteImages)).toHaveLength(1);
    expect((await upload(admin, '/site-images/inconnu', 'PUT', { alt: 'xxx', file: jpegFile(10, 10) })).status).toBe(422);
  });
});

describe('espace adhérents géré depuis l’administration', () => {
  it('changer la visibilité conserve description, rubrique et saison', async () => {
    const admin = await loginAdmin();
    const [row] = await getDb(env)
      .insert(resources)
      .values({ title: 'Cours', category: 'documentation', type: 'pdf', description: 'Texte', memberSection: 'formations', season: '2026-2027' })
      .returning();
    expect((await send(admin, `/resources/${String(row?.id)}`, 'PATCH', { visibility: 'members' })).status).toBe(200);
    expect(await getDb(env).query.resources.findFirst()).toMatchObject({
      visibility: 'members',
      description: 'Texte',
      memberSection: 'formations',
      season: '2026-2027',
    });
  });

  it('ajoute une vidéo sans fichier, et refuse un lien dangereux ou non sécurisé', async () => {
    const admin = await loginAdmin();
    const video = { title: 'Essaimage', category: 'videos', type: 'video', visibility: 'members', member_section: 'formations' };
    const ok = await upload(admin, '/resources', 'POST', { ...video, external_url: 'https://www.youtube.com/watch?v=x' });
    expect(ok.status).toBe(201);
    for (const external_url of ['javascript:alert(1)', 'data:text/html,x', 'http://exemple.fr', 'pas un lien']) {
      expect((await upload(admin, '/resources', 'POST', { ...video, external_url })).status).toBe(422);
    }
    expect(await getDb(env).select().from(resources)).toHaveLength(1);
  });

  it('les actualités adhérents, de la plus récente à la plus ancienne', async () => {
    const admin = await loginAdmin();
    await send(admin, '/news', 'POST', { title: 'Ancienne', news_date: '2025-09-06' });
    const created = await send(admin, '/news', 'POST', { title: 'Récente', body: 'Texte', news_date: '2026-11-15' });
    expect(created.status).toBe(201);
    expect((await api('/api/private/member/news')).status).toBe(401);

    const login = await api('/api/auth/member/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: env.MEMBER_PASSWORD }),
    });
    const Cookie = (login.headers.get('set-cookie') ?? '').split(';')[0] ?? '';
    const list = async () => (await json<{ title: string }[]>(await api('/api/private/member/news', { headers: { Cookie } }))).map((n) => n.title);
    expect(await list()).toEqual(['Récente', 'Ancienne']);
    // Un adhérent ne peut rien écrire
    expect((await api('/api/admin/news', { method: 'POST', headers: { Cookie }, body: '{}' })).status).toBe(401);

    const { id } = await json<{ id: number }>(created);
    expect((await send(admin, `/news/${String(id)}`, 'PATCH', { title: 'Modifiée' })).status).toBe(200);
    expect(await list()).toEqual(['Modifiée', 'Ancienne']);
    expect((await send(admin, `/news/${String(id)}`, 'DELETE')).status).toBe(204);
    expect(await list()).toEqual(['Ancienne']);
  });
});

describe('photos d’une actualité', () => {
  it('restent privées, refusent le GPS et disparaissent avec l’actualité', async () => {
    const admin = await loginAdmin();
    const { id } = await json<{ id: number }>(await send(admin, '/news', 'POST', { title: 'Repas', news_date: '2026-11-15' }));
    const path = `/news/${String(id)}/photos`;
    expect((await upload(admin, path, 'POST', { alt: 'Avec GPS', file: jpegFile(800, 600, true) })).status).toBe(415);
    expect((await upload(admin, path, 'POST', { alt: 'Le buffet', file: jpegFile(800, 600) })).status).toBe(201);

    const login = await api('/api/auth/member/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: env.MEMBER_PASSWORD }),
    });
    const Cookie = (login.headers.get('set-cookie') ?? '').split(';')[0] ?? '';
    const [news] = await json<{ photos: { id: number; alt: string }[] }[]>(await api('/api/private/member/news', { headers: { Cookie } }));
    expect(news?.photos).toEqual([expect.objectContaining({ alt: 'Le buffet', width: 800 })]);
    const url = `/api/private/member/news-photos/${String(news?.photos[0]?.id)}`;
    expect((await api(url)).status).toBe(401);
    const ok = await api(url, { headers: { Cookie } });
    expect(ok.headers.get('content-type')).toBe('image/jpeg');
    expect(ok.headers.get('cache-control')).toContain('no-store');
    await ok.arrayBuffer();

    expect((await send(admin, `/news/${String(id)}`, 'DELETE')).status).toBe(204);
    expect((await env.FILES.list()).objects).toEqual([]);
  });
});

describe('questions fréquentes', () => {
  type Faq = { id: number; question: string; answer: string };
  const publicFaq = async () => json<Faq[]>(await api('/api/faq'));

  it('ajout en bas de liste, modification, ordre et suppression, visibles sur la page publique', async () => {
    const admin = await loginAdmin();
    const before = await publicFaq();
    const created = await json<Faq>(await send(admin, '/faq', 'POST', { question: 'Peut-on venir avec des enfants ?', answer: 'Oui.' }));
    expect((await publicFaq()).at(-1)).toEqual(created);

    await send(admin, `/faq/${String(created.id)}`, 'PATCH', { answer: 'Oui, accompagnés.' });
    expect((await send(admin, `/faq/${String(created.id)}/move`, 'POST', { direction: 'up' })).status).toBe(204);
    const moved = await publicFaq();
    expect(moved.at(-2)).toMatchObject({ id: created.id, answer: 'Oui, accompagnés.' });

    expect((await send(admin, `/faq/${String(created.id)}`, 'DELETE')).status).toBe(204);
    expect(await publicFaq()).toEqual(before);
  });

  it('refuse une question vide et protège les écritures', async () => {
    const admin = await loginAdmin();
    expect((await send(admin, '/faq', 'POST', { question: '', answer: 'x' })).status).toBe(422);
    expect((await api('/api/admin/faq', { method: 'POST' })).status).toBe(401);
  });
});

describe('espace adhérents en pages', () => {
  async function loginMember(): Promise<string> {
    const login = await api('/api/auth/member/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: env.MEMBER_PASSWORD }),
    });
    return (login.headers.get('set-cookie') ?? '').split(';')[0] ?? '';
  }
  const titles = async (path: string, Cookie = '') =>
    (await json<{ title: string }[]>(await api(path, { headers: { Cookie } }))).map((x) => x.title);

  it('planning commun : activités publiques et adhérents, jamais les brouillons', async () => {
    const admin = await loginAdmin();
    for (const [title, start_date, visibility] of [
      ['Fête', '2027-05-30', 'public'],
      ['Réunion', '2027-01-10', 'members'],
      ['Brouillon', '2027-02-01', 'draft'],
    ]) {
      expect((await send(admin, '/events', 'POST', { title, start_date, category: 'autre', visibility })).status).toBe(201);
    }
    const Cookie = await loginMember();
    expect(await titles('/api/private/member/events', Cookie)).toEqual(['Réunion', 'Fête']);
    expect(await titles('/api/events')).toEqual(['Fête']);
    expect((await api('/api/private/member/events')).status).toBe(401);
  });

  it('actualités : les 3 dernières publiques sur le site, les autres réservées aux adhérents', async () => {
    const admin = await loginAdmin();
    for (const [title, news_date, visibility] of [
      ['P1', '2026-01-01', 'public'],
      ['P2', '2026-02-01', 'public'],
      ['P3', '2026-03-01', 'public'],
      ['P4', '2026-04-01', 'public'],
      ['Adhérents', '2026-05-01', 'members'],
      ['Brouillon', '2026-06-01', 'draft'],
    ]) {
      expect((await send(admin, '/news', 'POST', { title, news_date, visibility })).status).toBe(201);
    }
    expect(await titles('/api/news')).toEqual(['P4', 'P3', 'P2']);
    expect(await titles('/api/private/member/news', await loginMember())).toEqual(['Adhérents']);
  });

  it('photo d’actualité : publique seulement si l’actualité est publique', async () => {
    const admin = await loginAdmin();
    const { id } = await json<{ id: number }>(await send(admin, '/news', 'POST', { title: 'Repas', news_date: '2026-11-15' }));
    expect((await upload(admin, `/news/${String(id)}/photos`, 'POST', { alt: 'Le buffet', file: jpegFile(800, 600) })).status).toBe(201);
    const [photo] = await getDb(env).select().from(memberNewsImages);
    const url = `/api/news-photos/${String(photo?.id)}`;
    expect((await api(url)).status).toBe(404); // actualité adhérents par défaut
    await send(admin, `/news/${String(id)}`, 'PATCH', { visibility: 'public' });
    const ok = await api(url);
    expect(ok.status).toBe(200);
    await ok.arrayBuffer();
  });

  it('documents et albums de l’espace adhérents : seulement ceux réservés aux adhérents', async () => {
    await getDb(env)
      .insert(resources)
      .values([
        { title: 'Public', category: 'guides', type: 'pdf', visibility: 'public' },
        { title: 'Réservé', category: 'guides', type: 'pdf', visibility: 'members' },
      ]);
    const admin = await loginAdmin();
    for (const [title, visibility] of [['Album public', 'public'], ['Album adhérents', 'members']]) {
      await send(admin, '/albums', 'POST', { title, category: 'rucher', visibility });
    }
    const Cookie = await loginMember();
    expect(await titles('/api/private/member/resources', Cookie)).toEqual(['Réservé']);
    expect(await titles('/api/private/member/albums', Cookie)).toEqual(['Album adhérents']);
    expect(await titles('/api/albums')).toEqual(['Album public']);
  });

  it('photo d’un album adhérents : jamais par /media, seulement avec une session', async () => {
    const admin = await loginAdmin();
    const { id: albumId } = await json<{ id: number }>(
      await send(admin, '/albums', 'POST', { title: 'Réservé', category: 'rucher', visibility: 'members' }),
    );
    const added = await upload(admin, `/albums/${String(albumId)}/photos`, 'POST', { file: jpegFile(800, 600), thumbnail: jpegFile(400, 300) });
    const { id: photoId } = await json<{ id: number }>(added);
    await send(admin, `/photos/${String(photoId)}`, 'PATCH', { status: 'authorized' });
    const Cookie = await loginMember();
    const [album] = await json<{ id: number }[]>(await api('/api/private/member/albums', { headers: { Cookie } }));
    const { images } = await json<{ images: { src_path: string }[] }>(
      await api(`/api/private/member/albums/${String(album?.id)}`, { headers: { Cookie } }),
    );
    const path = images[0]?.src_path ?? '';
    expect((await api(path)).status).toBe(404);
    expect((await api(`/api/private/member${path}`)).status).toBe(401);
    const asMember = await api(`/api/private/member${path}`, { headers: { Cookie } });
    expect(asMember.status).toBe(200);
    await asMember.arrayBuffer();
    const asAdmin = await api(`/api/admin${path}`, { headers: admin.headers });
    expect(asAdmin.status).toBe(200);
    await asAdmin.arrayBuffer();

    // Repassé en public : la photo redevient accessible à tous
    await send(admin, `/albums/${String(albumId)}`, 'PATCH', { visibility: 'public' });
    const pub = await api(path);
    expect(pub.status).toBe(200);
    await pub.arrayBuffer();
  });
});

describe('boîte à idées', () => {
  type Idea = { id: number; message: string; author: string | null; created_at: string };

  it('un adhérent envoie une idée (CSRF exigé), l’admin la lit et la supprime', async () => {
    const login = await api('/api/auth/member/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: env.MEMBER_PASSWORD }),
    });
    const { csrf_token: csrf } = await json<{ csrf_token: string }>(login);
    const Cookie = (login.headers.get('set-cookie') ?? '').split(';')[0] ?? '';
    const post = (body: unknown, headers: Record<string, string> = { Cookie, 'X-CSRF-Token': csrf }) =>
      api('/api/private/member/suggestions', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

    expect((await post({ message: 'Une ruche pédagogique' }, {})).status).toBe(401);
    expect((await post({ message: 'Une ruche pédagogique' }, { Cookie })).status).toBe(403);
    expect((await post({ message: '' })).status).toBe(422);
    expect((await post({ message: '  Une ruche pédagogique  ', author: '' })).status).toBe(201);
    expect((await post({ message: 'Un atelier bougies', author: 'Camille' })).status).toBe(201);

    const admin = await loginAdmin();
    const ideas = await json<Idea[]>(await send(admin, '/suggestions', 'GET'));
    expect(ideas.map(({ message, author }) => ({ message, author }))).toEqual([
      { message: 'Un atelier bougies', author: 'Camille' },
      { message: 'Une ruche pédagogique', author: null },
    ]);
    expect((await send(admin, `/suggestions/${String(ideas[0]?.id)}`, 'DELETE')).status).toBe(204);
    expect(await json<Idea[]>(await send(admin, '/suggestions', 'GET'))).toHaveLength(1);
  });
});
