'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play } from 'lucide-react';
import { EDITORIAL_EASE, useSafeReducedMotion } from '@/lib/motion';

export default function StickyEnrollmentBanner({
  onStartFreeLesson,
}: {
  onStartFreeLesson?: () => void;
}) {
  const reducedMotion = useSafeReducedMotion();
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (isDismissed) return;
      if (window.scrollY > 480) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isDismissed]);

  const handleDismiss = () => {
    setIsDismissed(true);
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && !isDismissed && (
        <motion.div
          role="region"
          aria-label="Free lesson quick start"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.2, ease: EDITORIAL_EASE }}
          className="fixed bottom-0 left-0 right-0 z-40 px-4 py-3 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)]"
        >
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6">
            <div className="flex items-center gap-3 text-center sm:text-left min-w-0">
              <span
                aria-hidden="true"
                className="hidden md:inline-block w-2 h-2 bg-[var(--accent)] flex-shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-medium tracking-[-0.01em] text-[var(--text-primary)] truncate">
                  Ready to begin? Preview lesson 01 free of charge.
                </div>
                <p className="font-mono text-[11px] text-[var(--text-muted)] hidden sm:block">
                  No card required · video, workbooks &amp; knowledge checks
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto justify-center">
              {onStartFreeLesson ? (
                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  onClick={onStartFreeLesson}
                  className="btn-primary flex-1 sm:flex-none min-h-[44px] text-xs px-4"
                >
                  <Play className="w-3.5 h-3.5 fill-current flex-shrink-0" />
                  <span>Start lesson 01</span>
                </motion.button>
              ) : (
                <motion.div
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  className="flex-1 sm:flex-none"
                >
                  <Link
                    href="/courses/business-strategy-financial-modeling"
                    className="btn-primary w-full min-h-[44px] text-xs px-4"
                  >
                    Start lesson 01
                  </Link>
                </motion.div>
              )}
              <motion.div
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                className="flex-1 sm:flex-none"
              >
                <Link
                  href="/courses"
                  className="btn-secondary w-full min-h-[44px] text-xs px-3.5"
                >
                  Browse index
                </Link>
              </motion.div>
              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                onClick={handleDismiss}
                className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer flex-shrink-0"
                aria-label="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
