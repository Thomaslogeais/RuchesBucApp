import { PageWrapper } from '@/components/ui/PageWrapper';
import { ComingSoon } from '@/components/ui/ComingSoon';

export function GaleriePage() {
  return (
    <PageWrapper
      title="Galerie"
      description="Galerie photos des Ruches de Buc : retour en images sur les saisons apicoles à Buc."
    >
      <ComingSoon
        pageName="Galerie"
        description="Retrouvez ici les photos et souvenirs des saisons passées au rucher du Pré Clos et du Golf."
      />
    </PageWrapper>
  );
}
