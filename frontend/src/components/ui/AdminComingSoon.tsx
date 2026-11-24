import { Wrench } from 'lucide-react';

interface AdminComingSoonProps {
  sectionName: string;
  description?: string;
}

/**
 * Composant temporaire pour les sections admin en cours de développement.
 */
export function AdminComingSoon({ sectionName, description }: AdminComingSoonProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
        <Wrench size={32} className="text-amber-700" aria-hidden="true" />
      </div>
      <h2 className="text-2xl font-semibold text-gray-800 mb-2">{sectionName}</h2>
      <p className="text-gray-500 max-w-sm">
        {description ?? 'Cette section est en cours de développement et sera disponible prochainement.'}
      </p>
      <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 max-w-sm">
        <p className="text-sm text-amber-800">
          <strong>Phase 1 :</strong> Les données seront persistées via le backend FastAPI
          lors de la phase 2 du projet.
        </p>
      </div>
    </div>
  );
}
