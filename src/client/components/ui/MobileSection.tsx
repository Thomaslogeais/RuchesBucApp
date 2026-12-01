import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

interface MobileSectionProps {
  title: string;
  children: ReactNode;
  /** Niveau du titre : 2 pour une section de page, 3 pour une sous-section */
  level?: 2 | 3;
  /** Déjà placée dans un conteneur qui a ses marges */
  inset?: boolean;
  /** Cible du sous-menu de la page (SectionNav) */
  id?: string;
}

/**
 * Sur téléphone : ligne à toucher pour ouvrir ou fermer la section, afin d'éviter de longs défilements.
 * À partir de 640 px, le contenu est toujours affiché et cette ligne disparaît.
 * Un lien vers une ancre (#id) située dans la section l'ouvre.
 */
export function MobileSection({ title, children, level = 2, inset = false, id }: MobileSectionProps) {
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const { hash, key } = useLocation();
  const Heading = level === 2 ? 'h2' : 'h3';

  useEffect(() => {
    if (!hash) return;
    const element = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!element || !panelRef.current?.contains(element)) return;
    setOpen(true);
    setTarget(element);
  }, [hash, key]);

  // Défile vers l'ancre une fois la section ouverte (masquée, elle n'a pas de position)
  useEffect(() => {
    if (!open || !target) return;
    target.scrollIntoView({ block: 'start' });
    // Second passage quand les images et données du haut de la page ont pris leur place
    const timer = window.setTimeout(() => {
      target.scrollIntoView({ block: 'start' });
      setTarget(null);
    }, 900);
    return () => {
      window.clearTimeout(timer);
    };
  }, [open, target]);

  return (
    <div id={id} tabIndex={id ? -1 : undefined} className="mobile-section outline-none">
      <Heading className={cn('py-1 sm:hidden', !inset && 'px-4')}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => {
            setOpen(!open);
          }}
          className={cn(
            'flex w-full items-center justify-between gap-4 rounded-xl2 border border-ink/10 px-5 text-left font-display font-semibold text-ink shadow-subtle',
            level === 2 ? 'min-h-14 bg-white/90 py-3 text-lg' : 'min-h-12 bg-cream-200/90 py-2 text-base',
          )}
        >
          {title}
          <ChevronDown
            size={20}
            aria-hidden="true"
            className={cn('shrink-0 text-honey-700 transition-transform duration-250', open && 'rotate-180')}
          />
        </button>
      </Heading>
      <div ref={panelRef} id={panelId} className={cn('mobile-panel', !open && 'max-sm:hidden')}>
        {children}
      </div>
    </div>
  );
}
