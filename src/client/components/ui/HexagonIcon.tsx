import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface HexagonIconProps {
  icon: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'honey' | 'forest';
  className?: string;
}

const SIZE_STYLES: Record<NonNullable<HexagonIconProps['size']>, string> = {
  sm: 'h-12 w-12',
  md: 'h-16 w-16',
  lg: 'h-20 w-20',
};

const VARIANT_STYLES: Record<NonNullable<HexagonIconProps['variant']>, string> = {
  honey: 'border-honey-500 text-honey-600',
  forest: 'border-forest-500 text-forest-500',
};

/**
 * Icône encadrée d'un contour hexagonal fin — motif récurrent du design "Les Ruches de Buc".
 * Le hexagone est dessiné en clip-path pour rester purement décoratif (icône réelle = aria-hidden le cas échéant).
 */
export function HexagonIcon({ icon, size = 'md', variant = 'honey', className }: HexagonIconProps) {
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center',
        SIZE_STYLES[size],
        className,
      )}
    >
      <span
        className={cn(
          'absolute inset-0 border-[1.5px]',
          VARIANT_STYLES[variant],
        )}
        style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}
        aria-hidden="true"
      />
      <span className={cn('relative flex items-center justify-center', VARIANT_STYLES[variant])}>
        {icon}
      </span>
    </span>
  );
}
