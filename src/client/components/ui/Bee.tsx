import { cn } from '@/utils/cn';

interface BeeProps {
  /** Tournée vers la gauche au lieu de la droite */
  flipped?: boolean;
}

const DARK = '#3B2A12';

/** Abeille dessinée, décorative. Ses ailes battent en CSS (voir index.css). */
export function Bee({ flipped = false }: BeeProps) {
  return (
    <svg
      viewBox="0 0 64 52"
      className={cn('block w-full', flipped && '-scale-x-100')}
      aria-hidden="true"
    >
      <path d="M8 31 L2 33 L8 35 Z" fill={DARK} />
      <ellipse cx="25" cy="33" rx="18" ry="12" fill="#E9AE3C" />
      <path d="M17 22.5 Q13 33 17 43.5 L22 44.8 Q18 33 22 21.2 Z" fill={DARK} />
      <path d="M28 21.2 Q24.5 33 28 44.8 L33 43.8 Q30 33 33 22.2 Z" fill={DARK} />
      <circle cx="39" cy="31" r="9.5" fill="#D6932A" />
      <circle cx="49" cy="32" r="8" fill={DARK} />
      <circle cx="52" cy="30" r="2.2" fill="#FFFFFF" />
      <circle cx="52.6" cy="30" r="1.1" fill="#101E18" />
      <path
        d="M50 25 Q51 18 56 17 M53 26 Q56 21 61 22 M32 42 L30 48 M38 40 L38 47 M43 39 L46 45"
        fill="none"
        stroke={DARK}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <g fill="#FFFFFF" fillOpacity="0.85" stroke="#8FA39A" strokeWidth="0.8">
        <ellipse
          className="bee-wing"
          cx="30"
          cy="12"
          rx="7.5"
          ry="13"
          transform="rotate(-38 34 24)"
        />
        <ellipse
          className="bee-wing bee-wing-front"
          cx="38"
          cy="12"
          rx="7"
          ry="12.5"
          transform="rotate(-8 37 24)"
        />
      </g>
    </svg>
  );
}
