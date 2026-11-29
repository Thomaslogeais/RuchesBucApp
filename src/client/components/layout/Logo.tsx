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
 * Logo officiel de l'association (hexagone miel et abeille) + nom en Playfair Display.
 * L'image est décorative : le nom de l'association est déjà donné par aria-label.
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
      <img
        src="/images/brand/logo-ruches-de-buc.png"
        alt=""
        width={152}
        height={180}
        className="h-12 w-auto shrink-0 sm:h-14 lg:h-16"
        aria-hidden="true"
      />
      <span className="flex flex-col leading-tight">
        <span className={cn('font-display text-lg font-semibold sm:text-xl', textColor)}>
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

