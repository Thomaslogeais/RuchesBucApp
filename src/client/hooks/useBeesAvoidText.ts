import { useEffect, type RefObject } from 'react';

const CHECK_INTERVAL_MS = 150;
/** Marge autour des textes : l'abeille a le temps de s'effacer avant de les atteindre. */
const MARGIN_X = 36;
const MARGIN_Y = 18;

/** Zones de texte et champs visibles à l'écran. */
function visibleTextRects(range: Range): DOMRect[] {
  const main = document.getElementById('main-content');
  if (!main) return [];
  const rects: DOMRect[] = [];
  const add = (rect: DOMRect) => {
    if (rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight) rects.push(rect);
  };
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (!walker.currentNode.nodeValue?.trim()) continue;
    range.selectNodeContents(walker.currentNode);
    add(range.getBoundingClientRect());
  }
  main.querySelectorAll('input, textarea, select, button').forEach((field) => {
    add(field.getBoundingClientRect());
  });
  return rects;
}

/** Efface en douceur chaque abeille du fond tant qu'elle se trouve derrière un texte à lire. */
export function useBeesAvoidText(containerRef: RefObject<HTMLElement>): void {
  useEffect(() => {
    const range = document.createRange();
    // Environnement sans mise en page (tests) : rien à éviter
    if (typeof range.getBoundingClientRect !== 'function') return;

    const check = () => {
      if (document.hidden || !containerRef.current) return;
      const texts = visibleTextRects(range);
      // Toutes les mesures d'abord, puis les changements de style
      const results = Array.from(containerRef.current.querySelectorAll('.living-bee'), (bee) => {
        const rect = bee.firstElementChild?.getBoundingClientRect() ?? bee.getBoundingClientRect();
        const hidden = texts.some(
          (text) =>
            rect.right + MARGIN_X > text.left &&
            rect.left - MARGIN_X < text.right &&
            rect.bottom + MARGIN_Y > text.top &&
            rect.top - MARGIN_Y < text.bottom,
        );
        return { bee, hidden };
      });
      for (const { bee, hidden } of results) bee.classList.toggle('living-bee-hidden', hidden);
    };

    check();
    const timer = window.setInterval(check, CHECK_INTERVAL_MS);
    window.addEventListener('scroll', check, { passive: true });
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('scroll', check);
    };
  }, [containerRef]);
}
