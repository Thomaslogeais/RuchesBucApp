import { PageWrapper } from '@/components/ui/PageWrapper';
import { ComingSoon } from '@/components/ui/ComingSoon';

export function AssociationPage() {
  return (
    <PageWrapper
      title="L'association"
      description="Découvrez l'association Les Ruches de Buc : membres du bureau, règlement, histoire et missions."
    >
      <ComingSoon
        pageName="L'association"
        description="Retrouvez ici la présentation de l'association, les membres du bureau, le règlement intérieur et l'histoire des Ruches de Buc."
      />
    </PageWrapper>
  );
}
