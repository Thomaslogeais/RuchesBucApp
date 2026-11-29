import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  label?: string;
}

/**
 * Indicateur de chargement accessible (annoncé aux lecteurs d'écran via aria-live).
 */
export function LoadingState({ label = 'Chargement en cours…' }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-16 text-ink-soft"
    >
      <Loader2 className="h-8 w-8 animate-spin text-honey-500" aria-hidden="true" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
