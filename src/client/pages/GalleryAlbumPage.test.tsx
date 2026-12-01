import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { GaleriePage } from '@/pages/GaleriePage';
import { GalleryAlbumPage } from '@/pages/GalleryAlbumPage';

const SUMMARY = {
  id: 1,
  title: 'Récolte',
  description: 'Au rucher',
  album_date: '2022-07-21',
  season: '2021-2022',
  category: 'recolte',
  photo_count: 2,
  cover_thumbnail_path: '/media/gallery/t1.jpg',
};

const photo = (id: number, status = 'authorized') => ({
  id,
  alt: `Photo ${String(id)}`,
  caption: null,
  src_path: `/media/gallery/p${String(id)}.jpg`,
  thumbnail_path: `/media/gallery/t${String(id)}.jpg`,
  width: 1600,
  height: 1200,
  status,
});

function open(path: string, body: unknown, status = 200) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status }))),
  );
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/galerie" element={<GaleriePage />} />
        <Route path="/galerie/:albumId" element={<GalleryAlbumPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('galerie', () => {
  it('affiche le nombre de photos publiées et un lien vers l’album', async () => {
    open('/galerie', [SUMMARY]);
    expect(await screen.findByText('2 photos')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Récolte/ })).toHaveAttribute('href', '/galerie/1');
  });

  it('montre toutes les photos publiées, jamais celles en attente', async () => {
    open('/galerie/1', { ...SUMMARY, images: [photo(1), photo(2), photo(3, 'pending')] });
    expect(await screen.findByRole('heading', { name: 'Récolte' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Agrandir/ })).toHaveLength(2);
  });

  it('ouvre la photo en grand, passe à la suivante et se ferme au clavier', async () => {
    const user = userEvent.setup();
    open('/galerie/1', { ...SUMMARY, images: [photo(1), photo(2)] });
    await user.click(await screen.findByRole('button', { name: 'Agrandir : Photo 1' }));
    expect(screen.getByRole('img', { name: 'Photo 1' })).toHaveAttribute('src', '/media/gallery/p1.jpg');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('img', { name: 'Photo 2' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('affiche la légende sous la photo seulement quand il y en a une', async () => {
    open('/galerie/1', { ...SUMMARY, images: [{ ...photo(1), caption: 'Le miel coule' }, photo(2)] });
    expect(await screen.findByText('Le miel coule')).toBeInTheDocument();
    expect(screen.queryByText('Photo 2')).not.toBeInTheDocument();
  });

  it('annonce un album sans photo', async () => {
    open('/galerie/1', { ...SUMMARY, images: [] });
    expect(await screen.findByText('Photographies à venir')).toBeInTheDocument();
  });

  it('distingue un album introuvable d’une panne', async () => {
    open('/galerie/99', { error: { code: 'not_found', message: 'x' } }, 404);
    expect(await screen.findByText('Album introuvable')).toBeInTheDocument();
  });

  it('propose de réessayer en cas de panne', async () => {
    open('/galerie/1', {}, 500);
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument();
  });
});
