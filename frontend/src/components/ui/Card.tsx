import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface CardProps {
  children: ReactNode;
  className?: string;
  /** Applique un effet de surélévation discret au survol */
  hoverable?: boolean;
  as?: 'div' | 'article' | 'li';
}

/**
 * Carte de contenu générique : fond blanc, contour fin, ombre discrète.
 */
export function Card({ children, className, hoverable = false, as: Tag = 'div' }: CardProps) {
  return (
    <Tag
      className={cn(
        'rounded-xl2 border border-ink/5 bg-white p-6 shadow-subtle',
        hoverable && 'transition-shadow duration-250 hover:shadow-soft',
        className,
      )}
    >
      {children}
    </Tag>
  );
}
