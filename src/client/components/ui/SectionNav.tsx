import { useEffect, useState } from 'react';
import { cn } from '@/utils/cn';

export interface PageSection {
  /** Identifiant donné à la MobileSection correspondante */
  id: string;
  label: string;
}

/** Une section est « en cours » dès que son haut passe cette ligne, sous l'en-tête et la barre. */
const READING_LINE_PX = 220;

/**
 * Fine barre de sous-menu, collée sous l'en-tête, pour les pages longues.
 * Absente sur téléphone : les sections repliables (MobileSection) y jouent déjà ce rôle.
 */
export function SectionNav({ sections }: { sections: readonly PageSection[] }) {
  const [current, setCurrent] = useState('');

  useEffect(() => {
    const update = () => {
      const passed = sections.filter(({ id }) => {
        const element = document.getElementById(id);
        return element !== null && element.getBoundingClientRect().top <= READING_LINE_PX;
      });
      setCurrent(passed[passed.length - 1]?.id ?? '');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [sections]);

  const goTo = (id: string) => {
    const element = document.getElementById(id);
    if (!element) return;
    // Le clavier et les lecteurs d'écran poursuivent dans la section choisie
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block: 'start' });
  };

  return (
    <nav
      aria-label="Dans cette page"
      className="sticky top-20 z-40 hidden border-b border-ink/10 bg-cream-100/95 backdrop-blur-sm sm:block lg:top-24 print:hidden"
    >
      <ul className="mx-auto flex max-w-7xl overflow-x-auto px-4 sm:px-6 lg:justify-center lg:px-8">
        {sections.map(({ id, label }) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              aria-current={current === id ? 'location' : undefined}
              onClick={(event) => {
                event.preventDefault();
                goTo(id);
              }}
              className={cn(
                'block border-b-2 px-3 py-2.5 text-sm -outline-offset-2 lg:px-4',
                current === id
                  ? 'border-honey-500 font-medium text-ink'
                  : 'border-transparent text-ink-muted hover:text-ink',
              )}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
