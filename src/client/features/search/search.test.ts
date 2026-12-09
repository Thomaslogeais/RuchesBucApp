import { describe, expect, it } from 'vitest';
import { SITE_ENTRIES, contentEntries, excerpt, searchEntries, type SearchEntry } from './search';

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

  it('montre un extrait autour du mot quand le titre ne le contient pas', () => {
    const page: SearchEntry = {
      group: 'Pages du site',
      title: 'Fonctionnement',
      text: 'Les adhérents se retrouvent au rucher chaque semaine en saison. En été, l’extraction du miel réunit tout le monde autour du nouvel extracteur prêté par la commune.',
      to: '/f',
    };
    expect(excerpt(page, 'extraction')).toBe(
      '…rucher chaque semaine en saison. En été, l’extraction du miel réunit tout le monde autour du nouvel extracteur…',
    );
    expect(excerpt(page, 'fonctionnement')).toBeUndefined(); // déjà dans le titre
    expect(excerpt({ ...page, keywords: 'ruche', text: '' }, 'ruche')).toBeUndefined(); // mots-clés jamais montrés
  });

  it('trouve les questions fréquentes et les parties des pages', () => {
    const faq = [{ id: 1, question: 'Quel est le montant de la cotisation ?', answer: 'Contactez le bureau.' }];
    const all = [...SITE_ENTRIES, ...contentEntries([], [], [], faq)];
    expect(searchEntries(all, 'cotisation').some((e) => e.to === '/nous-rejoindre#section-questions')).toBe(true);
    expect(searchEntries(SITE_ENTRIES, 'bureau').some((e) => e.to === '/association#section-bureau')).toBe(true);
  });
});
