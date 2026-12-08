import { useEffect, useRef } from 'react';
import { NavLink as RouterNavLink } from 'react-router-dom';
import { Lock, Search } from 'lucide-react';
import { PUBLIC_NAV_LINKS, ADHERENTS_LINK } from '@/data/navigation';
import { JoinButton } from '@/components/ui/JoinButton';

interface MobileNavigationProps {
  open: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLButtonElement>;
}

/**
 * Menu mobile en plein écran, accessible au clavier :
 * - Fermeture avec la touche Escape (le focus revient sur le bouton déclencheur).
 * - Fermeture automatique après sélection d'un lien.
 * - Focus placé sur le premier lien à l'ouverture.
 */
export function MobileNavigation({ open, onClose, triggerRef }: MobileNavigationProps) {
  const navRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;

    firstLinkRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose, triggerRef]);

  if (!open) return null;

  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    `block rounded-pill px-4 py-3 text-base font-medium transition-colors ${
      isActive ? 'bg-honey-50 text-honey-600' : 'text-ink-muted hover:bg-cream-200 hover:text-ink'
    }`;

  return (
    <nav
      id="mobile-menu"
      ref={navRef}
      aria-label="Menu mobile"
      className="border-t border-ink/5 bg-cream-100 py-4 lg:hidden"
    >
      <ul className="container-main flex flex-col gap-1">
        {PUBLIC_NAV_LINKS.map((link, index) => (
          <li key={link.path}>
            <RouterNavLink
              ref={index === 0 ? firstLinkRef : undefined}
              to={link.path}
              end={link.path === '/'}
              onClick={onClose}
              className={linkClasses}
            >
              {link.label}
            </RouterNavLink>
          </li>
        ))}
        <li>
          <RouterNavLink
            to={ADHERENTS_LINK.path}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-pill px-4 py-3 text-base font-medium transition-colors ${
                isActive ? 'bg-forest-50 text-forest-500' : 'text-ink-muted hover:bg-cream-200 hover:text-ink'
              }`
            }
          >
            <Lock size={16} aria-hidden="true" />
            {ADHERENTS_LINK.label}
          </RouterNavLink>
        </li>
        <li>
          <RouterNavLink
            to="/recherche"
            onClick={onClose}
            className={({ isActive }) => `flex items-center gap-2 ${linkClasses({ isActive })}`}
          >
            <Search size={16} aria-hidden="true" />
            Rechercher
          </RouterNavLink>
        </li>
      </ul>

      <div className="container-main mt-4">
        <JoinButton onClick={onClose} className="w-full" />
      </div>
    </nav>
  );
}
