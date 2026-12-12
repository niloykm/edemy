'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ArrowUpRight, Star, Layers } from 'lucide-react';
import { getInitials } from '@/lib/courseMedia';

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
    summary:
      'Built a complete three-statement financial model, cohort retention forecast, and investor-ready pitch deck as the final capstone project.',
    learner: {
      name: 'Maya Patel',
      roleBefore: 'Marketing Analyst',
      roleAfter: 'Head of Growth',
      company: 'FinFlow',
      avatar:
        'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&auto=format&fit=crop&q=80',
      quote:
        'The Business Strategy & Financial Modeling track gave me the confidence to own our board deck and unit economics. I was promoted to Head of Growth two months after completing my capstone.',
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
    summary:
      'Designed an end-to-end mobile banking experience with user research synthesis, interactive Figma prototypes, and a documented token system.',
    learner: {
      name: 'Lucas Meyer',
      roleBefore: 'Graphic Designer',
      roleAfter: 'Lead Product Designer',
      company: 'StudioNord',
      avatar:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
      quote:
        'Moving from static graphics to interactive product design felt overwhelming until I took the Ndemy design curriculum. The instructor critiques on my portfolio project made all the difference.',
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
    summary:
      'Analyzed 500k+ retail transactions to build an automated demand-forecasting model and an interactive executive KPI dashboard.',
    learner: {
      name: 'Priya Sharma',
      roleBefore: 'Operations Coordinator',
      roleAfter: 'Senior Data Analyst',
      company: 'RetailPulse',
      avatar:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80',
      quote:
        'I started with zero analytics background. The step-by-step lessons and downloadable datasets helped me build a real forecasting project I used directly at work.',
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
    summary:
      'Crafted a persuasive executive presentation framework and an actionable onboarding playbook for scaling remote teams.',
    learner: {
      name: 'Daniel Okafor',
      roleBefore: 'Team Lead',
      roleAfter: 'Director of Operations',
      company: 'BrightPath',
      avatar:
        'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&auto=format&fit=crop&q=80',
      quote:
        'The live workshop feedback on my presentation delivery completely changed how I communicate with executives and lead multi-department initiatives.',
    },
  },
];

export default function ProjectShowcase() {
  const [selectedId, setSelectedId] = useState<string>('business-strategy');
  const [avatarFailed, setAvatarFailed] = useState<Record<string, boolean>>({});
  const project = OUTCOMES.find((p) => p.id === selectedId) || OUTCOMES[0];

  return (
    <section className="py-20 sm:py-28 border-b border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-[65ch] space-y-3 mb-12">
          <span className="inline-block text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
            Learner outcomes &amp; capstones
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111318] dark:text-[#F4F5F7]">
            What our learners actually create and achieve.
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#9CA3AF] leading-[1.65]">
            Whether you are launching a business, switching careers, or mastering a creative craft,
            Ndemy courses culminate in real-world outcomes.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Learner outcomes"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-10"
        >
          {OUTCOMES.map((p) => {
            const isActive = selectedId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedId(p.id)}
                className={`relative p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#1D4ED8] dark:border-[#3B82F6] text-[#111318] dark:text-[#F4F5F7]'
                    : 'border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] text-[#4B5563] dark:text-[#9CA3AF] hover:border-[#C7C3BA] dark:hover:border-[#3E4656]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="outcome-tab-active-bg"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-white dark:bg-[#14171D] ring-1 ring-[#1D4ED8] dark:ring-[#3B82F6] pointer-events-none"
                  />
                )}
                <div className="relative z-10 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                  {p.category}
                </div>
                <div className="relative z-10 font-display text-sm font-semibold mt-1 line-clamp-1">
                  {p.title}
                </div>
                <div className="relative z-10 text-xs text-[#6B7280] mt-1">by {p.learner.name}</div>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="rounded-2xl border border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6 border-b lg:border-b-0 lg:border-r border-[#E7E5E0] dark:border-[#242933]">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#059669] dark:text-[#10B981]">
                    <Layers className="w-3.5 h-3.5" />
                    {project.category} • Capstone project
                  </span>
                  <Link
                    href={`/courses?search=${encodeURIComponent(project.skills[0])}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline"
                  >
                    <span>Explore track</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111318] dark:text-[#F4F5F7]">
                  {project.title}
                </h3>

                <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-[1.65] max-w-[62ch]">
                  {project.summary}
                </p>

                <div className="flex items-center gap-2 flex-wrap pt-1">
                  {project.skills.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-full text-xs bg-[#FAF9F6] dark:bg-[#0D0F12] border border-[#E7E5E0] dark:border-[#242933] text-[#4B5563] dark:text-[#9CA3AF]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#E7E5E0] dark:border-[#242933]">
                {project.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-xs text-[#6B7280]">{m.label}</div>
                    <div className="text-base font-bold text-[#111318] dark:text-[#F4F5F7] mt-0.5 tabular-nums">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 bg-[#FAF9F6]/60 dark:bg-[#0D0F12]/50 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-center gap-3.5">
                  {project.learner.avatar && !avatarFailed[project.id] ? (
                    <img
                      src={project.learner.avatar}
                      alt={project.learner.name}
                      onError={() =>
                        setAvatarFailed((prev) => ({ ...prev, [project.id]: true }))
                      }
                      className="w-12 h-12 rounded-full object-cover border border-[#E7E5E0] dark:border-[#242933]"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#EFF6FF] dark:bg-[#1D4ED8]/25 text-[#1D4ED8] dark:text-[#93C5FD] flex items-center justify-center text-xs font-semibold">
                      {getInitials(project.learner.name)}
                    </div>
                  )}
                  <div>
                    <div className="font-semibold text-sm text-[#111318] dark:text-[#F4F5F7]">
                      {project.learner.name}
                    </div>
                    <div className="text-xs text-[#059669] dark:text-[#10B981] font-medium">
                      {project.learner.roleAfter} @ {project.learner.company}
                    </div>
                  </div>
                </div>

                <div className="px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] text-xs text-[#4B5563] dark:text-[#9CA3AF] flex items-center justify-between gap-2 flex-wrap">
                  <span>Before: {project.learner.roleBefore}</span>
                  <span className="text-[#1D4ED8] dark:text-[#60A5FA] font-bold">&rarr;</span>
                  <span className="font-semibold text-[#111318] dark:text-[#F4F5F7]">
                    {project.learner.roleAfter}
                  </span>
                </div>

                <blockquote className="text-sm text-[#111318] dark:text-[#F4F5F7] leading-[1.68]">
                  &ldquo;{project.learner.quote}&rdquo;
                </blockquote>
              </div>

              <div className="pt-4 border-t border-[#E7E5E0] dark:border-[#242933] flex items-center justify-between text-xs text-[#6B7280]">
                <span className="flex items-center gap-1.5 text-[#059669] dark:text-[#10B981] font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Verified graduate review
                </span>
                <span
                  className="flex items-center gap-0.5 text-amber-500"
                  aria-label="5 out of 5 stars"
                >
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
