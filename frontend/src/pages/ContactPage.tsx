import { PageWrapper } from '@/components/ui/PageWrapper';
import { ComingSoon } from '@/components/ui/ComingSoon';

export function ContactPage() {
  return (
    <PageWrapper
      title="Contact"
      description="Contactez l'association Les Ruches de Buc à Buc (Yvelines)."
    >
      <ComingSoon
        pageName="Contact"
        description="Utilisez le formulaire de contact pour envoyer un message au président de l'association."
      />
    </PageWrapper>
  );
}
