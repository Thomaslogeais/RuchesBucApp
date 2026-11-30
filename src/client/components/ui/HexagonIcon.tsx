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
  honey: 'text-honey-600',
  forest: 'text-forest-500',
};

/**
 * Icône encadrée d'un contour hexagonal fin — motif récurrent du design "Les Ruches de Buc".
 * L'hexagone est dessiné en SVG et reste purement décoratif (icône réelle = aria-hidden le cas échéant).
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
      <svg
        viewBox="0 0 100 100"
        className={cn('absolute inset-0 h-full w-full', VARIANT_STYLES[variant])}
        aria-hidden="true"
      >
        <polygon
          points="50,3 91,26.5 91,73.5 50,97 9,73.5 9,26.5"
          fill="#FFFFFF"
          fillOpacity="0.6"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className={cn('relative flex items-center justify-center', VARIANT_STYLES[variant])}>
        {icon}
      </span>
    </span>
  );
}
