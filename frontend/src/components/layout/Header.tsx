import { useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { JOIN_LINK } from '@/data/navigation';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { useScrolled } from '@/hooks/useScrolled';
import { Logo } from './Logo';
import { DesktopNavigation } from './DesktopNavigation';
import { MobileNavigation } from './MobileNavigation';

/**
 * En-tête du site, sticky avec ombre discrète au défilement.
 * Hauteur fixe (h-18) pour éviter tout changement de hauteur brutal.
 */
export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const scrolled = useScrolled();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const toggleMenu = () => {
    setMenuOpen((prev) => !prev);
  };
  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 bg-cream-100/95 backdrop-blur-sm transition-shadow duration-250 ${
        scrolled ? 'shadow-soft border-b border-transparent' : 'border-b border-ink/5'
      }`}
    >
      <Container className="flex h-18 items-center justify-between">
        <Logo onClick={closeMenu} />

        <DesktopNavigation />

        <div className="hidden lg:block">
          <Button to={JOIN_LINK.path} size="sm">
            {JOIN_LINK.label}
          </Button>
        </div>

        {/* Bouton hamburger mobile */}
        <button
          ref={menuButtonRef}
          type="button"
          className="rounded-pill p-2 text-ink-muted transition-colors hover:bg-cream-200 hover:text-ink lg:hidden"
          onClick={toggleMenu}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        >
          {menuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </Container>

      <MobileNavigation open={menuOpen} onClose={closeMenu} triggerRef={menuButtonRef} />
    </header>
  );
}


