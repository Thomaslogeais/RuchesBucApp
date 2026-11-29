import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Gère le défilement à chaque changement de route :
 * - si l'URL contient une ancre (#id) existante, la page défile jusqu'à cette section ;
 * - sinon, la page remonte en haut.
 * Respecte `prefers-reduced-motion` en désactivant le défilement animé.
 */
export function useScrollToTop(): void {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView({ behavior, block: 'start' });
        return;
      }
    }

    window.scrollTo({ top: 0, left: 0, behavior });
  }, [pathname, hash]);
}

