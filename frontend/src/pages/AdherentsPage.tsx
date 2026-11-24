import { Lock } from 'lucide-react';
import { PageWrapper } from '@/components/ui/PageWrapper';

export function AdherentsPage() {
  return (
    <PageWrapper
      title="Espace adhérents"
      description="Espace réservé aux adhérents de l'association Les Ruches de Buc."
    >
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
          <Lock size={40} className="text-amber-700" aria-hidden="true" />
        </div>
        <h1 className="page-title mb-3">Espace adhérents</h1>
        <p className="text-gray-500 max-w-md text-lg mb-4">
          Cet espace est réservé aux membres de l'association.
        </p>
        <p className="text-sm text-gray-400 max-w-sm">
          L'authentification des adhérents sera disponible lors d'une prochaine mise à jour
          du site. Contactez le bureau pour plus d'informations.
        </p>
      </div>
    </PageWrapper>
  );
}
