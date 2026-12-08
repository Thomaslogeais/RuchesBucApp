import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { LivingBackground } from './LivingBackground';
import { Meadow } from '@/components/ui/Meadow';
import { useAnimationsPaused } from '@/hooks/useAnimationsPaused';
import { useScrollToTop } from '@/hooks/useScrollToTop';
import { cn } from '@/utils/cn';

const PAGES_WITH_JOIN_CTA = ['/', '/association'];
const SITE_URL = 'https://lesruchesdebuc.fr';

/**
 * Layout principal du site public.
 * Enveloppe toutes les pages publiques avec le fond animé, le header et le footer,
 * et remonte la page en haut à chaque changement de route.
 */
export function MainLayout() {
  useScrollToTop();
  const { pathname } = useLocation();
  // Adresse officielle de la page : Google ne compte pas en double www. ou l'adresse workers.dev
  useEffect(() => {
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `${SITE_URL}${pathname}`);
  }, [pathname]);
  const { paused, toggle } = useAnimationsPaused();
  const Icon = paused ? Play : Pause;
  const label = paused ? 'Relancer les animations' : 'Mettre les animations en pause';

  return (
    <div
      className={cn(
        'living-site relative isolate flex min-h-screen flex-col',
        paused && 'animations-paused',
      )}
    >
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>
      <LivingBackground />
      <Header />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>
      {/* Ces deux pages finissent par JoinCtaSection, qui porte déjà la prairie */}
      {!PAGES_WITH_JOIN_CTA.includes(pathname) && <Meadow />}
      <Footer />
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        title={label}
        className="absolute bottom-2 left-4 z-30 sm:fixed sm:bottom-4 flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-white/90 text-ink-muted shadow-soft hover:text-ink motion-reduce:hidden print:hidden"
      >
        <Icon size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
