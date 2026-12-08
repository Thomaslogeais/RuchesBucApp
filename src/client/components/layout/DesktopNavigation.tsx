import { NavLink as RouterNavLink } from 'react-router-dom';
import { Lock, Search } from 'lucide-react';
import { PUBLIC_NAV_LINKS, ADHERENTS_LINK } from '@/data/navigation';

/**
 * Navigation horizontale desktop du header.
 * Affiche un indicateur discret (fond doré clair) pour la page active.
 * L'accès "Espace adhérents" est identifié par une icône de cadenas.
 */
export function DesktopNavigation() {
  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    `relative rounded-pill px-4 py-2 text-sm font-medium transition-colors duration-250 ${
      isActive ? 'bg-honey-50 text-honey-600' : 'text-ink-muted hover:bg-cream-200 hover:text-ink'
    }`;

  return (
    <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
      {PUBLIC_NAV_LINKS.map((link) => (
        <RouterNavLink key={link.path} to={link.path} end={link.path === '/'} className={linkClasses}>
          {link.label}
        </RouterNavLink>
      ))}

      <RouterNavLink
        to={ADHERENTS_LINK.path}
        className={({ isActive }) =>
          `flex items-center gap-1.5 rounded-pill px-4 py-2 text-sm font-medium transition-colors duration-250 ${
            isActive ? 'bg-forest-50 text-forest-500' : 'text-ink-muted hover:bg-cream-200 hover:text-ink'
          }`
        }
      >
        <Lock size={14} aria-hidden="true" />
        {ADHERENTS_LINK.label}
      </RouterNavLink>

      <RouterNavLink
        to="/recherche"
        aria-label="Rechercher sur le site"
        title="Rechercher"
        className={({ isActive }) =>
          `mr-2 rounded-full p-2.5 transition-colors duration-250 ${
            isActive ? 'bg-honey-50 text-honey-600' : 'text-ink-muted hover:bg-cream-200 hover:text-ink'
          }`
        }
      >
        <Search size={18} aria-hidden="true" />
      </RouterNavLink>
    </nav>
  );
}
