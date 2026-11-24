import { PageWrapper } from '@/components/ui/PageWrapper';
import { ComingSoon } from '@/components/ui/ComingSoon';

export function ActivitesPage() {
  return (
    <PageWrapper
      title="Activités"
      description="Programme et activités de l'association Les Ruches de Buc : saison apicole, planning, formations."
    >
      <ComingSoon
        pageName="Activités"
        description="Consultez ici le programme de la saison, le planning des activités, et les informations sur les ruches collectives."
      />
    </PageWrapper>
  );
}
