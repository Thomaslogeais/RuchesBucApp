import type { SiteImageSlot, SiteImageSlotInfo } from '@/types/siteImages';

const PLACEHOLDER = '/images/hero/apiculteur-placeholder.svg';

/**
 * Emplacements d'image modifiables depuis l'administration, avec leur image par défaut.
 * Tant qu'aucune photo autorisée n'est fournie, l'illustration provisoire est affichée.
 */
export const SITE_IMAGE_SLOTS: readonly SiteImageSlotInfo[] = [
  {
    slot: 'home-hero',
    label: 'Grande image d’accueil',
    page: 'Accueil',
    defaultSrc: PLACEHOLDER,
    defaultAlt: "Apiculteur manipulant un cadre de ruche au rucher de l'association",
  },
  {
    slot: 'association-hero',
    label: 'Image d’en-tête',
    page: 'L’association',
    defaultSrc: PLACEHOLDER,
    defaultAlt: "Adhérents de l'association au travail sur un cadre de ruche (illustration provisoire)",
  },
  {
    slot: 'association-history',
    label: 'Image « Notre histoire »',
    page: 'L’association',
    defaultSrc: PLACEHOLDER,
    defaultAlt: "Illustration provisoire de l'histoire de l'association",
  },
  {
    slot: 'association-operating',
    label: 'Image « Fonctionnement »',
    page: 'L’association',
    defaultSrc: PLACEHOLDER,
    defaultAlt: 'Illustration provisoire du fonctionnement de l’association',
  },
  {
    slot: 'activities-hero',
    label: 'Image d’en-tête',
    page: 'Activités',
    defaultSrc: PLACEHOLDER,
    defaultAlt: 'Adhérents réunis lors d’une activité collective au rucher (illustration provisoire)',
  },
  {
    slot: 'join-hero',
    label: 'Image de présentation',
    page: 'Nous rejoindre',
    defaultSrc: PLACEHOLDER,
    defaultAlt: 'Illustration provisoire : une découverte de l’apiculture au rucher',
  },
  {
    slot: 'board-president',
    label: 'Portrait : Président',
    page: 'L’association (bureau)',
    defaultSrc: PLACEHOLDER,
    defaultAlt: '',
  },
  {
    slot: 'board-tresorier',
    label: 'Portrait : Trésorier',
    page: 'L’association (bureau)',
    defaultSrc: PLACEHOLDER,
    defaultAlt: '',
  },
  {
    slot: 'board-vice-president',
    label: 'Portrait : Vice-président',
    page: 'L’association (bureau)',
    defaultSrc: PLACEHOLDER,
    defaultAlt: '',
  },
  {
    slot: 'board-secretaire',
    label: 'Portrait : Secrétaire',
    page: 'L’association (bureau)',
    defaultSrc: PLACEHOLDER,
    defaultAlt: '',
  },
];

export function getSiteImageSlotInfo(slot: SiteImageSlot): SiteImageSlotInfo {
  const info = SITE_IMAGE_SLOTS.find((item) => item.slot === slot);
  if (!info) throw new Error(`Emplacement d'image inconnu : ${slot}`);
  return info;
}
