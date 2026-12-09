import type { AssociationInfo, Apiarysite } from '@/types';

/**
 * Informations officielles de l'association Les Ruches de Buc.
 * Sources : site actuel https://ruchesdebuc.jimdofree.com/
 * ⚠️ Ne jamais inventer ou modifier ces données sans source officielle.
 */
export const ASSOCIATION_INFO: AssociationInfo = {
  name: 'Les Ruches de Buc',
  shortName: 'Ruches de Buc',
  legalForm: 'Association Loi 1901',
  napiNumber: 'A5068320',
  affiliations: ['SIARP', 'GDSAIF'],
  address: {
    street: '6 place de la République', // donnée par l'association (décembre 2026)
    city: 'Buc',
    postalCode: '78530',
    department: 'Yvelines',
    country: 'France',
  },
  email: 'ruchesdebuc@gmail.com',
  foundedYear: 2019,
};

/** Adresse de l'association sur Google Maps (pied de page et page Contact). */
export const ASSOCIATION_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${ASSOCIATION_INFO.address.street}, ${ASSOCIATION_INFO.address.postalCode} ${ASSOCIATION_INFO.address.city}, ${ASSOCIATION_INFO.address.country}`,
)}`;

/**
 * Ruchers de l'association.
 * Sources : site actuel https://ruchesdebuc.jimdofree.com/
 */
export const APIARY_SITES: Apiarysite[] = [
  {
    name: 'Rucher du Pré Clos',
    description: 'Premier rucher de l\'association, terrain de 3000 m² mis à disposition par la commune.',
  },
  {
    name: 'Rucher du Golf',
    description: 'Second rucher installé en 2021 dans le cadre d\'un partenariat avec le Golf de Buc.',
  },
];

/**
 * Objectifs de l'association (source : site actuel).
 */
export const ASSOCIATION_GOALS: string[] = [
  'Assurer la formation des néophytes',
  'Permettre une entraide apicole : favoriser le partage d\'expériences et le prêt de matériel',
  'Sensibiliser nos adhérents à la préservation du biotope : faune, flore',
  'Communiquer : organisation de conférences, expositions, visites du Rucher',
  'Développer des partenariats locaux',
  'Participer à la vie communale',
];
