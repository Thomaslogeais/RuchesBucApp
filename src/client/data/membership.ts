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
