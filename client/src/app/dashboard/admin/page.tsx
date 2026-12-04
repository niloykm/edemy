'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Shield, ArrowUpRight, ArrowLeft } from 'lucide-react';

export default function AdminRedirectPage() {
  const adminPortalUrl = process.env.NEXT_PUBLIC_ADMIN_URL?.trim() || '';

  useEffect(() => {
    if (!adminPortalUrl) return;
    const timer = setTimeout(() => {
      window.location.assign(adminPortalUrl);
    }, 3000);
    return () => clearTimeout(timer);
  }, [adminPortalUrl]);

  return (
    <div className="flex flex-col min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-neutral-900 dark:text-neutral-100 transition-colors">
      <Navbar />
      <main className="flex-grow flex flex-col justify-center items-center p-6 text-center space-y-4">
        <div className="w-12 h-12 bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg flex items-center justify-center">
          <Shield className="w-6 h-6 text-neutral-700 dark:text-neutral-300" />
        </div>
        <h2 className="text-base font-semibold uppercase text-neutral-900 dark:text-neutral-100 tracking-wider">
          Admin Portal Moved
        </h2>
        {adminPortalUrl ? (
          <>
            <p className="text-xs text-neutral-500 max-w-sm">
              The administration workstation is hosted on a dedicated portal. Redirecting automatically...
            </p>
            <a
              href={adminPortalUrl}
              className="btn-secondary text-xs flex items-center gap-1.5 font-mono"
            >
              <span>Open Admin Portal</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </>
        ) : (
          <>
            <p className="text-xs text-neutral-500 max-w-sm">
              The standalone administration workstation is hosted separately and{' '}
              <code className="font-mono text-neutral-700 dark:text-neutral-300">
                NEXT_PUBLIC_ADMIN_URL
              </code>{' '}
              is not configured in this environment.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link href="/courses" className="btn-primary text-xs flex items-center gap-1.5">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Browse Courses</span>
              </Link>
              <Link href="/dashboard/tutor" className="btn-secondary text-xs flex items-center gap-1.5">
                <span>Instructor Dashboard</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
