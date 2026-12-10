import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiClientError } from '@/services/api';

/** Charge une liste de l'espace adhérents ; une session expirée renvoie vers la connexion. */
export function useMemberList<T>(load: (signal: AbortSignal) => Promise<T[]>) {
  const navigate = useNavigate();
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    load(controller.signal)
      .then(setItems)
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        if (caught instanceof ApiClientError && caught.status === 401) {
          navigate('/adherents', { replace: true });
          return;
        }
        setError('Impossible de charger cette page. Réessayez plus tard.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [load, navigate, attempt]);

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  return { items, loading, error, retry };
}
