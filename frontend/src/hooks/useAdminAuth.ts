import { useState, useCallback } from 'react';
import type { AdminAuthState } from '@/types/admin';

const SESSION_KEY = 'rdb_admin_auth';

/**
 * Hook d'authentification admin — PHASE 1 (temporaire).
 *
 * ⚠️ AVERTISSEMENT DE SÉCURITÉ :
 * Cette implémentation compare le mot de passe côté client via une variable
 * d'environnement Vite. Elle est adaptée uniquement pour le développement local
 * ou une utilisation associative à faible risque.
 *
 * À remplacer en phase 2 par une authentification JWT via le backend FastAPI
 * avec des cookies httpOnly.
 *
 * Ne JAMAIS utiliser cette méthode pour protéger des données sensibles en production.
 */
export function useAdminAuth(): AdminAuthState & {
  login: (password: string) => boolean;
  logout: () => void;
} {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem(SESSION_KEY) === 'true';
  });

  const login = useCallback((password: string): boolean => {
    const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD as string | undefined;

    if (!adminPassword) {
      console.warn('[AdminAuth] VITE_ADMIN_PASSWORD non défini dans .env');
      return false;
    }

    if (password === adminPassword) {
      sessionStorage.setItem(SESSION_KEY, 'true');
      setIsAuthenticated(true);
      return true;
    }

    return false;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setIsAuthenticated(false);
  }, []);

  return { isAuthenticated, login, logout };
}
