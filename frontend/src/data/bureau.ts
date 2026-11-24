import type { BureauMemberPublic } from '@/types/content';

/**
 * Membres du bureau de l'association Les Ruches de Buc.
 * Source : https://ruchesdebuc.jimdofree.com/accueil/les-membres-du-bureau/
 * Audit novembre 2026.
 *
 * ⚠️ Pas de photos disponibles publiquement — photoUrl sera renseigné
 *    après obtention des autorisations individuelles auprès des membres.
 * ⚠️ Pas de biographies ni d'emails individuels dans la source publique.
 */
export const BUREAU_MEMBERS: BureauMemberPublic[] = [
  {
    id: 'president',
    firstName: 'Franck',
    lastName: 'SUBLEMONTIER',
    role: 'Président',
    order: 1,
  },
  {
    id: 'tresorier',
    firstName: 'Robert',
    lastName: 'JOANNAN',
    role: 'Trésorier',
    order: 2,
  },
  {
    id: 'vice-president',
    firstName: 'Jean-Christophe',
    lastName: 'HILAIRE',
    role: 'Vice Président',
    order: 3,
  },
  {
    id: 'secretaire',
    firstName: 'Bertrand',
    lastName: 'LOGEAIS',
    role: 'Secrétaire',
    order: 4,
  },
];
