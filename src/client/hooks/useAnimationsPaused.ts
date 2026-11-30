import { useState } from 'react';

const STORAGE_KEY = 'rdb-animations-paused';

function readPaused(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false; // stockage bloqué par le navigateur
  }
}

/** Pause des animations décoratives, mémorisée dans le navigateur du visiteur. */
export function useAnimationsPaused() {
  const [paused, setPaused] = useState(readPaused);

  const toggle = () => {
    const next = !paused;
    setPaused(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    } catch {
      // Le choix vaut alors pour cette visite seulement
    }
  };

  return { paused, toggle };
}
