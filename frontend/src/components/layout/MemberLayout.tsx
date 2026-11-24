import { Link, Outlet } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { ASSOCIATION_INFO } from '@/data/association';
import { Container } from '@/components/ui/Container';

interface MemberLayoutProps {
  onLogout?: () => void;
}

/**
 * Layout de l'espace adhérents : même palette et typographie que le site public,
 * sans navigation publique, avec une barre dédiée et une déconnexion explicite.
 */
export function MemberLayout({ onLogout }: MemberLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-cream-100">
      <header className="border-b border-ink/5 bg-white">
        <Container className="flex h-16 items-center justify-between">
          <Link to="/" className="font-display text-lg font-semibold text-ink">
            {ASSOCIATION_INFO.name}
            <span className="ml-2 text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">Espace adhérents</span>
          </Link>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-pill px-4 py-2 text-sm font-medium text-ink-muted transition-colors duration-250 hover:bg-cream-200 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey-600"
            >
              <LogOut size={16} aria-hidden="true" />
              Se déconnecter
            </button>
          )}
        </Container>
      </header>
      <main id="member-main" className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-ink/5 bg-cream-100 py-6 text-center text-xs text-ink-soft">
        <Link to="/" className="underline hover:text-ink">Retour au site public</Link>
      </footer>
    </div>
  );
}
