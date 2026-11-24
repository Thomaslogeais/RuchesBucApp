import type { AssociationActivity } from '@/types/events';

/**
 * Activités réellement décrites sur le site officiel de l'association.
 * Source : https://ruchesdebuc.jimdofree.com/ (audit novembre 2026).
 * ⚠️ Ne rien ajouter sans confirmation de l'association.
 */
export const ASSOCIATION_ACTIVITIES: AssociationActivity[] = [
  {
    id: 'formation-debutants',
    title: 'Formation des débutants',
    description:
      'Cours théoriques en salle (sécurité, présentation de la ruche, cycle de vie de l\u2019abeille, hivernage, varroa) et séances pratiques au rucher (tenue, enfumoir, nourrissage, récolte).',
    source: 'programme',
  },
  {
    id: 'visites-ruches',
    title: 'Visites des ruches',
    description:
      'Visites des ruches collectives au rucher, avec suivi des colonies consigné dans le logiciel Visibee et une fiche de visite dédiée.',
    source: 'ruches-collectives',
  },
  {
    id: 'entretien-colonies',
    title: 'Entretien des colonies',
    description:
      'Gestion collective du rucher : achats groupés de ruches et d\u2019essaims, traitement contre le varroa réalisé simultanément, pesée des ruches.',
    source: 'programme',
  },
  {
    id: 'recolte-extraction',
    title: 'Récolte et extraction',
    description:
      'Miellées en commun, extraction réalisée avec le matériel de l\u2019association, première récolte collective en juillet 2019.',
    source: 'activites-rucher',
  },
  {
    id: 'sensibilisation',
    title: 'Sensibilisation du public',
    description:
      'Participation aux fêtes locales et au forum des associations de Buc, conférences et visites du rucher pour faire connaître l\u2019abeille et la biodiversité.',
    source: 'activites-rucher',
  },
];
