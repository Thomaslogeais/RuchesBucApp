import type { ApiarySeasonInfo } from '@/types/events';

/**
 * Calendrier pédagogique apicole GÉNÉRAL (travaux typiques par saison).
 *
 * ⚠️ Ce contenu est indicatif et générique. Il ne constitue PAS le programme
 * officiel de l'association (voir ASSOCIATION_ACTIVITIES et les événements publics).
 * Les mois sont donnés à titre indicatif et varient selon la météo et la région.
 */
export const APIARY_CALENDAR: ApiarySeasonInfo[] = [
  {
    season: 'printemps',
    label: 'Printemps',
    months: 'Mars – Mai',
    works: [
      { id: 'reprise-colonies', label: 'Reprise de la colonie', description: 'Contrôle de la reprise après l\u2019hiver et vérification des réserves.' },
      { id: 'essaimage', label: 'Surveillance de l\u2019essaimage', description: 'Repérage des cellules royales et prévention de l\u2019essaimage par la division.' },
      { id: 'agrandissement', label: 'Agrandissement du nid à couvain', description: 'Ajout de hausses et de cadres pour accompagner le développement.' },
    ],
  },
  {
    season: 'ete',
    label: 'Été',
    months: 'Juin – Août',
    works: [
      { id: 'miellee', label: 'Récolte de la miellée', description: 'Pose et retrait des hausses, extraction du miel.' },
      { id: 'controle-varroa', label: 'Contrôle du varroa', description: 'Comptage des acariens et traitement adapté si nécessaire.' },
      { id: 'eau-ombre', label: 'Ventilation et eau', description: 'Veiller à la ventilation et à un point d\u2019eau à proximité du rucher.' },
    ],
  },
  {
    season: 'automne',
    label: 'Automne',
    months: 'Septembre – Novembre',
    works: [
      { id: 'traitement', label: 'Traitement contre le varroa', description: 'Traitement de fin de saison, réalisé en période sans miellée.' },
      { id: 'nourrissage', label: 'Nourrissage de préparation à l\u2019hiver', description: 'Apport de sirop ou de candi pour constituer les réserves.' },
      { id: 'reduction', label: 'Réduction du nid à couvain', description: 'Adapter le volume de la ruche à la taille de la colonie.' },
    ],
  },
  {
    season: 'hiver',
    label: 'Hiver',
    months: 'Décembre – Février',
    works: [
      { id: 'hivernage', label: 'Hivernage', description: 'Protection contre le froid et l\u2019humidité, sans ouvrir la ruche inutilement.' },
      { id: 'poids-ruche', label: 'Suivi du poids de la ruche', description: 'Pesée pour estimer les réserves restantes.' },
      { id: 'formation-theorique', label: 'Formation théorique', description: 'Période habituelle des cours théoriques en salle pour l\u2019association.' },
    ],
  },
];
