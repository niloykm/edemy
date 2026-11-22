'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ArrowUpRight, Star, Layers } from 'lucide-react';

interface LearnerOutcome {
  id: string;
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
    avatar: string;
    quote: string;
  };
}

const OUTCOMES: LearnerOutcome[] = [
  {
    id: 'business-strategy',
    title: 'SaaS Financial Model & Series-A Growth Plan',
    category: 'Business & Finance',
    skills: ['Financial Modeling', 'Unit Economics', 'Pitch Strategy', 'Excel', 'Forecasting'],
    metrics: [
      { label: 'Revenue Model Accuracy', value: '36-Month Forecast' },
      { label: 'Funding Outcome', value: '$2.4M Seed Raised' },
      { label: 'Course Rating', value: '5.0 / 5.0' },
    ],
    summary: 'Built a complete three-statement financial model, cohort retention forecast, and investor-ready pitch deck as the final capstone project.',
    learner: {
      name: 'Maya Patel',
      roleBefore: 'Marketing Analyst',
      roleAfter: 'Head of Growth',
      company: 'FinFlow',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&auto=format&fit=crop&q=80',
      quote: 'The Business Strategy & Financial Modeling track gave me the confidence to own our board deck and unit economics. I was promoted to Head of Growth two months after completing my capstone.',
    },
  },
  {
    id: 'product-design',
    title: 'Complete Brand Identity & Mobile Design System',
    category: 'Design & Creative',
    skills: ['UI/UX Design', 'Figma', 'Typography', 'Design Systems', 'Prototyping'],
    metrics: [
      { label: 'Component Library', value: '64 Components' },
      { label: 'Accessibility Score', value: 'WCAG AA 100%' },
      { label: 'Portfolio Impact', value: '3 Job Offers' },
    ],
    summary: 'Designed an end-to-end mobile banking experience with user research synthesis, interactive Figma prototypes, and a documented token system.',
    learner: {
      name: 'Lucas Meyer',
      roleBefore: 'Graphic Designer',
      roleAfter: 'Lead Product Designer',
      company: 'StudioNord',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
      quote: 'Moving from static graphics to interactive product design felt overwhelming until I took the Ndemy design curriculum. The instructor critiques on my portfolio project made all the difference.',
    },
  },
  {
    id: 'data-analytics',
    title: 'Retail Demand Forecasting & Executive Dashboard',
    category: 'Data & Analytics',
    skills: ['Data Analysis', 'SQL', 'Python', 'Tableau', 'Statistics'],
    metrics: [
      { label: 'Inventory Waste Cut', value: '-28%' },
      { label: 'Dashboard Speed', value: 'Real-time KPIs' },
      { label: 'Time Saved Weekly', value: '12 hrs/week' },
    ],
    summary: 'Analyzed 500k+ retail transactions to build an automated demand-forecasting model and an interactive executive KPI dashboard.',
    learner: {
      name: 'Priya Sharma',
      roleBefore: 'Operations Coordinator',
      roleAfter: 'Senior Data Analyst',
      company: 'RetailPulse',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80',
      quote: 'I started with zero analytics background. The step-by-step lessons and downloadable datasets helped me build a real forecasting project I used directly at work.',
    },
  },
  {
    id: 'leadership-comm',
    title: 'Executive Keynote & Cross-Functional Team Playbook',
    category: 'Leadership & Communication',
    skills: ['Public Speaking', 'Storytelling', 'Team Leadership', 'Negotiation'],
    metrics: [
      { label: 'Stakeholder Buy-In', value: '96% Approval' },
      { label: 'Team Velocity', value: '+34% Delivery' },
      { label: 'Cohort Feedback', value: 'Top 5% Presenter' },
    ],
    summary: 'Crafted a persuasive executive presentation framework and an actionable onboarding playbook for scaling remote teams.',
    learner: {
      name: 'Daniel Okafor',
      roleBefore: 'Team Lead',
      roleAfter: 'Director of Operations',
      company: 'BrightPath',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&auto=format&fit=crop&q=80',
      quote: 'The live workshop feedback on my presentation delivery completely changed how I communicate with executives and lead multi-department initiatives.',
    },
  },
];

export default function ProjectShowcase() {
  const [selectedId, setSelectedId] = useState<string>('business-strategy');
  const project = OUTCOMES.find((p) => p.id === selectedId) || OUTCOMES[0];

  return (
    <section className="py-16 sm:py-20 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#09090b] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl space-y-2 mb-10">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950/80 text-sky-800 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
              Learner Outcomes & Real Projects
            </span>
            <span className="text-xs text-neutral-500 font-mono">Verified Achievements</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            What our learners actually create and achieve.
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Whether you are launching a business, switching careers, or mastering a creative craft, Ndemy courses culminate in real-world outcomes.
          </p>
        </div>

        {/* Tabbed Outcome Selector Strip */}
        <div role="tablist" aria-label="Learner outcomes" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-8">
          {OUTCOMES.map((p) => {
            const isActive = selectedId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedId(p.id)}
                className={`relative p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'border-emerald-500/80 text-neutral-900 dark:text-white'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#121215] text-neutral-600 dark:text-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="outcome-tab-active-bg"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-emerald-50/40 dark:bg-emerald-950/25 ring-1 ring-emerald-500/50 pointer-events-none"
                  />
                )}
                <div className="relative z-10 text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold">
                  {p.category}
                </div>
                <div className="relative z-10 text-xs font-semibold mt-1 line-clamp-1">{p.title}</div>
                <div className="relative z-10 text-[11px] text-neutral-500 mt-1">by {p.learner.name}</div>
              </button>
            );
          })}
        </div>

        {/* Active Outcome Detail Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#121215] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Left: Project Breakdown & Metrics */}
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6 border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-neutral-800">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    <Layers className="w-3.5 h-3.5" />
                    {project.category} • Capstone Project
                  </span>
                  <Link
                    href={`/courses?search=${encodeURIComponent(project.skills[0])}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    <span>Explore Track</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                  {project.title}
                </h3>

                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {project.summary}
                </p>

                {/* Skills Covered */}
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <span className="text-[11px] font-mono text-neutral-500">Skills Applied:</span>
                  {project.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-0.5 rounded text-[11px] font-mono bg-white dark:bg-[#18181b] border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-neutral-200 dark:border-neutral-800">
                {project.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-[11px] text-neutral-600 dark:text-neutral-400 font-mono">{m.label}</div>
                    <div className="text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100 mt-0.5 tabular-nums">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Learner Story & Career Impact */}
            <div className="lg:col-span-5 p-6 sm:p-8 bg-white dark:bg-[#0c0c0e] flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src={project.learner.avatar}
                    alt={project.learner.name}
                    className="w-12 h-12 rounded-full object-cover border border-neutral-200 dark:border-neutral-700"
                  />
                  <div>
                    <div className="font-semibold text-sm text-neutral-900 dark:text-neutral-100">
                      {project.learner.name}
                    </div>
                    <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      {project.learner.roleAfter} @ {project.learner.company}
                    </div>
                  </div>
                </div>

                <div className="px-3 py-2 rounded-md bg-neutral-50 dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 text-[11px] font-mono text-neutral-600 dark:text-neutral-400 flex items-center justify-between gap-2 flex-wrap">
                  <span>Before: {project.learner.roleBefore}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">&rarr;</span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                    {project.learner.roleAfter}
                  </span>
                </div>

                <blockquote className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed italic">
                  &ldquo;{project.learner.quote}&rdquo;
                </blockquote>
              </div>

              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-[11px] text-neutral-500 font-mono">
                <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified Graduate Review
                </span>
                <span className="flex items-center gap-0.5 text-amber-500" aria-label="5 out of 5 stars">
                  <Star className="w-3.5 h-3.5 fill-amber-500" />
                  <Star className="w-3.5 h-3.5 fill-amber-500" />
                  <Star className="w-3.5 h-3.5 fill-amber-500" />
                  <Star className="w-3.5 h-3.5 fill-amber-500" />
                  <Star className="w-3.5 h-3.5 fill-amber-500" />
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
