import { useEffect, useState } from 'react';
import { getFaq, type FaqItem } from '@/services/faqService';

/** Questions fréquentes publiques, avec états chargement / erreur. */
export function useFaq(): { faq: FaqItem[]; isLoading: boolean; error: string | null } {
  const [faq, setFaq] = useState<FaqItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getFaq()
      .then((items) => {
        if (!cancelled) setFaq(items);
      })
      .catch(() => {
        if (!cancelled) setError('Impossible de charger les questions fréquentes.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { faq, isLoading, error };
}
