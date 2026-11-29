import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { HexagonIcon } from './HexagonIcon';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

/**
 * État vide (aucune donnée à afficher) — utilisé pour les listes dynamiques
 * côté public (événements, galerie) et admin.
 */
export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl2 border border-dashed border-ink/15 bg-cream-200/50 px-6 py-16 text-center">
      <HexagonIcon icon={icon ?? <Inbox size={22} aria-hidden="true" />} variant="forest" />
      <div>
        <p className="font-display text-xl text-ink">{title}</p>
        {description && <p className="mt-2 max-w-md text-sm text-ink-soft">{description}</p>}
      </div>
      {action}
    </div>
  );
}
