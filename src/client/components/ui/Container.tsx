import type { ElementType, ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface ContainerProps {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** Largeur max : 'default' (7xl) ou 'narrow' (3xl, pour le texte éditorial) */
  size?: 'default' | 'narrow';
}

/**
 * Conteneur centré avec marges latérales responsives.
 * Utilisé pour borner la largeur de contenu sur toutes les pages publiques.
 */
export function Container({ children, className, as: Tag = 'div', size = 'default' }: ContainerProps) {
  return (
    <Tag
      className={cn(
        'mx-auto px-4 sm:px-6 lg:px-8',
        size === 'default' ? 'max-w-7xl' : 'max-w-3xl',
        className,
      )}
    >
      {children}
    </Tag>
  );
}
