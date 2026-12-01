import { describe, it, expect } from 'vitest';
import type { GalleryAlbum, GalleryPhoto } from '@/types/gallery';
import {
  filterAlbumsByCategory,
  filterAlbumsBySeason,
  getAvailableSeasons,
  sortAdminAlbums,
  sortAlbumsNewestFirst,
  countAuthorizedPhotos,
  nextIndex,
  previousIndex,
} from './galleryUtils';

function photo(id: string, status: GalleryPhoto['status'] = 'pending'): GalleryPhoto {
  return { id, alt: id, width: 4, height: 3, status };
}

function album(
  id: string,
  overrides: Partial<Pick<GalleryAlbum, 'category' | 'season' | 'date'>> & { images?: GalleryPhoto[] } = {},
): GalleryAlbum {
  return {
    id,
    title: id,
    description: '',
    category: overrides.category ?? 'rucher',
    season: overrides.season,
    date: overrides.date,
    coverImage: photo(`${id}-cover`),
    images: overrides.images ?? [],
    source: 'test',
  };
}

const ALBUMS: GalleryAlbum[] = [
  album('a', { category: 'rucher', season: '2020-2021', date: '2021-03-07' }),
  album('b', { category: 'formation', season: '2021-2022', date: '2022-03-29' }),
  album('c', { category: 'recolte', season: '2019-2020', date: '2020-07-21' }),
  album('d', { category: 'evenement', season: '2021-2022' }),
];

describe('filterAlbumsByCategory', () => {
  it('retourne tous les albums pour "all"', () => {
    expect(filterAlbumsByCategory(ALBUMS, 'all')).toHaveLength(4);
  });

  it('ne garde que la catégorie choisie', () => {
    expect(filterAlbumsByCategory(ALBUMS, 'formation').map((a) => a.id)).toEqual(['b']);
  });

  it('retourne un tableau vide si aucune catégorie ne correspond', () => {
    expect(filterAlbumsByCategory(ALBUMS, 'chantier')).toEqual([]);
  });
});

describe('filterAlbumsBySeason', () => {
  it('retourne tout si la saison est vide', () => {
    expect(filterAlbumsBySeason(ALBUMS, '')).toHaveLength(4);
  });

  it('filtre sur une saison exacte', () => {
    expect(filterAlbumsBySeason(ALBUMS, '2021-2022').map((a) => a.id)).toEqual(['b', 'd']);
  });

  it('retourne un tableau vide pour une saison inconnue', () => {
    expect(filterAlbumsBySeason(ALBUMS, '1999-2000')).toEqual([]);
  });
});

describe('getAvailableSeasons', () => {
  it('liste les saisons uniques, la plus récente en premier', () => {
    expect(getAvailableSeasons(ALBUMS)).toEqual(['2021-2022', '2020-2021', '2019-2020']);
  });
});

describe('sortAdminAlbums', () => {
  it('suit le même ordre que la galerie publique', () => {
    const admin = ALBUMS.map((a) => ({ id: a.id, album_date: a.date ?? null, season: a.season ?? null }));
    expect(sortAdminAlbums(admin).map((a) => a.id)).toEqual(sortAlbumsNewestFirst(ALBUMS).map((a) => a.id));
  });
});

describe('sortAlbumsNewestFirst', () => {
  it('trie du plus récent au plus ancien et situe les albums sans date par leur saison', () => {
    expect(sortAlbumsNewestFirst(ALBUMS).map((a) => a.id)).toEqual(['b', 'd', 'a', 'c']);
  });

  it('place un album sans date à la rentrée de sa saison, et ceux sans saison en dernier', () => {
    const albums = [
      album('sans-rien'),
      album('avril-2021', { date: '2021-04-04', season: '2020-2021' }),
      album('saison-2021', { season: '2021-2022' }),
      album('octobre-2022', { date: '2022-10-01', season: '2022-2023' }),
      album('saison-2024', { season: '2024-2025' }),
    ];
    expect(sortAlbumsNewestFirst(albums).map((a) => a.id)).toEqual([
      'saison-2024',
      'octobre-2022',
      'saison-2021',
      'avril-2021',
      'sans-rien',
    ]);
  });

  it('à date égale, le dernier créé passe devant', () => {
    const albums = [album('9', { date: '2021-09-01' }), album('10', { date: '2021-09-01' })];
    expect(sortAlbumsNewestFirst(albums).map((a) => a.id)).toEqual(['10', '9']);
  });

  it('ne modifie pas le tableau d\u2019origine', () => {
    const before = ALBUMS.map((a) => a.id);
    sortAlbumsNewestFirst(ALBUMS);
    expect(ALBUMS.map((a) => a.id)).toEqual(before);
  });
});

describe('countAuthorizedPhotos', () => {
  it('ne compte que les photos autorisées', () => {
    const withMix = album('m', {
      images: [photo('1', 'authorized'), photo('2', 'pending'), photo('3', 'authorized')],
    });
    expect(countAuthorizedPhotos(withMix)).toBe(2);
  });

  it('retourne 0 quand toutes les photos sont en attente', () => {
    expect(countAuthorizedPhotos(album('p', { images: [photo('1')] }))).toBe(0);
  });
});

describe('navigation lightbox (nextIndex / previousIndex)', () => {
  it('avance d\u2019une photo', () => {
    expect(nextIndex(0, 3)).toBe(1);
  });

  it('revient au début après la dernière photo', () => {
    expect(nextIndex(2, 3)).toBe(0);
  });

  it('recule d\u2019une photo', () => {
    expect(previousIndex(2, 3)).toBe(1);
  });

  it('passe à la dernière photo depuis la première', () => {
    expect(previousIndex(0, 3)).toBe(2);
  });

  it('reste à 0 quand il n\u2019y a aucune photo', () => {
    expect(nextIndex(0, 0)).toBe(0);
    expect(previousIndex(0, 0)).toBe(0);
  });
});
