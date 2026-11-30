/** Rubriques de documents de l'espace adhérents (identiques à MEMBER_SECTIONS côté serveur). */
export type MemberSection = 'formations' | 'comptes-rendus' | 'administratif' | 'ruchers' | 'archives';

export const MEMBER_SECTIONS: readonly { id: MemberSection; title: string; description: string }[] = [
  { id: 'formations', title: 'Supports de formation', description: 'Cours et vidéos, classés par saison.' },
  { id: 'comptes-rendus', title: 'Comptes rendus', description: 'Assemblées générales et réunions.' },
  {
    id: 'administratif',
    title: 'Documents administratifs',
    description: 'Statuts, règlement intérieur et pièces de l’association.',
  },
  { id: 'ruchers', title: 'Localiser nos ruchers', description: 'Accès et plans des ruchers.' },
  {
    id: 'archives',
    title: 'Archives et ressources',
    description: 'Saisons passées, bibliothèque, botanique et autres documents.',
  },
];
