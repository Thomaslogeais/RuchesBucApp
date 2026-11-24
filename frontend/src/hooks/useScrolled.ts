import { useEffect, useState } from 'react';

/**
 * Retourne `true` dès que la page est défilée au-delà du seuil donné.
 * Utilisé pour appliquer une ombre discrète au header sticky.
 */
export function useScrolled(threshold = 8): boolean {
  const [scrolled, setScrolled] = useState(() => window.scrollY > threshold);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > threshold);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [threshold]);

  return scrolled;
}
