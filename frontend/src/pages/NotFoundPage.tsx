import { Home, ArrowLeft } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';

export function NotFoundPage() {
  usePageMeta({ title: 'Page introuvable' });

  return (
    <Container
      as="div"
      className="flex min-h-[70vh] flex-col items-center justify-center py-20 text-center"
    >
      <p className="font-display text-8xl font-semibold text-honey-200" aria-hidden="true">
        404
      </p>
      <h1 className="page-title mb-3 mt-4">Page introuvable</h1>
      <p className="mb-8 max-w-sm text-lg text-ink-muted">
        La page que vous cherchez n&apos;existe pas ou a été déplacée.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button to="/" icon={<Home size={18} aria-hidden="true" />} iconPosition="left">
          Retour à l&apos;accueil
        </Button>
        <Button
          variant="outline"
          icon={<ArrowLeft size={18} aria-hidden="true" />}
          iconPosition="left"
          onClick={() => {
            window.history.back();
          }}
        >
          Page précédente
        </Button>
      </div>
    </Container>
  );
}

