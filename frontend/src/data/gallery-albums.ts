import type { GalleryAlbum, GalleryPhoto } from '@/types/gallery';

/**
 * Albums de la galerie, construits à partir des légendes vérifiées du site officiel
 * (https://ruchesdebuc.jimdofree.com/retour-en-image/ — audit novembre 2026).
 *
 * ⚠️ DROITS À L'IMAGE :
 * - Les photos du site ancien ne sont PAS copiées ni référencées ici.
 * - Toutes les photos sont 'pending' tant que l'association n'a pas fourni
 *   une photo et donné son autorisation écrite de publication.
 * - Les placeholders ci-dessous ne représentent AUCUNE photo réelle.
 */

const PLACEHOLDER = '/images/gallery/placeholder-photo.svg';

/** Construit une photo "en attente" : aucune image réelle, légende vérifiée uniquement */
function pendingPhoto(id: string, caption: string): GalleryPhoto {
  return {
    id,
    thumbnail: PLACEHOLDER,
    alt: `Photo en attente : ${caption}`,
    caption,
    width: 4,
    height: 3,
    status: 'pending',
  };
}

export const GALLERY_ALBUMS: GalleryAlbum[] = [
  {
    id: 'rentree-2024',
    title: 'Repas de rentrée 2024',
    description: 'Accueil des nouveaux adhérents et repas de rentrée de l\u2019association.',
    date: '2024-09',
    season: '2024-2025',
    category: 'evenement',
    coverImage: pendingPhoto('rentree-2024-cover', 'Repas de rentrée et accueil des nouveaux adhérents'),
    images: [pendingPhoto('rentree-2024-1', 'Repas de rentrée et accueil des nouveaux adhérents')],
    source: 'Légende « Retour en image » (septembre 2024).',
  },
  {
    id: 'rentree-2022',
    title: 'Repas de rentrée 2022',
    description: 'Accueil des nouveaux adhérents lors du repas de rentrée.',
    date: '2022-10-01',
    season: '2022-2023',
    category: 'evenement',
    coverImage: pendingPhoto('rentree-2022-cover', 'Repas de rentrée et accueil des nouveaux adhérents (1er octobre 2022)'),
    images: [],
    source: 'Légende « Retour en image » (1er octobre 2022).',
  },
  {
    id: 'cires-miels-2022',
    title: 'Montage des cires et dégustation de miels',
    description: 'Apprentissage collectif du montage des cires sur cadres filés, suivi d\u2019une dégustation de miels rapportés par les adhérents.',
    date: '2022-03-29',
    season: '2021-2022',
    category: 'formation',
    coverImage: pendingPhoto('cires-cover', 'Montage des cires sur cadres filés et dégustation de miels du monde'),
    images: [],
    source: 'Légende « Retour en image » (29 mars 2022).',
  },
  {
    id: 'cabane-pre-clos-2021',
    title: 'Construction de la cabane du Pré Clos',
    description: 'Un chantier collectif, de l\u2019assemblage à la mise en peinture.',
    date: '2021-09',
    season: '2021-2022',
    category: 'chantier',
    coverImage: pendingPhoto('cabane-cover', 'Construction de la cabane au rucher du Pré Clos'),
    images: [],
    source: 'Légende « Retour en image » (septembre 2021).',
  },
  {
    id: 'potager-permaculture-2021',
    title: 'Potager en permaculture',
    description: 'Aménagement d\u2019un potager en permaculture au rucher, et création d\u2019une spirale aromatique.',
    date: '2021-03-07',
    season: '2020-2021',
    category: 'rucher',
    coverImage: pendingPhoto('potager-cover', 'Aménagement du potager en permaculture au rucher'),
    images: [pendingPhoto('spirale-1', 'Création de la spirale aromatique')],
    source: 'Légende « Retour en image » (7 mars 2021).',
  },
  {
    id: 'essaims-2021',
    title: 'Arrivée des essaims',
    description: 'Installation des nouveaux essaims dans des ruchettes, puis transfert d\u2019une colonie vers une ruche de l\u2019association.',
    date: '2021-04-04',
    season: '2020-2021',
    category: 'rucher',
    coverImage: pendingPhoto('essaims-cover', 'Arrivée des essaims livrés dans des ruchettes'),
    images: [pendingPhoto('transfert-1', 'Colonie transférée de la ruchette vers une ruche de l\u2019association')],
    source: 'Légende « Retour en image » (4 avril 2021).',
  },
  {
    id: 'masterclasse-2020',
    title: 'Master Classe « Élevage de Reine »',
    description: 'Formation organisée chez un apiculteur de Gometz-La-Ville, avec Les Ruchers de Jouy.',
    date: '2020-03-07',
    season: '2019-2020',
    category: 'formation',
    coverImage: pendingPhoto('masterclasse-cover', 'Master Classe Élevage de Reines'),
    images: [],
    source: 'Légende « Retour en image » (7 mars 2020).',
  },
  {
    id: 'premiere-recolte-2020',
    title: 'Première récolte collective',
    description: 'Première récolte à la Maison des Associations de Buc, suivie de l\u2019extraction du miel.',
    date: '2020-07-21',
    season: '2019-2020',
    category: 'recolte',
    coverImage: pendingPhoto('recolte-cover', 'Première récolte collective à la Maison des Associations de Buc'),
    images: [pendingPhoto('extraction-1', 'Après l\u2019extraction, les cadres sont donnés à lécher aux ouvrières')],
    source: 'Légende « Retour en image » (21 juillet 2020).',
  },
];
