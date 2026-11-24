import { describe, it, expect } from 'vitest';
import type { Resource } from '@/types/resources';
import {
  normalizeText,
  searchResources,
  filterResourcesByCategory,
  sortResources,
} from './resourceUtils';

const RES: Resource[] = [
  {
    id: 'guide-hivernage',
    title: 'Guide de mise en hivernage',
    category: 'guides',
    type: 'pdf',
    availability: 'pending',
    source: 'test',
    date: '2021-01-18',
  },
  {
    id: 'abeilles-etat-sauvage',
    title: 'Abeilles mellifères à l\u2019état sauvage',
    category: 'livres',
    type: 'book',
    availability: 'available',
    source: 'test',
    creator: 'Albouy Vincent',
  },
  {
    id: 'mooc',
    title: 'MOOC Abeille et Environnement',
    description: 'Cours en ligne',
    category: 'liens',
    type: 'external-link',
    availability: 'available',
    source: 'test',
  },
  {
    id: 'conference',
    title: 'Piégeage du frelon asiatique',
    category: 'videos',
    type: 'video',
    availability: 'pending',
    source: 'test',
    date: '2021-02-08',
  },
];

describe('normalizeText', () => {
  it('passe en minuscules et retire les accents', () => {
    expect(normalizeText('Mellifères ÉTÉ')).toBe('melliferes ete');
  });

  it('remplace la ponctuation par des espaces', () => {
    expect(normalizeText('l\u2019état-sauvage')).toBe('l etat sauvage');
  });
});

describe('searchResources', () => {
  it('retourne toutes les ressources si la requête est vide', () => {
    expect(searchResources(RES, '   ')).toHaveLength(4);
  });

  it('trouve une ressource sans tenir compte de la casse', () => {
    expect(searchResources(RES, 'MOOC').map((r) => r.id)).toEqual(['mooc']);
  });

  it('trouve une ressource sans tenir compte des accents', () => {
    expect(searchResources(RES, 'melliferes').map((r) => r.id)).toEqual(['abeilles-etat-sauvage']);
  });

  it('cherche dans l\u2019auteur', () => {
    expect(searchResources(RES, 'albouy').map((r) => r.id)).toEqual(['abeilles-etat-sauvage']);
  });

  it('cherche dans la description', () => {
    expect(searchResources(RES, 'cours ligne').map((r) => r.id)).toEqual(['mooc']);
  });

  it('exige que tous les mots soient présents', () => {
    expect(searchResources(RES, 'frelon hivernage')).toEqual([]);
  });

  it('retourne un tableau vide si rien ne correspond', () => {
    expect(searchResources(RES, 'xyzabc')).toEqual([]);
  });
});

describe('filterResourcesByCategory', () => {
  it('retourne tout pour "all"', () => {
    expect(filterResourcesByCategory(RES, 'all')).toHaveLength(4);
  });

  it('ne garde que la catégorie choisie', () => {
    expect(filterResourcesByCategory(RES, 'videos').map((r) => r.id)).toEqual(['conference']);
  });

  it('retourne un tableau vide pour une catégorie sans ressource', () => {
    expect(filterResourcesByCategory(RES, 'recettes')).toEqual([]);
  });
});

describe('sortResources', () => {
  it('trie par titre en ordre alphabétique français', () => {
    const titles = sortResources(RES, 'title').map((r) => r.title);
    expect(titles[0]).toBe('Abeilles mellifères à l\u2019état sauvage');
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' })));
  });

  it('trie par date croissante et place les ressources sans date en fin', () => {
    expect(sortResources(RES, 'date').map((r) => r.id)).toEqual([
      'guide-hivernage',
      'conference',
      'abeilles-etat-sauvage',
      'mooc',
    ]);
  });

  it('inverse l\u2019ordre avec la direction desc', () => {
    const ids = sortResources(RES, 'date', 'desc').map((r) => r.id);
    expect(ids.slice(0, 2)).toEqual(['conference', 'guide-hivernage']);
  });

  it('ne modifie pas le tableau d\u2019origine', () => {
    const before = RES.map((r) => r.id);
    sortResources(RES, 'title');
    expect(RES.map((r) => r.id)).toEqual(before);
  });
});
