import type { Recipe } from '@/types/content';

/**
 * Recettes au miel de l'association Les Ruches de Buc.
 * Source : https://ruchesdebuc.jimdofree.com/ressources-documentaires/recettes/
 * Audit novembre 2026.
 *
 * L'association invite ses membres à envoyer leurs recettes à ruchesdebuc@gmail.com
 * pour enrichir cette rubrique.
 */
export const RECIPES: Recipe[] = [
  {
    id: 'pain-epices-classique',
    title: 'Pain d\'Épices',
    ingredients: [
      '250 g de miel',
      '250 g de farine',
      '1 sachet de levure chimique',
      '100 g de sucre en poudre',
      '1 cuillère à café d\'anis',
      '1 cuillère à café de gingembre',
      '1 cuillère à café de cannelle',
      '1 cuillère à café de muscade',
      '2 clous de girofle',
      '2 œufs',
      '100 ml de lait',
    ],
    steps: [
      'Préchauffez le four à 160°C (thermostat 5-6).',
      'Faites chauffer 250 g de miel à la casserole ou au micro-ondes.',
      'Mélangez la farine avec la levure chimique, le sucre et les épices.',
      'Ajoutez le miel chaud en remuant idéalement avec une cuillère en bois.',
      'Incorporez petit à petit les 2 œufs, puis un peu de lait juste tiède pour amalgamer le tout.',
      'Versez la préparation dans un moule à cake bien beurré et fariné.',
      'Enfournez et laissez cuire pendant 1h à 1h15.',
      'Démoulez le pain d\'épices lorsqu\'il a totalement refroidi.',
      'Attendez 24 heures au minimum avant de le déguster.',
    ],
    temperature: 160,
    cookingTimeMin: 60,
    cookingTimeMax: 75,
    notes: 'Se garde une semaine enveloppé dans du papier d\'aluminium.',
  },
  {
    id: 'pain-epices-nadine',
    title: 'Pain d\'Épices de Nadine',
    author: 'Nadine',
    ingredients: [
      '250 g de farine',
      'Épices : girofle, cannelle, anis, gingembre',
      'Zeste de citron ou d\'orange',
      '1 cuillère à café de bicarbonate',
      '125 g de sucre',
      '125 g de miel',
      '200 ml de lait',
    ],
    steps: [
      'Mélangez la farine, le sucre et les épices.',
      'Faire fondre le miel et le lait.',
      'Mélanger les 2 pâtes pendant 10 minutes jusqu\'à l\'obtention d\'une "pâte en ruban".',
      'Ajouter 1 cuillère à café de bicarbonate et le zeste de citron ou d\'orange.',
      'Mélanger encore 5 minutes.',
      'Cuire à 2/3 du four thermostat 6 (180°C), pendant 30 à 40 minutes.',
    ],
    temperature: 180,
    cookingTimeMin: 30,
    cookingTimeMax: 40,
  },
];
