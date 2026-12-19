'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { EDITORIAL_EASE, useSafeReducedMotion } from '@/lib/motion';

export interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
  amount?: 'some' | 'all' | number;
}

type RevealState = 'ssr' | 'hidden' | 'visible';

export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
  y = 16,
  once = true,
  amount = 'some',
}: ScrollRevealProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSafeReducedMotion();
  const isInView = useInView(outerRef, { once, amount });
  const [revealState, setRevealState] = useState<RevealState>('ssr');

  useEffect(() => {
    if (reducedMotion) {
      setRevealState('visible');
      return;
    }

    const el = outerRef.current;
    if (!el) {
      setRevealState('visible');
      return;
    }

    const checkViewportTop = () => {
      const rect = el.getBoundingClientRect();
      return rect.top <= window.innerHeight + 60;
    };

    if (checkViewportTop()) {
      setRevealState('visible');
      return;
    }

    setRevealState((prev) => (prev === 'visible' ? 'visible' : 'hidden'));

    const onScrollOrResize = () => {
      if (checkViewportTop()) {
        setRevealState('visible');
        window.removeEventListener('scroll', onScrollOrResize);
        window.removeEventListener('resize', onScrollOrResize);
      }
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (isInView || reducedMotion) {
      setRevealState('visible');
    }
  }, [isInView, reducedMotion]);

  const isHidden = revealState === 'hidden' && !reducedMotion;

  return (
    <div ref={outerRef} className={className}>
      <motion.div
        initial={false}
        animate={isHidden ? { opacity: 0, y } : { opacity: 1, y: 0 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 0.38, delay, ease: EDITORIAL_EASE }
        }
      >
        {children}
      </motion.div>
    </div>
  );
}

export { ScrollReveal as Reveal };
