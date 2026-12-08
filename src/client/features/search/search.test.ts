import { describe, expect, it } from 'vitest';
import { SITE_ENTRIES, searchEntries, type SearchEntry } from './search';

const entries: SearchEntry[] = [
  { group: 'Activités', title: 'Fête de l’Abeille', text: 'Château de Buc', to: '/a' },
  { group: 'Activités', title: 'Master Classe', text: 'Élevage de reine et récolte', to: '/b' },
  { group: 'Galerie', title: 'Récolte 2024', text: 'miel', to: '/c' },
];

describe('searchEntries', () => {
  it('ignore accents et majuscules, cherche dans le titre et le texte', () => {
    expect(searchEntries(entries, 'RECOLTE').map((e) => e.to)).toEqual(['/c', '/b']); // titre d'abord
    expect(searchEntries(entries, 'reine').map((e) => e.to)).toEqual(['/b']);
    expect(searchEntries(entries, 'l’abeille').map((e) => e.to)).toEqual(['/a']);
  });

  it('demande tous les mots et ignore une recherche vide', () => {
    expect(searchEntries(entries, 'récolte miel').map((e) => e.to)).toEqual(['/c']);
    expect(searchEntries(entries, 'récolte château')).toEqual([]);
    expect(searchEntries(entries, '  à ')).toEqual([]);
  });

  it('trouve les questions fréquentes et les parties des pages', () => {
    expect(searchEntries(SITE_ENTRIES, 'cotisation').some((e) => e.to === '/nous-rejoindre#section-questions')).toBe(true);
    expect(searchEntries(SITE_ENTRIES, 'bureau').some((e) => e.to === '/association#section-bureau')).toBe(true);
  });
});
