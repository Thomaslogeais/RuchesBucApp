import type { CSSProperties } from 'react';
import { Bee } from '@/components/ui/Bee';
import { cn } from '@/utils/cn';

interface Cell {
  col: number;
  row: number;
  /** Alvéole remplie de miel, qui s'illumine doucement */
  honey: boolean;
}

/** Morceau de rayon : « o » alvéole, « m » alvéole de miel, « . » vide. */
const COMB_ROWS = ['omoom', 'momo', 'oom.o', 'mo.o', 'om', 'o.o', 'm'] as const;

const CELLS: readonly Cell[] = COMB_ROWS.flatMap((line, row) =>
  Array.from(line).flatMap((kind, col) =>
    kind === '.' ? [] : [{ col, row, honey: kind === 'm' }],
  ),
);

const HEX_RADIUS = 46;
const HEX_WIDTH = HEX_RADIUS * Math.sqrt(3);

function hexPoints({ col, row }: Cell): string {
  const cx = (col + (row % 2) / 2 + 0.5) * HEX_WIDTH;
  const cy = row * HEX_RADIUS * 1.5 + HEX_RADIUS;
  const radius = HEX_RADIUS - 3;
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(' ');
}

function Honeycomb({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 460 520" className={cn('absolute w-56 sm:w-80 lg:w-[28rem]', className)}>
      {CELLS.map((cell, index) => (
        <polygon
          key={`${String(cell.col)}-${String(cell.row)}`}
          points={hexPoints(cell)}
          className={cn('living-cell', cell.honey && 'living-cell-honey')}
          style={cell.honey ? { animationDelay: `${String(-index * 1.3)}s` } : undefined}
        />
      ))}
    </svg>
  );
}

interface FlyingBee {
  top: string;
  size: number;
  duration: number;
  delay: number;
  /** Position fixe, quand le visiteur a demandé moins d'animations */
  rest: string;
  reverse?: boolean;
  desktopOnly?: boolean;
}

const BEES: readonly FlyingBee[] = [
  { top: '17%', size: 46, duration: 31, delay: -9, rest: '46vw' },
  { top: '70%', size: 38, duration: 38, delay: -24, rest: '8vw', reverse: true },
  { top: '42%', size: 30, duration: 44, delay: -33, rest: '92vw', reverse: true },
  { top: '84%', size: 52, duration: 29, delay: -4, rest: '70vw', desktopOnly: true },
  { top: '30%', size: 26, duration: 49, delay: -18, rest: '3vw', desktopOnly: true },
  { top: '57%', size: 34, duration: 35, delay: -14, rest: '95vw', desktopOnly: true },
  {
    top: '11%',
    size: 28,
    duration: 41,
    delay: -30,
    rest: '80vw',
    reverse: true,
    desktopOnly: true,
  },
];

function beeStyle(bee: FlyingBee): CSSProperties & Record<'--rest', string> {
  return {
    '--rest': bee.rest,
    top: bee.top,
    width: bee.size,
    animationDuration: `${String(bee.duration)}s`,
    animationDelay: `${String(bee.delay)}s`,
    animationDirection: bee.reverse ? 'reverse' : 'normal',
  };
}

/**
 * Fond vivant du site public : lueurs, rayons de miel et abeilles en vol.
 * Purement décoratif et placé derrière le contenu : ne gêne ni la lecture ni les clics.
 * Animé en CSS seulement (voir index.css).
 */
export function LivingBackground() {
  return (
    <div className="living-background" aria-hidden="true">
      <div className="living-glow living-glow-honey" />
      <div className="living-glow living-glow-green" />
      <Honeycomb className="left-0 top-0" />
      <Honeycomb className="bottom-0 right-0 rotate-180" />
      {BEES.map((bee) => (
        <div
          key={bee.top}
          className={cn('living-bee', bee.desktopOnly && 'hidden lg:block')}
          style={beeStyle(bee)}
        >
          <div className="living-drift" style={{ animationDelay: `${String(bee.delay)}s` }}>
            <div className="living-bob">
              <Bee flipped={bee.reverse} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
