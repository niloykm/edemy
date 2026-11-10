'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

export default function StickyEnrollmentBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show banner after slight scroll or delay for natural UX
    const handleScroll = () => {
      if (window.scrollY > 350) {
        setIsVisible(true);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 p-3 sm:p-4 bg-neutral-900/95 dark:bg-[#121215]/95 backdrop-blur-md border-t border-neutral-700/80 dark:border-neutral-800 text-white shadow-2xl transition-all duration-200">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 hidden md:flex items-center justify-center text-emerald-400 flex-shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs sm:text-sm font-semibold tracking-tight text-white flex items-center justify-center sm:justify-start gap-2">
              <span>Ready to ship production code? Start with Module 1 for free.</span>
              <span className="hidden lg:inline text-[10px] font-mono uppercase px-1.5 py-0.2 rounded bg-emerald-500 text-neutral-950 font-bold">
                Zero Risk
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 hidden sm:block mt-0.5">
              No credit card required • Instant access to in-browser labs & RFC blueprints.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-shrink-0 w-full sm:w-auto justify-center">
          <Link
            href="/courses"
            className="flex-1 sm:flex-none text-center px-3.5 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-semibold font-mono transition-colors shadow-xs"
          >
            Start Free Lesson 1
          </Link>
          <Link
            href="/courses"
            className="flex-1 sm:flex-none text-center px-3 py-2 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium transition-colors border border-neutral-700"
          >
            Browse Tracks
          </Link>
          <button
            onClick={() => setIsVisible(false)}
            className="p-2 text-neutral-400 hover:text-white transition-colors"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
