import { PageWrapper } from '@/components/ui/PageWrapper';
import { ComingSoon } from '@/components/ui/ComingSoon';

export function RessourcesPage() {
  return (
    <PageWrapper
      title="Ressources"
      description="Ressources documentaires des Ruches de Buc : guides apicoles, recettes, bibliothèque, supports de formation."
    >
      <ComingSoon
        pageName="Ressources"
        description="Accédez aux ressources documentaires, guides apicoles, supports de formation, botanique du rucher et bibliothèque de l'association."
      />
    </PageWrapper>
  );
}
