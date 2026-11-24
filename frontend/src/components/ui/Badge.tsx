import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type BadgeVariant = 'honey' | 'forest' | 'neutral';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  honey: 'bg-honey-50 text-honey-600 border-honey-200',
  forest: 'bg-forest-50 text-forest-500 border-forest-200',
  neutral: 'bg-cream-200 text-ink-muted border-ink/10',
};

/**
 * Étiquette pill discrète pour catégoriser du contenu (saison, type d'événement...).
 */
export function Badge({ children, variant = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-pill border px-3 py-1 text-xs font-medium',
        VARIANT_STYLES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
