import { PageWrapper } from '@/components/ui/PageWrapper';
import { ComingSoon } from '@/components/ui/ComingSoon';

export function NousRejoindre() {
  return (
    <PageWrapper
      title="Nous rejoindre"
      description="Rejoignez l'association Les Ruches de Buc : modalités d'adhésion, cotisation, procédure d'inscription."
    >
      <ComingSoon
        pageName="Nous rejoindre"
        description="Découvrez comment adhérer à l'association, les modalités de cotisation et les prochaines dates d'inscription."
      />
    </PageWrapper>
  );
}
