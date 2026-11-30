import { cn } from '@/utils/cn';
import { Bee } from './Bee';

const WHITE = '#FFFFFF';
const YELLOW = '#E9B949';
const PURPLE = '#B79AD6';
const PINK = '#E58F8F';

/** Position horizontale (%), hauteur (px) et couleur de chaque fleur. */
const FLOWERS: readonly (readonly [x: number, height: number, petal: string])[] = [
  [4, 58, WHITE],
  [11, 78, YELLOW],
  [20, 50, PURPLE],
  [29, 70, WHITE],
  [41, 54, PINK],
  [52, 76, PURPLE],
  [61, 56, YELLOW],
  [72, 82, WHITE],
  [81, 52, PINK],
  [89, 72, PURPLE],
  [96, 56, YELLOW],
];

function Flower({ petal }: { petal: string }) {
  return (
    <svg viewBox="0 0 30 90" className="block h-full">
      <path d="M15 90 Q12 55 15 18" fill="none" stroke="#49715A" strokeWidth="2" />
      <path d="M14 64 Q5 60 4 49 Q13 51 14 64" fill="#49715A" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <ellipse
          key={angle}
          cx="15"
          cy="8"
          rx="4.4"
          ry="7"
          fill={petal}
          stroke="#20231F"
          strokeOpacity="0.15"
          strokeWidth="0.6"
          transform={`rotate(${String(angle)} 15 15)`}
        />
      ))}
      <circle cx="15" cy="15" r="4.6" fill="#C58B2B" />
    </svg>
  );
}

/** Prairie fleurie décorative, posée juste au-dessus d'un bloc vert forêt. */
export function Meadow() {
  return (
    <div className="meadow" aria-hidden="true">
      {FLOWERS.map(([x, height, petal], index) => (
        <div
          key={x}
          className={cn('meadow-flower', index % 2 === 1 && 'hidden sm:block')}
          style={{ left: `${String(x - 1)}%`, height, animationDelay: `${String(-index * 0.9)}s` }}
        >
          <Flower petal={petal} />
        </div>
      ))}
      <div className="meadow-bee left-[24%]">
        <div className="living-bob">
          <Bee />
        </div>
      </div>
      <div className="meadow-bee left-[76%] hidden [animation-delay:-5s] sm:block">
        <div className="living-bob">
          <Bee flipped />
        </div>
      </div>
      <svg
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-px h-8 w-full text-forest-700"
      >
        <path fill="currentColor" d="M0 40 V22 Q150 2 320 18 T640 16 T940 18 T1200 12 V40 Z" />
      </svg>
    </div>
  );
}
