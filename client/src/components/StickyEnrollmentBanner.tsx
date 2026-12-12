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
      if (window.scrollY > 420) {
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
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="fixed bottom-0 left-0 right-0 z-40 p-3 sm:p-4 bg-white/95 dark:bg-[#14171D]/95 backdrop-blur-md border-t border-[#E7E5E0] dark:border-[#242933] shadow-lg"
        >
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="w-9 h-9 rounded-full bg-[#EFF6FF] dark:bg-[#1D4ED8]/20 hidden md:flex items-center justify-center text-[#1D4ED8] dark:text-[#60A5FA] flex-shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold tracking-tight text-[#111318] dark:text-[#F4F5F7]">
                  Ready to learn something new? Start Lesson 1 for free.
                </div>
                <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] hidden sm:block mt-0.5">
                  No credit card required • Video lessons, study guides &amp; interactive quizzes.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-shrink-0 w-full sm:w-auto justify-center">
              {onStartFreeLesson ? (
                <button
                  type="button"
                  onClick={onStartFreeLesson}
                  className="btn-primary flex-1 sm:flex-none text-xs px-4 py-2"
                >
                  Start free lesson 1
                </button>
              ) : (
                <Link
                  href="/courses/business-strategy-financial-modeling"
                  className="btn-primary flex-1 sm:flex-none text-xs px-4 py-2"
                >
                  Start free lesson 1
                </Link>
              )}
              <Link href="/courses" className="btn-secondary flex-1 sm:flex-none text-xs px-3.5 py-2">
                Browse courses
              </Link>
              <button
                type="button"
                onClick={handleDismiss}
                className="p-2 rounded-lg text-[#6B7280] hover:text-[#111318] dark:hover:text-[#F4F5F7] hover:bg-[#F3F1EC] dark:hover:bg-[#1D212B] transition-colors cursor-pointer"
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
