'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ArrowUpRight, Star } from 'lucide-react';
import { getInitials } from '@/lib/courseMedia';
import {
  EDITORIAL_EASE,
  GLIDE_SPRING,
  useSafeReducedMotion,
} from '@/lib/motion';

interface LearnerOutcome {
  id: string;
  code: string;
  shortTab: string;
  title: string;
  category: string;
  skills: string[];
  metrics: { label: string; value: string }[];
  summary: string;
  learner: {
    name: string;
    roleBefore: string;
    roleAfter: string;
    company: string;
    quote: string;
  };
}

const OUTCOMES: LearnerOutcome[] = [
  {
    id: 'business-strategy',
    code: 'ND-101',
    shortTab: 'Business',
    title: 'SaaS Financial Model & Series-A Growth Plan',
    category: 'Business & Finance',
    skills: ['Financial Modeling', 'Unit Economics', 'Pitch Strategy', 'Forecasting'],
    metrics: [
      { label: 'Model Horizon', value: '36 Months' },
      { label: 'Capital Raised', value: '$2.4M Seed' },
      { label: 'Track Rating', value: '5.0 / 5.0' },
    ],
    summary:
      'Built a complete three-statement financial model, cohort retention forecast, and investor-ready narrative deck as the final capstone monograph.',
    learner: {
      name: 'Maya Patel',
      roleBefore: 'Marketing Analyst',
      roleAfter: 'Head of Growth',
      company: 'FinFlow',
      quote:
        'The Business Strategy & Financial Modeling track gave me the clarity to own our board deck and unit economics. I moved into Head of Growth two months after completing my capstone.',
    },
  },
  {
    id: 'product-design',
    code: 'ND-204',
    shortTab: 'Design',
    title: 'Complete Brand Identity & Mobile Design System',
    category: 'Design & Creative',
    skills: ['UI/UX Design', 'Figma', 'Typography', 'Design Systems'],
    metrics: [
      { label: 'Component Library', value: '64 Specs' },
      { label: 'Accessibility', value: 'WCAG AA' },
      { label: 'Offers Received', value: '03 Offers' },
    ],
    summary:
      'Designed an end-to-end mobile banking interface with user research synthesis, interactive prototypes, and a documented dual-theme token specification.',
    learner: {
      name: 'Lucas Meyer',
      roleBefore: 'Graphic Designer',
      roleAfter: 'Lead Product Designer',
      company: 'StudioNord',
      quote:
        'Shifting from static graphics to interactive product systems felt daunting until the Ndemy design curriculum. The studio critiques on my case study changed my trajectory.',
    },
  },
  {
    id: 'data-analytics',
    code: 'ND-307',
    shortTab: 'Data & AI',
    title: 'Retail Demand Forecasting & Executive Dashboard',
    category: 'Data & Analytics',
    skills: ['Data Analysis', 'SQL', 'Python', 'Statistics'],
    metrics: [
      { label: 'Waste Reduced', value: '-28%' },
      { label: 'Rows Analyzed', value: '500K+' },
      { label: 'Time Saved', value: '12h / wk' },
    ],
    summary:
      'Analyzed over 500k retail transactions to build an automated demand-forecasting pipeline and an executive KPI ledger used in weekly planning.',
    learner: {
      name: 'Priya Sharma',
      roleBefore: 'Operations Coordinator',
      roleAfter: 'Senior Data Analyst',
      company: 'RetailPulse',
      quote:
        'I arrived with zero analytics background. The structured lessons and downloadable datasets helped me ship a live forecasting tool my leadership team still uses every week.',
    },
  },
  {
    id: 'leadership-comm',
    code: 'ND-102',
    shortTab: 'Leadership',
    title: 'Executive Keynote & Cross-Functional Team Playbook',
    category: 'Leadership & Communication',
    skills: ['Public Speaking', 'Storytelling', 'Team Leadership', 'Negotiation'],
    metrics: [
      { label: 'Stakeholder Buy-In', value: '96%' },
      { label: 'Team Delivery', value: '+34%' },
      { label: 'Cohort Rank', value: 'Top 5%' },
    ],
    summary:
      'Crafted a concise executive briefing framework and an actionable onboarding playbook for distributed cross-functional engineering teams.',
    learner: {
      name: 'Daniel Okafor',
      roleBefore: 'Team Lead',
      roleAfter: 'Director of Operations',
      company: 'BrightPath',
      quote:
        'Live workshop feedback on my delivery reshaped how I communicate with executives and align multi-department initiatives under tight deadlines.',
    },
  },
];

export default function ProjectShowcase() {
  const reducedMotion = useSafeReducedMotion();
  const [selectedId, setSelectedId] = useState<string>('business-strategy');
  const project = OUTCOMES.find((p) => p.id === selectedId) || OUTCOMES[0];

  return (
    <section
      id="outcomes"
      className="py-20 sm:py-24 lg:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-[65ch]">
            <span className="font-mono text-xs tabular-nums text-[var(--accent)] font-medium block">
              05 / Learner outcomes
            </span>
            <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.85rem)] font-medium tracking-[-0.025em] leading-[1.1] text-[var(--text-primary)]">
              What serious learners build and achieve.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-[1.65]">
              Every track finishes with a tangible piece of work reviewed against clear standards.
            </p>
          </div>
        </div>

        {/* Hairline Discipline Filter Tabs */}
        <div
          role="tablist"
          aria-label="Learner outcome disciplines"
          className="grid grid-cols-2 lg:grid-cols-4 border border-[var(--border-subtle)] rounded-[6px] bg-[var(--bg-surface)] divide-y lg:divide-y-0 divide-x divide-[var(--border-subtle)] overflow-hidden mb-8"
        >
          {OUTCOMES.map((p) => {
            const isActive = selectedId === p.id;
            return (
              <motion.button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                whileTap={reducedMotion ? undefined : { scale: 0.99 }}
                onClick={() => setSelectedId(p.id)}
                className={`relative min-h-[68px] p-4 text-left flex flex-col justify-between gap-1.5 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="outcome-tab-active"
                    transition={reducedMotion ? { duration: 0 } : GLIDE_SPRING}
                    aria-hidden="true"
                    className="absolute inset-0 bg-[var(--bg-surface-subtle)] border-b-2 border-b-[var(--accent)] pointer-events-none"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[11px] sm:text-xs tabular-nums">
                  <span className={isActive ? 'text-[var(--accent)] font-semibold' : ''}>
                    {p.shortTab}
                  </span>
                  <span className="text-[var(--text-muted)]">{p.code}</span>
                </div>
                <div className="relative z-10 font-display text-sm font-medium line-clamp-1">
                  {p.learner.name}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Editorial Split Outcome Sheet */}
        <AnimatePresence mode="wait">
          <motion.article
            key={project.id}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.22,
              ease: EDITORIAL_EASE,
            }}
            className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Left: Capstone Brief & Metrics */}
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-7 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)]">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4 flex-wrap pb-3 border-b border-[var(--border-subtle)]">
                  <span className="font-mono text-xs tabular-nums text-[var(--signal)] font-medium">
                    {project.category} · {project.code}
                  </span>
                  <Link
                    href={`/courses?search=${encodeURIComponent(project.skills[0])}`}
                    className="inline-flex items-center gap-1 min-h-[44px] -my-2 px-1 text-xs font-semibold text-[var(--accent)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <span>Explore track</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <h3 className="font-display text-2xl sm:text-[28px] font-medium tracking-[-0.02em] leading-[1.18] text-[var(--text-primary)]">
                  {project.title}
                </h3>

                <p className="text-sm sm:text-[15px] text-[var(--text-muted)] leading-[1.65] max-w-[60ch]">
                  {project.summary}
                </p>

                <div className="flex items-center gap-2 flex-wrap pt-1">
                  {project.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-mono text-[11px] sm:text-xs text-[var(--text-muted)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6 border-t border-[var(--border-subtle)]">
                {project.metrics.map((m) => (
                  <div key={m.label} className="space-y-1">
                    <div className="font-mono text-xs text-[var(--text-muted)]">{m.label}</div>
                    <div className="font-display text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Editorial Pull-Quote & Typographic Monogram */}
            <div className="lg:col-span-5 p-6 sm:p-8 bg-[var(--bg-canvas)] flex flex-col justify-between gap-7">
              <div className="space-y-6">
                <blockquote className="font-display italic text-lg sm:text-[21px] leading-[1.5] tracking-[-0.01em] text-[var(--text-primary)]">
                  &ldquo;{project.learner.quote}&rdquo;
                </blockquote>

                <div className="flex items-center gap-3.5 pt-2">
                  <div className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent)] font-mono text-xs font-semibold flex items-center justify-center flex-shrink-0">
                    {getInitials(project.learner.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {project.learner.name}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] truncate">
                      {project.learner.roleAfter} · {project.learner.company}
                    </div>
                  </div>
                </div>

                <div className="py-2.5 px-3.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono text-xs text-[var(--text-muted)] flex items-center justify-between gap-2 flex-wrap">
                  <span>{project.learner.roleBefore}</span>
                  <span aria-hidden="true" className="text-[var(--accent)] font-semibold">
                    &rarr;
                  </span>
                  <span className="text-[var(--text-primary)] font-medium">
                    {project.learner.roleAfter}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between font-mono text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5 text-[var(--signal)] font-medium">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.25} />
                  Verified graduate
                </span>
                <span
                  className="inline-flex items-center gap-0.5 text-[var(--accent)]"
                  aria-label="5 out of 5 stars"
                >
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </span>
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  );
}
