import { cn } from '@/utils/cn';

interface DividerProps {
  className?: string;
  variant?: 'line' | 'hex';
}

/**
 * Séparateur horizontal discret. La variante "hex" affiche un petit motif
 * hexagonal central pour une touche éditoriale sur les sections importantes.
 */
export function Divider({ className, variant = 'line' }: DividerProps) {
  if (variant === 'hex') {
    return (
      <div className={cn('flex items-center justify-center gap-4', className)} role="separator">
        <span className="h-px flex-1 bg-ink/10" />
        <span
          className="h-3 w-3 border border-honey-500"
          style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}
          aria-hidden="true"
        />
        <span className="h-px flex-1 bg-ink/10" />
      </div>
    );
  }

  return <hr className={cn('border-t border-ink/10', className)} />;
}
