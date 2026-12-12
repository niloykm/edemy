'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, CheckCircle2, CloudOff, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function BackendStatusBanner() {
  const { backendStatus, backendMessage, isRetryingConnection, retryConnection } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [restoredNotice, setRestoredNotice] = useState(false);
  const previousStatusRef = useRef(backendStatus);

  useEffect(() => {
    const prev = previousStatusRef.current;
    previousStatusRef.current = backendStatus;

    if (
      (prev === 'paused' || prev === 'offline') &&
      backendStatus === 'connected'
    ) {
      setDismissed(false);
      setRestoredNotice(true);
      const timer = setTimeout(() => setRestoredNotice(false), 4000);
      return () => clearTimeout(timer);
    }

    if (backendStatus === 'paused' || backendStatus === 'offline') {
      setDismissed(false);
    }
  }, [backendStatus]);

  const showDegraded =
    (backendStatus === 'paused' || backendStatus === 'offline') && !dismissed;

  if (!showDegraded && !restoredNotice) {
    return null;
  }

  return (
    <AnimatePresence>
      {(showDegraded || restoredNotice) && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          className="pt-16"
        >
          <div
            className={`border-b transition-colors ${
              restoredNotice
                ? 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
                : 'bg-[#FFFBEB] dark:bg-[#1C170D] border-[#FDE68A] dark:border-[#78350F]/60 text-[#78350F] dark:text-[#FCD34D]'
            }`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs sm:text-[13px]">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                {restoredNotice ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5 sm:mt-0" />
                ) : (
                  <CloudOff className="w-4 h-4 text-amber-700 dark:text-amber-400 flex-shrink-0 mt-0.5 sm:mt-0" />
                )}
                <p className="leading-snug font-medium">
                  {restoredNotice
                    ? 'Live backend connection restored. Course catalog is up to date.'
                    : backendMessage ||
                      'Live backend service appears paused or waking up. Showing local catalog & interactive preview.'}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
                {!restoredNotice && (
                  <button
                    type="button"
                    onClick={() => retryConnection()}
                    disabled={isRetryingConnection}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#14171D] border border-amber-300 dark:border-amber-700/60 text-amber-950 dark:text-amber-200 text-xs font-semibold hover:bg-amber-50 dark:hover:bg-[#1D212B] active:scale-[0.98] transition-transform transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isRetryingConnection ? 'animate-spin' : ''}`}
                    />
                    <span>{isRetryingConnection ? 'Checking...' : 'Retry connection'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setDismissed(true);
                    setRestoredNotice(false);
                  }}
                  aria-label="Dismiss status notice"
                  className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
