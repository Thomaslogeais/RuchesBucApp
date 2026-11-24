import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Remonte la page en haut à chaque changement de route (pathname).
 * Respecte `prefers-reduced-motion` en désactivant le défilement animé.
 */
export function useScrollToTop(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [pathname]);
}
