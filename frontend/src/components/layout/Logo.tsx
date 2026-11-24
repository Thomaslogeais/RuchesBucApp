import { Link } from 'react-router-dom';
import { ASSOCIATION_INFO } from '@/data/association';
import { cn } from '@/utils/cn';

interface LogoProps {
  /** Variante "light" pour le header (texte sombre) ou "dark" pour le footer (texte clair) */
  variant?: 'light' | 'dark';
  onClick?: () => void;
  className?: string;
}

/**
 * Logo "Les Ruches de Buc" : icône hexagonale dorée + nom en Playfair Display.
 * Le sous-titre "Association apicole" est masqué sur mobile pour garder un logo compact,
 * sans dupliquer le lien (meilleure accessibilité qu'un double rendu conditionnel).
 */
export function Logo({ variant = 'light', onClick, className }: LogoProps) {
  const textColor = variant === 'light' ? 'text-ink' : 'text-white';
  const subtitleColor = variant === 'light' ? 'text-ink-soft' : 'text-cream-100/60';

  return (
    <Link
      to="/"
      onClick={onClick}
      className={cn('flex items-center gap-2 sm:gap-2.5', className)}
      aria-label={`${ASSOCIATION_INFO.name} – Accueil`}
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center border-[1.5px] border-honey-500 text-honey-500 sm:h-9 sm:w-9"
        style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}
        aria-hidden="true"
      >
        🐝
      </span>
      <span className="flex flex-col leading-tight">
        <span className={cn('font-display text-base font-semibold sm:text-lg', textColor)}>
          {ASSOCIATION_INFO.name}
        </span>
        <span
          className={cn(
            'hidden text-[0.65rem] font-medium uppercase tracking-[0.18em] sm:block',
            subtitleColor,
          )}
        >
          Association apicole
        </span>
      </span>
    </Link>
  );
}

