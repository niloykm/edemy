'use client';

import React from 'react';
import Link from 'next/link';
import { Users, BookOpen, Award, CheckCircle2 } from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';

interface MetricItem {
  value: string;
  label: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
}

const METRICS: MetricItem[] = [
  {
    value: '185,000+',
    label: 'Active Learners',
    detail: 'Across 140+ countries worldwide',
    icon: Users,
  },
  {
    value: '2,400+',
    label: 'Expert-Led Courses',
    detail: 'Video, audio, live classes & workshops',
    icon: BookOpen,
  },
  {
    value: '1.2M+',
    label: 'Lessons & Quizzes Completed',
    detail: 'Interactive assessments & study guides',
    icon: CheckCircle2,
  },
  {
    value: '94.2%',
    label: 'Learner Satisfaction',
    detail: 'Rated 4.9/5 across verified student reviews',
    icon: Award,
  },
];

const SUBJECT_ECOSYSTEM = [
  { name: 'Business & Finance', category: 'Strategy & Modeling', href: '/courses?category=Business+%26+Finance' },
  { name: 'Data & AI', category: 'Analytics & LLMs', href: '/courses?category=Artificial+Intelligence' },
  { name: 'Design & Creative', category: 'UI/UX & Storytelling', href: '/courses?category=Design+%26+Creative' },
  { name: 'Software & Tech', category: 'Web & Cloud', href: '/courses?category=Web+Development' },
  { name: 'Marketing & Growth', category: 'Brand & SEO', href: '/courses?category=Marketing+%26+Growth' },
  { name: 'Languages', category: 'Fluency & Writing', href: '/courses?category=Languages' },
  { name: 'Science & Math', category: 'Calculus & Physics', href: '/courses?category=Science+%26+Humanities' },
  { name: 'Leadership', category: 'Management & Speaking', href: '/courses?category=Personal+Growth' },
  { name: 'Photography', category: 'Visual Arts & Video', href: '/courses?search=Photography' },
  { name: 'Personal Growth', category: 'Focus & Habits', href: '/courses?category=Personal+Growth' },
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
              <ScrollReveal
                key={metric.label}
                delay={idx * 0.06}
                className="relative pl-5 border-l-2 border-emerald-500/80 dark:border-emerald-500/70 py-1"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-600 dark:text-neutral-400 font-semibold tabular-nums">
                    Metric 0{idx + 1}
                  </span>
                </div>
                <div className="text-3xl sm:text-4xl font-bold font-mono tracking-tight text-neutral-900 dark:text-neutral-100 tabular-nums">
                  {metric.value}
                </div>
                <div className="text-sm font-semibold text-neutral-800 dark:text-neutral-200 mt-1">
                  {metric.label}
                </div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
                  {metric.detail}
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Popular Learning Subjects Bar */}
        <div className="pt-8 border-t border-neutral-200 dark:border-neutral-800/80">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-600 dark:text-neutral-400 font-medium">
                Popular Subjects &amp; Disciplines:
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              {SUBJECT_ECOSYSTEM.map((subject) => (
                <Link
                  key={subject.name}
                  href={subject.href}
                  className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#18181b] hover:border-emerald-500/60 dark:hover:border-emerald-500/50 transition-colors"
                >
                  <span className="text-xs font-mono font-medium text-neutral-900 dark:text-neutral-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {subject.name}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 hidden sm:inline">
                    / {subject.category}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
