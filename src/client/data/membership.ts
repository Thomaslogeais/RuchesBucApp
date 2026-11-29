/**
 * Contenu de la page « Nous rejoindre ».
 * Sources : https://ruchesdebuc.jimdofree.com/accueil/nous-rejoindre/ (procédure) et page
 * « Programme de la saison » (rythme des formations) — audit novembre 2026.
 *
 * ⚠️ NON PUBLIÉS, donc absents volontairement : tarif de cotisation, période d'inscription,
 * nombre de places, prérequis. À ajouter uniquement après confirmation par l'association.
 */

export interface MembershipStep {
  id: string;
  title: string;
  description: string;
}

export interface MembershipFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const MEMBERSHIP_STEPS: MembershipStep[] = [
  {
    id: 'contact',
    title: 'Envoyer votre demande',
    description:
      'Transmettez vos coordonnées (nom, prénom, adresse, téléphone) et un message, par le formulaire ou par e-mail.',
  },
  {
    id: 'etude',
    title: 'Étude par le bureau',
    description:
      'Le bureau examine la demande. L\u2019association ne garantit pas l\u2019acceptation automatique de chaque demande.',
  },
  {
    id: 'reponse',
    title: 'Réponse de l\u2019association',
    description: 'Le bureau vous recontacte pour la suite de la démarche.',
  },
  {
    id: 'premiers-pas',
    title: 'Premiers pas au rucher',
    description:
      'Une fois adhérent, vous suivez les cours théoriques et les séances pratiques de la saison.',
  },
];

export const MEMBERSHIP_FAQ: MembershipFaqItem[] = [
  {
    id: 'experience',
    question: 'Faut-il déjà connaître l\u2019apiculture ?',
    answer:
      'Non. L\u2019association accueille les néophytes : sa mission première est la formation des débutants.',
  },
  {
    id: 'materiel',
    question: 'Faut-il acheter son matériel dès l\u2019adhésion ?',
    answer:
      'Les adhérents peuvent emprunter du matériel et bénéficient d\u2019achats groupés. Les modalités exactes sont à préciser auprès du bureau.',
  },
  {
    id: 'tarif',
    question: 'Quel est le montant de la cotisation ?',
    answer:
      'Le montant de la cotisation n\u2019est pas publié sur le site officiel. Contactez le bureau pour le connaître.',
  },
  {
    id: 'inscription',
    question: 'Quand puis-je m\u2019inscrire ?',
    answer:
      'La période d\u2019inscription n\u2019est pas précisée publiquement. Écrivez-nous pour connaître les prochaines dates.',
  },
];
