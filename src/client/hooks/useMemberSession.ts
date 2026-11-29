import { useCallback, useEffect, useState } from 'react';
import { getMemberSession, loginMember, logoutMember, type MemberSessionState } from '@/services/memberService';

interface UseMemberSessionResult {
  session: MemberSessionState | null;
  isLoading: boolean;
  error: string | null;
  login: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

/**
 * État de session de l'espace adhérents, pour l'EXPÉRIENCE UTILISATEUR uniquement.
 * Ce hook n'est jamais une protection : le serveur vérifie la session à chaque requête privée.
 */
export function useMemberSession(): UseMemberSessionResult {
  const [session, setSession] = useState<MemberSessionState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getMemberSession(controller.signal)
      .then((state) => {
        if (controller.signal.aborted) return;
        setSession(state);
        setIsLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError('Impossible de vérifier votre session. Réessayez plus tard.');
        setIsLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, []);

  const login = useCallback(async (password: string): Promise<boolean> => {
    setError(null);
    try {
      const state = await loginMember(password);
      setSession(state);
      return state.authenticated;
    } catch {
      // Message générique : on ne distingue jamais mot de passe faux et compte bloqué
      setError('Mot de passe incorrect ou accès temporairement bloqué.');
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutMember();
    } finally {
      setSession({ authenticated: false, csrfToken: null, expiresAt: null });
    }
  }, []);

  return { session, isLoading, error, login, logout };
}
