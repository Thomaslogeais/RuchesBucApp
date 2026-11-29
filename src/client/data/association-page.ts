import type { MissionItem, TimelineEntry, OperatingItem } from '@/types/association';

/**
 * Contenu éditorial de la page « L'association ».
 * Sources : https://ruchesdebuc.jimdofree.com/ (audit novembre 2026) — objectifs et historique.
 * ⚠️ Ne rien ajouter sans source vérifiée.
 */

export const MISSIONS: MissionItem[] = [
  {
    id: 'transmission',
    title: 'Transmission des connaissances',
    description: 'Partager l\u2019expérience des adhérents et transmettre les bases de l\u2019apiculture.',
    source: 'Objectif 1 du site : assurer la formation des néophytes.',
  },
  {
    id: 'apprentissage',
    title: 'Apprentissage de l\u2019apiculture',
    description: 'Des cours théoriques en salle et des séances pratiques au rucher, tout au long de la saison.',
    source: 'Page « Programme de la saison ».',
  },
  {
    id: 'entraide',
    title: 'Entraide entre adhérents',
    description: 'Favoriser le partage d\u2019expériences et l\u2019entraide entre apiculteurs.',
    source: 'Objectif 2 du site : entraide apicole.',
  },
  {
    id: 'mutualisation',
    title: 'Mutualisation du matériel',
    description: 'Prêt de matériel entre adhérents et achats groupés de ruches et d\u2019essaims.',
    source: 'Objectif 2 du site (prêt de matériel) et page « Programme de la saison ».',
  },
  {
    id: 'biodiversite',
    title: 'Sensibilisation à la biodiversité',
    description: 'Préserver le biotope (faune et flore) et communiquer par conférences et visites du rucher.',
    source: 'Objectifs 3 et 4 du site.',
  },
];

export const OPERATING_ITEMS: OperatingItem[] = [
  {
    id: 'organisation',
    title: 'Organisation',
    description:
      'L\u2019association est gérée par un bureau élu. Elle fonctionne selon ses statuts et son règlement intérieur, et fonctionne sur le principe de la gestion collective du rucher.',
    source: 'Pages « Règlement de l\u2019association » et « Programme de la saison ».',
  },
  {
    id: 'activites-collectives',
    title: 'Activités collectives',
    description:
      'Achats groupés, traitement contre le varroa réalisé simultanément, miellées en commun et extraction avec le matériel de l\u2019association.',
    source: 'Page « Programme de la saison ».',
  },
  {
    id: 'debutants',
    title: 'Accompagnement des débutants',
    description:
      'Les nouveaux adhérents suivent des cours théoriques d\u2019octobre à février et des cours pratiques au rucher de mars à juin.',
    source: 'Page « Programme de la saison ».',
  },
  {
    id: 'ruchers',
    title: 'Ruchers collectifs',
    description:
      'L\u2019association dispose de deux ruchers : le Rucher du Pré Clos, sur un terrain mis à disposition par la commune de Buc, et le Rucher du Golf, ouvert en 2021 avec le Golf de Buc.',
    source: 'Page d\u2019accueil et données de ruchers.',
  },
];

/**
 * Dates vérifiées de l'historique.
 * Uniquement des faits sourcés. Les chiffres contradictoires (saison 4) sont exclus.
 */
export const TIMELINE: TimelineEntry[] = [
  {
    id: 'fondation-2019',
    date: '2019-04',
    label: 'Fondation de l\u2019association',
    description: 'Création de l\u2019association Les Ruches de Buc, avec le premier rucher au Pré Clos.',
    source: 'Page d\u2019accueil du site (« Fondation : Avril 2019 »).',
  },
  {
    id: 'miellee-2019',
    date: '2019-07-21',
    label: 'Première récolte collective',
    description: 'Première miellée de l\u2019association.',
    source: 'Journal de bord et page « Apprendre avec les ruches collectives ».',
  },
  {
    id: 'master-classe-2020',
    date: '2020-03-07',
    label: 'Master Classe « Élevage de Reine »',
    description: 'Organisée avec Les Ruchers de Jouy, chez un apiculteur de Gometz-La-Ville.',
    source: 'Journal de bord de la saison 2.',
  },
  {
    id: 'rucher-golf-2021',
    date: '2021',
    label: 'Ouverture du Rucher du Golf',
    description: 'Partenariat avec le Golf de Buc et ouverture du second rucher.',
    source: 'Page d\u2019accueil (saison 4) et données de ruchers.',
  },
  {
    id: 'cheminee-2021',
    date: '2021-03',
    label: 'Ruche pédagogique « Cheminée »',
    description: 'Fabrication d\u2019une ruche à parois transparentes pour les formations.',
    source: 'Page d\u2019accueil (saison 3).',
  },
];
