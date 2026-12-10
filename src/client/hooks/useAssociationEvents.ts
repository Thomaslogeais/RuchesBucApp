import { useEffect, useState } from 'react';
import type { AssociationEvent } from '@/types/events';
import { ApiClientError } from '@/services/api';
import { eventService } from '@/services/eventService';

const PUBLIC_EVENTS = () => eventService.getPublicEvents();

interface UseAssociationEventsResult {
  events: AssociationEvent[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Charge les événements publics via le service d'événements.
 * Gère les états chargement / erreur / succès pour l'UI.
 */
export function useAssociationEvents(
  /** Source des activités : publiques par défaut (fonction stable, définie hors du composant) */
  load: () => Promise<AssociationEvent[]> = PUBLIC_EVENTS,
): UseAssociationEventsResult {
  const [events, setEvents] = useState<AssociationEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    load()
      .then((data) => {
        if (!cancelled) {
          setEvents(data);
          setIsLoading(false);
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          // Message explicite selon la nature de l'erreur (réseau, délai, serveur...)
          const message =
            caught instanceof ApiClientError
              ? caught.message
              : 'Impossible de charger les événements.';
          setError(message);
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [load]);

  return { events, isLoading, error };
}
