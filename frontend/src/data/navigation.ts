import type { NavLink } from '@/types';
import type { AdminNavItem } from '@/types/admin';

/**
 * Navigation principale du header (desktop et mobile).
 * N'inclut pas "Nous rejoindre" (mis en avant via un bouton CTA dédié)
 * ni "Espace adhérents" (affiché séparément avec une icône de cadenas).
 */
export const PUBLIC_NAV_LINKS: NavLink[] = [
  { label: 'Accueil', path: '/' },
  { label: 'L\'association', path: '/association' },
  { label: 'Activités', path: '/activites' },
  { label: 'Ressources', path: '/ressources' },
  { label: 'Galerie', path: '/galerie' },
];

/**
 * Lien vers l'espace réservé aux adhérents — affiché avec une icône de cadenas
 * pour bien signaler qu'il s'agit d'un accès restreint.
 */
export const ADHERENTS_LINK: NavLink = { label: 'Espace adhérents', path: '/adherents' };

/**
 * Lien mis en avant dans le header sous forme de bouton doré.
 */
export const JOIN_LINK: NavLink = { label: 'Nous rejoindre', path: '/nous-rejoindre' };

/**
 * Navigation secondaire du footer : reprend l'essentiel du site, y compris
 * les pages qui ne figurent pas dans le header principal (Contact, Nous rejoindre).
 */
export const FOOTER_NAV_LINKS: NavLink[] = [
  { label: 'Accueil', path: '/' },
  { label: 'L\'association', path: '/association' },
  { label: 'Activités', path: '/activites' },
  { label: 'Ressources', path: '/ressources' },
  { label: 'Galerie', path: '/galerie' },
  { label: 'Nous rejoindre', path: '/nous-rejoindre' },
  { label: 'Contact', path: '/contact' },
  { label: 'Espace adhérents', path: '/adherents' },
];

/**
 * Liens de pied de page (légaux).
 */
export const FOOTER_LEGAL_LINKS: NavLink[] = [
  { label: 'Mentions légales', path: '/mentions-legales', footerOnly: true },
  { label: 'Politique de confidentialité', path: '/politique-de-confidentialite', footerOnly: true },
];

/**
 * Navigation de l'interface d'administration.
 */
export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { section: 'dashboard', label: 'Tableau de bord', path: '/admin/dashboard', icon: 'LayoutDashboard' },
  { section: 'actualites', label: 'Actualités', path: '/admin/actualites', icon: 'Newspaper' },
  { section: 'evenements', label: 'Événements', path: '/admin/evenements', icon: 'Calendar' },
  { section: 'galerie', label: 'Galerie', path: '/admin/galerie', icon: 'Images' },
  { section: 'documents', label: 'Documents', path: '/admin/documents', icon: 'FileText' },
  { section: 'bureau', label: 'Membres du bureau', path: '/admin/bureau', icon: 'Users' },
];

