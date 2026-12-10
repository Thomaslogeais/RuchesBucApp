import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../../db/schema';
import { CATEGORY_LABELS, CATEGORY_OPTIONS } from './categories';

describe('types communs aux activités et à la galerie', () => {
  it('même liste que le serveur', () => {
    expect(Object.keys(CATEGORY_LABELS).sort()).toEqual([...CATEGORIES].sort());
  });

  it('ordre alphabétique des libellés, accents compris, « Autre » en dernier', () => {
    expect(CATEGORY_OPTIONS.map((c) => CATEGORY_LABELS[c])).toEqual([
      'Atelier', 'Chantier', 'Événement', 'Extraction', 'Fête', 'Formation', 'Forum',
      'Récolte', 'Repas', 'Réunion', 'Rucher', 'Sensibilisation', 'Vente', 'Visite', 'Autre',
    ]);
  });
});
