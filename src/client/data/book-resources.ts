import type { Resource } from '@/types/resources';

/**
 * Bibliothèque recommandée par l'association.
 * Source : https://ruchesdebuc.jimdofree.com/ressources-documentaires/un-peu-de-lecture/ — audit novembre 2026.
 * Les livres sont des références : aucun fichier n'est téléchargeable.
 */
export const BOOK_RESOURCES: Resource[] = [
  {
    id: 'traite-rustica',
    title: 'Le Traité Rustica de l\u2019apiculture',
    description:
      'L\u2019abeille et la colonie, l\u2019apiculture aujourd\u2019hui, les produits et leur exploitation, le rucher au fil des saisons.',
    category: 'livres',
    type: 'book',
    creator: '(collectif), Rustica',
    availability: 'available',
    source: 'Page « Un peu de lecture ».',
  },
  {
    id: 'au-trou-de-vol',
    title: 'Au trou de vol',
    description: 'Observations au trou de vol au fil des saisons. Exemplaire disponible chez un membre de l\u2019association.',
    category: 'livres',
    type: 'book',
    creator: 'Storch',
    availability: 'available',
    source: 'Page « Un peu de lecture ».',
  },
  {
    id: 'apiculture-mois-par-mois',
    title: 'L\u2019apiculture mois par mois',
    description: 'Un pense-bête mois par mois pour l\u2019apiculteur.',
    category: 'livres',
    type: 'book',
    date: '2018-07-01',
    creator: 'Jean Riondet',
    availability: 'available',
    source: 'Page « Un peu de lecture ».',
  },
  {
    id: 'abeilles-etat-sauvage',
    title: 'Abeilles mellifères à l\u2019état sauvage',
    description: 'Un ouvrage pour comprendre les abeilles souvent qualifiées à tort de « domestiques ».',
    category: 'livres',
    type: 'book',
    date: '2019-01-01',
    creator: 'Albouy Vincent (Éditions de Terran)',
    availability: 'available',
    source: 'Page « Un peu de lecture ».',
  },
  {
    id: 'planter-arbres-abeilles',
    title: 'Planter des arbres pour les abeilles',
    category: 'livres',
    type: 'book',
    date: '2018-01-01',
    creator: 'Yves Darricau (Terran)',
    availability: 'available',
    source: 'Page « Un peu de lecture ».',
  },
  {
    id: 'guide-plantes-melliferes',
    title: 'Guide des plantes mellifères',
    category: 'livres',
    type: 'book',
    date: '2016-03-01',
    creator: 'Catherine Reeb & Thomas Silberfeld (Delachaux et Niestlé)',
    availability: 'available',
    source: 'Page « Un peu de lecture ».',
  },
];
