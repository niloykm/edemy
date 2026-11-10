'use client';

import React from 'react';
import { Users, Terminal, Rocket, Award, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface MetricItem {
  value: string;
  label: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
}

const METRICS: MetricItem[] = [
  {
    value: '14,200+',
    label: 'Active Engineers',
    detail: 'From Stripe, Google, AWS & top startups',
    icon: Users,
  },
  {
    value: '428,000+',
    label: 'Labs & Tests Run',
    detail: 'Real-time in-browser automated suites',
    icon: Terminal,
  },
  {
    value: '8,950+',
    label: 'Production Systems Shipped',
    detail: 'Verifiable capstones deployed to production',
    icon: Rocket,
  },
  {
    value: '94.6%',
    label: 'Track Completion Rate',
    detail: 'Industry benchmark: ~12% completion',
    icon: Award,
  },
];

const TECH_ECOSYSTEM = [
  { name: 'Next.js 15', category: 'App Router / RSC' },
  { name: 'TypeScript 5', category: 'Strict Type Systems' },
  { name: 'PostgreSQL', category: 'WAL & Internals' },
  { name: 'NestJS', category: 'Enterprise Backend' },
  { name: 'Docker', category: 'Containers & Sandbox' },
  { name: 'Tailwind CSS', category: 'Design Systems' },
  { name: 'Redis', category: 'Caching & Rate Limits' },
  { name: 'Go', category: 'Distributed Raft' },
  { name: 'Rust', category: 'Zero-Cost Systems' },
  { name: 'Kubernetes', category: 'Cloud Infrastructure' },
];

export default function StatsCounter() {
  return (
    <section className="border-y border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0c0c0e] py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Quantitative KPI Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-12">
          {METRICS.map((metric, idx) => {
            const Icon = metric.icon;
            return (
              <div
                key={metric.label}
                className="relative pl-5 border-l-2 border-emerald-500/80 dark:border-emerald-500/70 py-1"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-semibold">
                    Metric 0{idx + 1}
                  </span>
                </div>
                <div className="text-3xl sm:text-4xl font-bold font-mono tracking-tight text-neutral-900 dark:text-neutral-100 tabular-nums">
                  {metric.value}
                </div>
                <div className="text-sm font-semibold text-neutral-800 dark:text-neutral-200 mt-1">
                  {metric.label}
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  {metric.detail}
                </div>
              </div>
            );
          })}
        </div>

        {/* Monochromatic Tech Stack Bar */}
        <div className="pt-8 border-t border-neutral-200 dark:border-neutral-800/80">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-600 dark:text-neutral-400 font-medium">
                Production Stacks Taught & Benchmarked:
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              {TECH_ECOSYSTEM.map((tech) => (
                <div
                  key={tech.name}
                  className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#18181b] hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors"
                >
                  <span className="text-xs font-mono font-medium text-neutral-900 dark:text-neutral-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {tech.name}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-400 dark:text-neutral-500 hidden sm:inline">
                    / {tech.category}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
