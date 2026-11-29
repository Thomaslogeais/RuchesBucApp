import type { Season } from '@/types/content';

/**
 * Historique des saisons de l'association Les Ruches de Buc.
 * Source : https://ruchesdebuc.jimdofree.com/ — Audit novembre 2026
 * ⚠️ Ne pas modifier sans source officielle.
 * ⚠️ Les chiffres de la saison 4 sont incohérents dans la source originale (voir dataNote).
 */
export const SEASONS: Season[] = [
  {
    number: 1,
    startYear: 2019,
    endYear: 2019,
    label: 'Saison 1 — Avril 2019',
    stats: {
      members: 25,
      associativeHives: 3,
      memberHives: 19,
      associationHoneyKg: 50,
      memberHoneyKg: 140,
    },
    highlights: [
      'Fondation de l\'association par une douzaine de Bucois',
      'Terrain du Pré Clos (3 000 m²) mis à disposition par la commune de Buc',
      '2 premiers essaims reçus (reines nées en 2018), en mai 2019',
      '3 ruches écoles inaugurées',
      'Master Classe « Élevage de Reine »',
      'Première miellée : 21 juillet 2019 (38 kg au total, 10 kg sur les ruches collectives)',
    ],
    dataReliability: 'confirmed',
    dataNote: 'Deux jeux de chiffres disponibles : début de saison (14 adhérents, 5 ruches adhérents) et fin de saison (25 adhérents, 19 ruches adhérents).',
  },
  {
    number: 2,
    startYear: 2019,
    endYear: 2020,
    label: 'Saison 2 — Septembre 2019 – Été 2020',
    stats: {
      members: 25,
    },
    highlights: [
      'Arrivée de 13 nouveaux essaims au Pré Clos (avril 2020)',
      'Vingtaine de ruches au Pré Clos (été 2020)',
      'Assemblée Générale en vidéoconférence (4 juillet 2020)',
      'Master Classe "Élevage de Reine" en partenariat avec Les Ruchers de Jouy, chez Apihappy à Gometz-La-Ville (7 mars 2020)',
      'Première récolte collective à la Maison des Associations de Buc (21 juillet 2020)',
    ],
    dataReliability: 'approximate',
    dataNote: 'Chiffres de fin de saison uniquement (25 adhérents). Les chiffres de ruches ne sont pas détaillés pour cette saison.',
  },
  {
    number: 3,
    startYear: 2020,
    endYear: 2021,
    label: 'Saison 3 — Septembre 2020 – Été 2021',
    stats: {
      members: 37,
      associativeHives: 5,
      memberHives: 26,
      teachingHives: 1,
      apiaryCount: 2,
      associationHoneyKg: 22,
      memberHoneyKg: 170,
    },
    highlights: [
      'Acquisition d\'un extracteur électrique 9 cadres',
      'Fabrication de la ruche pédagogique "Cheminée" (type Dadant, parois transparentes, mars 2021)',
      'Fabrication d\'un hôtel à insectes',
      'Fabrication d\'une maison du hérisson',
      'Première division au rucher du Pré Clos (7 mai 2021)',
      'Récoltes de printemps et d\'été (juin + fin juillet–début août 2021)',
    ],
    dataReliability: 'confirmed',
  },
  {
    number: 4,
    startYear: 2021,
    endYear: 2022,
    label: 'Saison 4 — Septembre 2021 – Été 2022',
    stats: {
      members: 43,
      associativeHives: 7,
      memberHives: 33,
      teachingHives: 1,
      apiaryCount: 2,
      associationHoneyKg: 74,
      memberHoneyKg: 249,
    },
    highlights: [
      'Partenariat avec le Golf de Buc → ouverture du Rucher du Golf (2021)',
      'Finalisation de l\'aménagement de la cabane au Pré Clos',
      'Apprentissage de la division pour plusieurs adhérents',
    ],
    dataReliability: 'conflicting',
    dataNote: 'La page d\'accueil Jimdo présente deux jeux de chiffres contradictoires pour cette saison : (A) 43 adhérents, 7 ruches associatives, 33 ruches adhérents — (B) 42 adhérents, 41 ruches au total. Les chiffres de la version A sont retenus mais à confirmer avec l\'association.',
  },
  {
    number: 5,
    startYear: 2022,
    endYear: 2023,
    label: 'Saison 5 — Septembre 2022 – Été 2023',
    highlights: [
      'Augmentation du nombre de ruches',
      'Les adhérents maîtrisent mieux la gestion de leurs ruches',
      'Premières tentatives de division réussies',
    ],
    dataReliability: 'unknown',
    dataNote: 'Aucun chiffre détaillé n\'est publié pour cette saison sur la page d\'accueil Jimdo.',
  },
  {
    number: 6,
    startYear: 2023,
    endYear: 2024,
    label: 'Saison 6 — Septembre 2023 – Été 2024',
    highlights: [
      'Stabilisation du nombre d\'adhérents',
      'L\'association produit ses premiers Nuclei',
    ],
    dataReliability: 'unknown',
    dataNote: 'Aucun chiffre détaillé n\'est publié pour cette saison sur la page d\'accueil Jimdo.',
  },
  {
    number: 7,
    startYear: 2024,
    endYear: 2025,
    label: 'Saison 7 — Septembre 2024 – Été 2025',
    stats: {
      members: 40,
      apiaryCount: 2,
    },
    highlights: [
      'Nouvel emplacement pour les ruches de l\'association (nom à confirmer)',
      'Accueil de nouveaux adhérents prévus',
      'Nettoyage des ruchers + repas de l\'association (19 octobre 2024)',
    ],
    dataReliability: 'approximate',
    dataNote: 'Le "nouvel emplacement" mentionné sur le site Jimdo n\'est pas nommé. À clarifier avec l\'association.',
  },
];

/**
 * Retourne la saison la plus récente.
 * Utile pour afficher les informations actuelles sur la page d'accueil.
 */
export function getLatestSeason(): Season {
  const sorted = [...SEASONS].sort((a, b) => b.number - a.number);
  const latest = sorted[0];
  if (!latest) {
    throw new Error('[seasons.ts] Aucune saison définie dans SEASONS.');
  }
  return latest;
}
