import type { Book, LearningResource } from '@/types/content';

/**
 * Ouvrages recommandés par le bureau de l'association.
 * Source : https://ruchesdebuc.jimdofree.com/ressources-documentaires/un-peu-de-lecture/
 * Audit novembre 2026.
 *
 * "availableFrom" indique le prénom du membre de l'association
 * chez qui l'ouvrage peut être emprunté.
 * Catalogue complet : La bibliothèque du Rucher-2.pdf (5.2 MB) — à récupérer depuis Jimdo.
 */
export const BOOKS: Book[] = [
  {
    id: 'traite-rustica',
    title: 'Le Traité Rustica de l\'Apiculture',
    author: '(collectif)',
    publisher: 'Rustica',
    collection: 'Les traités Rustica',
    isbn: '2815312670',
    description: 'L\'abeille et la colonie, l\'apiculture aujourd\'hui, les produits et leur exploitation, le rucher au fil des saisons, gérer ses ruches à distance.',
  },
  {
    id: 'au-trou-de-vol',
    title: 'Au Trou de Vol',
    author: 'Storch',
    publisher: 'Éditions européennes apicoles',
    description: 'Observations au trou de vol pendant les mois d\'hiver, le jour du vol de propreté, au printemps, à l\'époque de la grande floraison, à la rencontre de l\'hiver.',
    availableFrom: 'Nadine',
  },
  {
    id: 'apiculture-mois-par-mois',
    title: 'L\'Apiculture Mois par Mois',
    author: 'Jean Riondet',
    publisher: 'Broché',
    year: 2018,
    isbn: '2841389766',
    description: 'Un pense-bête mois par mois pour l\'apiculteur.',
  },
  {
    id: 'abeilles-etat-sauvage',
    title: 'Abeilles Mellifères à l\'État Sauvage',
    author: 'Albouy Vincent',
    publisher: 'Éditions de Terran',
    year: 2019,
    isbn: '2359811150',
    description: 'Excellent livre pour comprendre les abeilles faussement qualifiées de "domestiques".',
    availableFrom: 'Nadine',
  },
  {
    id: 'planter-arbres-abeilles',
    title: 'Planter des Arbres pour les Abeilles',
    author: 'Yves Darricau',
    publisher: 'Terran Eds De',
    year: 2018,
    isbn: '2359810936',
    availableFrom: 'Jean-Christophe',
  },
  {
    id: 'guide-plantes-melliferes',
    title: 'Guide des Plantes Mellifères',
    author: 'Catherine Reeb & Thomas Silberfeld',
    publisher: 'Delachaux et Niestlé',
    collection: 'Guide Delachaux',
    year: 2016,
    isbn: '2603024671',
    availableFrom: 'Jean-Christophe',
  },
];

/**
 * Guides téléchargeables et ressources pédagogiques en ligne.
 * Source : https://ruchesdebuc.jimdofree.com/ressources-documentaires/guides-replay/
 * Audit novembre 2026.
 *
 * ⚠️ Les PDFs référencés (pdf-guide) ne sont pas encore disponibles dans public/documents/.
 *    Les récupérer manuellement depuis Jimdo et mettre à jour les urls + available = true.
 */
export const LEARNING_RESOURCES: LearningResource[] = [
  {
    id: 'guide-hivernage',
    title: 'Guide des bonnes pratiques de mise en hivernage des colonies',
    type: 'pdf-guide',
    fileSize: '139.9 KB',
    url: '/documents/guide-hivernage.pdf',
  },
  {
    id: 'guide-debutants',
    title: 'Guide d\'Apiculture pour les débutants',
    type: 'pdf-guide',
    fileSize: '5.2 MB',
    url: '/documents/guide-apiculture-debutants.pdf',
  },
  {
    id: 'mooc-abeille-environnement',
    title: 'MOOC Abeille et Environnement',
    type: 'mooc',
    description: 'Un MOOC qui s\'adresse à tous les publics : étudiant, apiculteur amateur ou professionnel, agriculteur ou simple citoyen. Prérequis : curiosité pour les enjeux environnementaux et sociétaux associés aux abeilles.',
    url: 'https://www.fun-mooc.fr/cours/#search?query=abeille%2Bet%2Benvironnement&page=1&rpp=50',
  },
  {
    id: 'conference-frelon-asiatique',
    title: 'Conférence : Piégeage de Vespa velutina nigrithorax au printemps',
    type: 'video-replay',
    description: 'Conférence sur le piégeage du frelon asiatique au printemps.',
    speakers: ['Dr Étienne Calais'],
    organization: 'GDSAIF',
    date: '2021-01-18',
  },
  {
    id: 'conference-visite-tsa',
    title: 'Conférence GDSAIF : La Visite Sanitaire Apicole (TSA)',
    type: 'video-replay',
    description: 'Présentation de la visite sanitaire apicole (TSA) par des experts du GDSAIF.',
    speakers: ['Dr Odile Fage', 'Isabelle Aimonetti', 'Olivier Miens'],
    organization: 'GDSAIF',
    date: '2021-02-08',
  },
];
