import type { CSSProperties } from 'react';
import { Bee } from '@/components/ui/Bee';
import { ApiaryLandscape } from './ApiaryLandscape';
import { cn } from '@/utils/cn';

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
 * Fond vivant du site public : un rucher dans la campagne et des abeilles en vol.
 * Purement décoratif et placé derrière le contenu : ne gêne ni la lecture ni les clics.
 * Animé en CSS seulement (voir index.css).
 */
export function LivingBackground() {
  return (
    <div className="living-background" aria-hidden="true">
      <ApiaryLandscape />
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
