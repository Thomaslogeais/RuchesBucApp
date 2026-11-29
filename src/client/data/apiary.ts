import type { Apiary } from '@/types/content';

/**
 * Ruchers de l'association Les Ruches de Buc.
 * Source : https://ruchesdebuc.jimdofree.com/ — Audit novembre 2026.
 *
 * ⚠️ Les coordonnées GPS ne sont pas publiées sur le site actuel.
 *    À demander à l'association (voir references/missing-content.md §6).
 */
export const APIARIES: Apiary[] = [
  {
    id: 'pre-clos',
    name: 'Rucher du Pré Clos',
    description:
      'Premier rucher de l\'association, ouvert en avril 2019. Terrain de 3 000 m² au Sud de la zone d\'activité de Buc, en limite de terres agricoles, mis à disposition par la commune. Accueille les ruches associatives et les ruches pédagogiques.',
    openedYear: 2019,
    landPartner: 'Commune de Buc',
  },
  {
    id: 'golf',
    name: 'Rucher du Golf',
    description:
      'Second rucher de l\'association, ouvert en 2021 dans le cadre d\'un partenariat avec le Golf de Buc. Accueille des ruches associatives et adhérents.',
    openedYear: 2021,
    landPartner: 'Golf de Buc',
  },
];
