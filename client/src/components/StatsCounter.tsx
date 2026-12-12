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
  { name: 'Business & Finance', href: '/courses?category=Business+%26+Finance' },
  { name: 'Data & AI', href: '/courses?category=Artificial+Intelligence' },
  { name: 'Design & Creative', href: '/courses?category=Design+%26+Creative' },
  { name: 'Software & Tech', href: '/courses?category=Web+Development' },
  { name: 'Marketing & Growth', href: '/courses?category=Marketing+%26+Growth' },
  { name: 'Languages', href: '/courses?category=Languages' },
  { name: 'Science & Math', href: '/courses?category=Science+%26+Humanities' },
  { name: 'Leadership', href: '/courses?category=Personal+Growth' },
  { name: 'Photography', href: '/courses?search=Photography' },
  { name: 'Personal Growth', href: '/courses?category=Personal+Growth' },
];

export default function StatsCounter() {
  return (
    <section className="border-y border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] py-16 sm:py-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-14">
          {METRICS.map((metric, idx) => {
            const Icon = metric.icon;
            return (
              <ScrollReveal
                key={metric.label}
                delay={idx * 0.03}
                className="relative pl-5 border-l-2 border-[#1D4ED8]/75 dark:border-[#3B82F6]/75 py-1"
              >
                <div className="flex items-center gap-2 mb-1.5 text-[#1D4ED8] dark:text-[#60A5FA]">
                  <Icon className="w-4 h-4" />
                  <span className="text-xs font-medium">{metric.label}</span>
                </div>
                <div className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111318] dark:text-[#F4F5F7] tabular-nums">
                  {metric.value}
                </div>
                <div className="text-sm text-[#4B5563] dark:text-[#9CA3AF] mt-1.5 leading-relaxed">
                  {metric.detail}
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        <div className="pt-8 border-t border-[#E7E5E0] dark:border-[#242933]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <span className="text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] flex-shrink-0">
              Popular subjects &amp; disciplines
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {SUBJECT_ECOSYSTEM.map((subject) => (
                <Link
                  key={subject.name}
                  href={subject.href}
                  className="px-3 py-1.5 rounded-full border border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12] text-xs font-medium text-[#111318] dark:text-[#F4F5F7] hover:border-[#1D4ED8] dark:hover:border-[#3B82F6] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                >
                  {subject.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
