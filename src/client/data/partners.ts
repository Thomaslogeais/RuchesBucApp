import type { Partner } from '@/types/content';

/**
 * Partenaires et affiliations de l'association Les Ruches de Buc.
 * Sources : https://ruchesdebuc.jimdofree.com/ — Audit novembre 2026.
 *
 * ⚠️ Les fournisseurs (Beopic, Lionel Fournier) ne sont cités que dans le journal
 *    de bord interne. Confirmer avec l'association si citation souhaitée sur le site public.
 * ⚠️ Les partenaires de formation (Apihappy, Les Ruchers de Jouy) sont cités pour
 *    des événements de 2020. Confirmer si le partenariat est toujours actif.
 */
export const PARTNERS: Partner[] = [
  {
    id: 'siarp',
    name: 'SIARP',
    type: 'affiliation',
    role: 'Syndicat des apiculteurs des Yvelines et régions proches',
    url: 'https://www.siarp.eu/',
    isActive: true,
    publicMention: true,
  },
  {
    id: 'gdsaif',
    name: 'GDSAIF',
    type: 'affiliation',
    role: 'Groupement de Défense Sanitaire Apicole d\'Île-de-France',
    url: 'https://gdsaif.fr/',
    isActive: true,
    publicMention: true,
  },
  {
    id: 'commune-buc',
    name: 'Commune de Buc',
    type: 'territorial',
    role: 'Mise à disposition du terrain du Pré Clos (3 000 m²)',
    since: 2019,
    url: 'https://www.villedebuc.fr',
    isActive: true,
    publicMention: true,
  },
  {
    id: 'golf-buc',
    name: 'Golf de Buc',
    type: 'territorial',
    role: 'Accueil du Rucher du Golf sur son domaine',
    since: 2021,
    url: 'https://jouer.golf/golf/ugolf-buc-toussus',
    isActive: null,
    publicMention: true,
  },
  {
    id: 'apihappy',
    name: 'Apihappy (Julien)',
    type: 'formation',
    role: 'Hôte de la Master Classe "Élevage de Reine" (mars 2020)',
    since: 2020,
    isActive: null,
    publicMention: false,
  },
  {
    id: 'ruchers-jouy',
    name: 'Les Ruchers de Jouy',
    type: 'formation',
    role: 'Co-organisateur de la Master Classe "Élevage de Reine" (mars 2020)',
    since: 2020,
    isActive: null,
    publicMention: false,
  },
  {
    id: 'cetam',
    name: 'CETAM',
    type: 'laboratoire',
    role: 'Centre d\'Études Techniques Apicoles de Moselle — Analyse de miel (décembre 2022)',
    since: 2022,
    url: 'http://cetam.fr',
    isActive: null,
    publicMention: true,
  },
  {
    id: 'beopic',
    name: 'Beopic',
    type: 'fournisseur',
    role: 'Fournisseur de ruches (497 Rue Hélène Boucher, 78530 Buc)',
    since: 2020,
    isActive: null,
    publicMention: false,
  },
  {
    id: 'lionel-fournier',
    name: 'Lionel Fournier',
    type: 'fournisseur',
    role: 'Fournisseur d\'essaims (livraison avril 2020)',
    since: 2020,
    isActive: null,
    publicMention: false,
  },
];

/** Partenaires validés pour affichage public */
export const PUBLIC_PARTNERS = PARTNERS.filter((p) => p.publicMention);

/** Affiliations officielles */
export const AFFILIATIONS = PARTNERS.filter((p) => p.type === 'affiliation');
