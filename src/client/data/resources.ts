import type { Resource } from '@/types/resources';

/**
 * Ressources publiques de l'association Les Ruches de Buc (guides, documentation, vidéos, liens).
 * Source : https://ruchesdebuc.jimdofree.com/ressources-documentaires/ — audit novembre 2026.
 *
 * ⚠️ RÈGLES :
 * - availability 'pending' = référencé sur le site officiel mais absent de public/.
 *   Aucun bouton de téléchargement n'est affiché pour ces ressources.
 * - Aucun lien externe n'est ajouté sans vérification.
 * - Les documents membres (espace adhérents) ne figurent pas ici.
 */
export const RESOURCES: Resource[] = [
  {
    id: 'guide-hivernage',
    title: 'Guide des bonnes pratiques de mise en hivernage des colonies',
    category: 'guides',
    type: 'pdf',
    fileSize: '139.9 KB',
    fileUrl: '/documents/guide-hivernage.pdf',
    availability: 'pending',
    source: 'Page « Guides & Replay » (PDF).',
  },
  {
    id: 'guide-debutants',
    title: 'Guide d\u2019apiculture pour les débutants',
    category: 'guides',
    type: 'pdf',
    fileSize: '5.2 MB',
    fileUrl: '/documents/guide-apiculture-debutants.pdf',
    availability: 'pending',
    source: 'Page « Guides & Replay » (PDF).',
  },
  {
    id: 'poids-theorique-ruche',
    title: 'Calcul du poids théorique d\u2019une ruche',
    category: 'documentation',
    type: 'pdf',
    fileSize: '9.5 KB',
    fileUrl: '/documents/poids-theorique-ruche.pdf',
    availability: 'pending',
    source: 'Page « Programme de la saison » (document de formation).',
  },
  {
    id: 'fiche-visite',
    title: 'Fiche de visite vierge (ruches collectives)',
    category: 'documentation',
    type: 'pdf',
    fileSize: '75.3 KB',
    fileUrl: '/documents/fiche-visite.pdf',
    availability: 'pending',
    source: 'Page « Apprendre avec les ruches collectives ».',
  },
  {
    id: 'analyse-miel-printemps-2022',
    title: 'Analyse de miel de printemps (CETAM, décembre 2022)',
    category: 'documentation',
    type: 'pdf',
    date: '2022-12-01',
    fileSize: '279 KB',
    fileUrl: '/documents/analyse-miel-printemps-2022.pdf',
    availability: 'pending',
    source: 'Page « Apprendre avec les ruches collectives ».',
  },
  {
    id: 'analyse-miel-ete-2022',
    title: 'Analyse de miel d\u2019été (CETAM, décembre 2022)',
    category: 'documentation',
    type: 'pdf',
    date: '2022-12-01',
    fileSize: '280 KB',
    fileUrl: '/documents/analyse-miel-ete-2022.pdf',
    availability: 'pending',
    source: 'Page « Apprendre avec les ruches collectives ».',
  },
  {
    id: 'conference-frelon-asiatique',
    title: 'Piégeage de Vespa velutina nigrithorax au printemps',
    description: 'Conférence sur le piégeage du frelon asiatique au printemps.',
    category: 'videos',
    type: 'video',
    date: '2021-01-18',
    creator: 'Dr Étienne Calais (GDSAIF)',
    availability: 'pending',
    source: 'Page « Guides & Replay » (conférence GDSAIF, 18 janvier 2021).',
  },
  {
    id: 'conference-visite-tsa',
    title: 'La Visite Sanitaire Apicole (TSA)',
    description: 'Présentation de la visite sanitaire apicole par des experts du GDSAIF.',
    category: 'videos',
    type: 'video',
    date: '2021-02-08',
    creator: 'Dr Odile Fage, Isabelle Aimonetti, Olivier Miens (GDSAIF)',
    availability: 'pending',
    source: 'Page « Guides & Replay » (conférence GDSAIF, 8 février 2021).',
  },
  {
    id: 'mooc-abeille-environnement',
    title: 'MOOC « Abeille et Environnement »',
    description:
      'Un cours en ligne ouvert à tous les publics : étudiants, apiculteurs amateurs ou professionnels, citoyens.',
    category: 'liens',
    type: 'external-link',
    externalUrl: 'https://www.fun-mooc.fr/',
    availability: 'available',
    source: 'Page « Guides & Replay » (lien vers fun-mooc.fr).',
  },
];
