'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';

export default function StickyEnrollmentBanner({
  onStartFreeLesson,
}: {
  onStartFreeLesson?: () => void;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (isDismissed) return;
      if (window.scrollY > 380) {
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
          initial={{ y: 32, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 32, opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-0 left-0 right-0 z-40 p-3 sm:p-4 bg-neutral-900/95 dark:bg-[#121215]/95 backdrop-blur-md border-t border-neutral-700/80 dark:border-neutral-800 text-white shadow-2xl"
        >
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 hidden md:flex items-center justify-center text-emerald-400 flex-shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-semibold tracking-tight text-white flex items-center justify-center sm:justify-start gap-2">
                  <span>Ready to learn something new? Start Lesson 1 for free.</span>
                  <span className="hidden lg:inline text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-500 text-neutral-950 font-bold">
                    Free Preview
                  </span>
                </div>
                <p className="text-[11px] text-neutral-400 hidden sm:block mt-0.5">
                  No credit card required • Video lessons, study guides &amp; interactive quizzes.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto justify-center">
              {onStartFreeLesson ? (
                <button
                  type="button"
                  onClick={onStartFreeLesson}
                  className="flex-1 sm:flex-none text-center px-3.5 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-semibold font-mono transition-colors shadow-xs cursor-pointer"
                >
                  Start Free Lesson 1
                </button>
              ) : (
                <Link
                  href="/courses/business-strategy-financial-modeling"
                  className="flex-1 sm:flex-none text-center px-3.5 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-semibold font-mono transition-colors shadow-xs"
                >
                  Start Free Lesson 1
                </Link>
              )}
              <Link
                href="/courses"
                className="flex-1 sm:flex-none text-center px-3 py-2 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium transition-colors border border-neutral-700"
              >
                Browse Courses
              </Link>
              <button
                type="button"
                onClick={handleDismiss}
                className="p-2 rounded text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
                aria-label="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
