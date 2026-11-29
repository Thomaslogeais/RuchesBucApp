import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { useScrollToTop } from '@/hooks/useScrollToTop';

/**
 * Layout principal du site public.
 * Enveloppe toutes les pages publiques avec le header et le footer,
 * et remonte la page en haut à chaque changement de route.
 */
export function MainLayout() {
  useScrollToTop();

  return (
    <div className="flex min-h-screen flex-col bg-cream-100">
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>
      <Header />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
