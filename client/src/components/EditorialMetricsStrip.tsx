'use client';

import React from 'react';
import ScrollReveal from '@/components/ScrollReveal';

interface MetricRow {
  index: string;
  value: string;
  label: string;
  detail: string;
}

const METRICS: MetricRow[] = [
  {
    index: '01',
    value: '185,000+',
    label: 'Active learners',
    detail: 'Across 140+ countries',
  },
  {
    index: '02',
    value: '2,400+',
    label: 'Structured courses',
    detail: 'Video, audio & live cohorts',
  },
  {
    index: '03',
    value: '1.2M+',
    label: 'Completed checks',
    detail: 'Quizzes, memos & rubrics',
  },
  {
    index: '04',
    value: '94.2%',
    label: 'Learner rating',
    detail: '4.9/5 verified reviews',
  },
];

const INSTITUTIONS = [
  'Google',
  'Spotify',
  'Shopify',
  'Deloitte',
  'Airbnb',
  'Microsoft',
  'Adobe',
  'Stripe',
];

export default function EditorialMetricsStrip() {
  return (
    <section
      aria-label="Platform metrics"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]">
            {METRICS.map((item) => (
              <div
                key={item.index}
                className="py-6 sm:py-7 sm:px-6 first:sm:pl-0 last:sm:pr-0 lg:px-7 first:lg:pl-0 last:lg:pr-0 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                    {item.index}
                  </span>
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {item.label}
                  </span>
                </div>
                <div className="font-display text-3xl sm:text-[34px] leading-none font-medium tracking-[-0.025em] text-[var(--text-primary)] tabular-nums">
                  {item.value}
                </div>
                <p className="text-xs sm:text-[13px] text-[var(--text-muted)]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </ScrollReveal>

        <div className="border-t border-[var(--border-subtle)] py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <span className="font-mono text-[11px] sm:text-xs text-[var(--text-muted)] whitespace-nowrap">
            Alumni &amp; teams learning at
          </span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-[13px] font-display font-medium tracking-[-0.01em] text-[var(--text-muted)]">
            {INSTITUTIONS.map((org) => (
              <span key={org}>{org}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
