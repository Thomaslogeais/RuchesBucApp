import type { GalleryMoment } from '@/types/content';

/**
 * Moments de la galerie photographique des Ruches de Buc.
 * Source : https://ruchesdebuc.jimdofree.com/retour-en-image/ — Audit novembre 2026.
 *
 * ⚠️ IMPORTANT — Droits d'auteur :
 * Les URLs d'images (imageUrl) sont intentionnellement absentes.
 * Chaque photo doit être fournie par l'association avec autorisation explicite
 * de publication avant d'être intégrée dans public/images/galerie/.
 * Voir references/missing-content.md §3 pour la liste des photos à demander.
 */
export const GALLERY_MOMENTS: GalleryMoment[] = [
  {
    id: 'repas-rentree-2024',
    caption: 'Repas de rentrée et accueil des nouveaux adhérents',
    date: '2024-09-01',
    season: '2024-2025',
    tags: ['repas', 'rentrée', 'adhérents'],
  },
  {
    id: 'repas-rentree-2022',
    caption: 'Repas de rentrée et accueil des nouveaux adhérents',
    date: '2022-10-01',
    season: '2022-2023',
    tags: ['repas', 'rentrée', 'adhérents'],
  },
  {
    id: 'montage-cires-2022',
    caption: 'Apprentissage collectif pour le montage des cires sur les cadres filés et dégustation du miel rapporté par les adhérents des différents coins du monde',
    date: '2022-03-29',
    season: '2021-2022',
    tags: ['formation', 'cires', 'cadres', 'dégustation'],
  },
  {
    id: 'cabane-pre-clos-2021',
    caption: 'Construction de la cabane au rucher du Pré Clos : un beau travail collectif de l\'assemblage à la mise en peinture',
    date: '2021-09-01',
    season: '2021-2022',
    tags: ['cabane', 'construction', 'pré clos', 'collectif'],
  },
  {
    id: 'barbecue-rentree-2021',
    caption: 'Barbecue de rentrée',
    date: '2021-09-01',
    season: '2021-2022',
    tags: ['repas', 'rentrée', 'barbecue'],
  },
  {
    id: 'potager-permaculture-2021',
    caption: 'Aménagement du potager en permaculture au rucher',
    date: '2021-03-07',
    season: '2020-2021',
    tags: ['potager', 'permaculture', 'aménagement'],
  },
  {
    id: 'nourrissage-hiver',
    caption: 'Nourrissage pour préparer l\'hiver',
    season: '2020-2021',
    tags: ['nourrissage', 'hivernage'],
  },
  {
    id: 'premiere-division',
    caption: 'Première division pratiquée au rucher',
    season: '2020-2021',
    tags: ['division', 'formation', 'pratique'],
  },
  {
    id: 'enfumoir',
    caption: 'Enfumoir',
    tags: ['matériel', 'enfumoir'],
  },
  {
    id: 'arrivee-essaims-2021',
    caption: 'Arrivée des nouveaux essaims livrés dans une ruchette',
    date: '2021-04-04',
    season: '2020-2021',
    tags: ['essaims', 'ruchette', 'installation'],
  },
  {
    id: 'transfert-colonie-franck',
    caption: 'Colonie transférée de la ruchette-attrape-essaim vers sa nouvelle maison (une ruche de l\'association)',
    season: '2020-2021',
    tags: ['transfert', 'colonie', 'essaim'],
  },
  {
    id: 'ruches-decorees',
    caption: 'Chacun a bien décoré sa ruche ! Nos abeilles n\'ont pas de mal à repérer dans laquelle aller.',
    tags: ['ruches', 'décoration', 'adhérents'],
  },
  {
    id: 'masterclasse-reines-2020',
    caption: 'Master Classe "Élevage de Reines" chez Happyapi',
    date: '2020-03-07',
    season: '2019-2020',
    tags: ['formation', 'masterclasse', 'élevage de reines'],
  },
  {
    id: 'spirale-aromatique',
    caption: 'Création de la spirale aromatique',
    season: '2020-2021',
    tags: ['aménagement', 'spirale', 'aromatique', 'permaculture'],
  },
  {
    id: 'premiere-recolte-2020',
    caption: 'Première récolte collective à la Maison des Associations de Buc',
    date: '2020-07-21',
    season: '2019-2020',
    tags: ['récolte', 'miel', 'extraction'],
  },
  {
    id: 'cadres-lecheage',
    caption: 'Après l\'extraction : donnons les cadres à lécher à nos braves ouvrières !',
    tags: ['extraction', 'cadres', 'abeilles'],
  },
];

/** Retourne les moments d'une saison donnée */
export function getMomentsBySeason(season: string): GalleryMoment[] {
  return GALLERY_MOMENTS.filter((m) => m.season === season);
}

/** Saisons représentées dans la galerie */
export const GALLERY_SEASONS = [
  ...new Set(
    GALLERY_MOMENTS
      .map((m) => m.season)
      .filter((s): s is string => s !== undefined),
  ),
].sort((a, b) => b.localeCompare(a));
