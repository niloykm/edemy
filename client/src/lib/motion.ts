'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export const EDITORIAL_EASE = [0.23, 1, 0.32, 1] as const;

export const GLIDE_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
};

export const SCROLL_SPRING = {
  stiffness: 300,
  damping: 30,
  restDelta: 0.001,
};

/**
 * Hydration-safe reduced motion hook.
 * Always returns `false` on SSR and during initial client hydration
 * to prevent React hydration mismatch #418, then tracks `useReducedMotion()`.
 */
export function useSafeReducedMotion(): boolean {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted ? Boolean(prefersReduced) : false;
}
