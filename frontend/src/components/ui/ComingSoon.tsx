import { Construction } from 'lucide-react';
import { HexagonIcon } from './HexagonIcon';

interface ComingSoonProps {
  pageName: string;
  description?: string;
}

/**
 * Composant temporaire affiché sur les pages en cours de développement.
 * À supprimer progressivement au fur et à mesure du développement des pages.
 */
export function ComingSoon({ pageName, description }: ComingSoonProps) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
      <HexagonIcon icon={<Construction size={28} aria-hidden="true" />} size="lg" className="mb-6" />
      <h1 className="page-title mb-3">{pageName}</h1>
      <p className="mb-2 max-w-md text-lg text-ink-muted">
        {description ?? 'Cette page est en cours de développement.'}
      </p>
      <p className="text-sm text-ink-soft">Elle sera disponible très prochainement.</p>
    </div>
  );
}

