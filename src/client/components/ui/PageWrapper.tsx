import { usePageMeta } from '@/hooks/usePageMeta';
import { Container } from './Container';

interface PageWrapperProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Composant utilitaire qui :
 * - Met à jour le <title> et la meta description
 * - Fournit un conteneur de page avec padding standard
 */
export function PageWrapper({ title, description, children, className = '' }: PageWrapperProps) {
  usePageMeta({ title, description: description ?? '' });

  return (
    <Container className={`py-10 sm:py-16 ${className}`}>
      {children}
    </Container>
  );
}

