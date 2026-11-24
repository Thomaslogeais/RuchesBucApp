import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

/**
 * État d'erreur accessible, avec action de nouvelle tentative optionnelle.
 */
export function ErrorState({
  title = 'Une erreur est survenue',
  description = 'Le contenu n\'a pas pu être chargé. Veuillez réessayer.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-4 rounded-xl2 border border-red-200 bg-red-50 px-6 py-16 text-center"
    >
      <AlertTriangle className="h-10 w-10 text-red-500" aria-hidden="true" />
      <div>
        <p className="font-display text-xl text-ink">{title}</p>
        <p className="mt-2 max-w-md text-sm text-ink-soft">{description}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Réessayer
        </Button>
      )}
    </div>
  );
}
