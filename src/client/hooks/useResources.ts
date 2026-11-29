import { useCallback, useEffect, useState } from 'react';
import type { Resource } from '@/types/resources';
import { resourceService } from '@/services/resourceService';

interface UseResourcesResult {
  resources: Resource[];
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}

/** Charge les ressources publiques via le service, avec états chargement / erreur. */
export function useResources(): UseResourcesResult {
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    resourceService
      .getResources()
      .then((data: Resource[]) => {
        if (!cancelled) {
          setResources(data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Impossible de charger les ressources.');
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  return { resources, isLoading, error, reload };
}
