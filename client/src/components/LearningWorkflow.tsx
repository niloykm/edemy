'use client';

import React from 'react';
import { BookOpen, Sparkles, Award, Check } from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';

const STEPS = [
  {
    step: '01',
    title: 'Structured Video & Visual Lessons',
    tagline: 'Clear concepts from world-class instructors',
    description: 'Learn through concise HD video lectures, visual concept maps, audio deep-dives, and downloadable PDF study guides.',
    icon: BookOpen,
    badge: 'Step 01: Learn the Foundations',
    features: [
      'Bite-sized HD video & audio lessons',
      'Downloadable PDF workbooks & cheat sheets',
      'Visual diagrams for complex topics',
    ],
    mockUI: {
      type: 'guide',
      header: 'Lesson 01 // Visual Concept Map & Notes',
      lines: [
        'Format: HD Video (14m) + Audio Summary',
        'Included: Study_Workbook_Module_01.pdf',
        'Progress: Saved automatically across devices',
      ],
    },
  },
  {
    step: '02',
    title: 'Interactive Quizzes & Guided Practice',
    tagline: 'Active recall that makes knowledge stick',
    description: 'Reinforce every lesson with instant-feedback quizzes, real-world case studies, and hands-on exercises tailored to your subject.',
    icon: Sparkles,
    badge: 'Step 02: Practice & Apply',
    features: [
      'Instant knowledge checks after every module',
      'Real-world case studies & downloadable templates',
      'Self-paced practice with guided solutions',
    ],
    mockUI: {
      type: 'quiz',
      header: 'knowledge-check // module-02-review',
      lines: [
        'Question 1: Core Principle Identification [PASS]',
        'Question 2: Real-World Scenario Analysis [PASS]',
        'Question 3: Practical Application Exercise [PASS]',
        'Score: 100% — Ready for next module',
      ],
    },
  },
  {
    step: '03',
    title: 'Live Classes, Projects & Certificates',
    tagline: 'Verifiable proof of what you mastered',
    description: 'Join live Q&A sessions, complete portfolio-worthy projects with instructor feedback, and earn verified certificates for your resume.',
    icon: Award,
    badge: 'Step 03: Earn & Showcase',
    features: [
      'Live online classes & in-person workshops',
      'Direct instructor & peer feedback',
      'Verified LinkedIn-ready completion certificates',
    ],
    mockUI: {
      type: 'cert',
      header: 'Credential // Verified Course Certificate',
      lines: [
        'Status: Completed 100% of Curriculum',
        'Capstone Project: Reviewed & Approved',
        'Certificate ID: NDEMY-2026-8841 [VERIFIED]',
      ],
    },
  },
];

export default function LearningWorkflow() {
  return (
    <section className="py-16 sm:py-20 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0c0c0e] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl space-y-3 mb-14">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
              The Ndemy Learning Method
            </span>
            <span className="text-xs text-neutral-500 font-mono">3-Step Learning Loop</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            How learners turn curiosity into real mastery.
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Passive watching fades fast. Ndemy combines crystal-clear instruction, active recall quizzes, and real-world projects so every skill stays with you.
          </p>
        </div>

        {/* 3 Step Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ScrollReveal
                key={item.step}
                delay={idx * 0.06}
                className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121215] p-6 flex flex-col justify-between space-y-6 hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors"
              >
                <div className="space-y-4">
                  {/* Step Badge & Icon */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-neutral-400 dark:text-neutral-500">
                      PHASE {item.step}
                    </span>
                    <div className="w-8 h-8 rounded-md bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-800 dark:text-neutral-200">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                      {item.title}
                    </h3>
                    <p className="text-xs font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {item.tagline}
                    </p>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed mt-2.5">
                      {item.description}
                    </p>
                  </div>

                  {/* Bullet points */}
                  <ul className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800/80 text-xs text-neutral-600 dark:text-neutral-400">
                    {item.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Mock Visual Preview inside Card */}
                <div className="rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#09090b] p-3 text-[11px] font-mono space-y-1.5 overflow-x-auto">
                  <div className="text-[10px] text-neutral-500 pb-1 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2">
                    <span className="truncate">{item.mockUI.header}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                  </div>
                  <div className="space-y-1 text-neutral-600 dark:text-neutral-400 pt-1">
                    {item.mockUI.lines.map((l, li) => (
                      <div
                        key={li}
                        className={`break-words ${
                          l.includes('PASS') || l.includes('VERIFIED') || l.includes('Score: 100%') || l.includes('Progress:')
                            ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                            : ''
                        }`}
                      >
                        {l}
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
