'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { Check } from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';
import { SCROLL_SPRING, useSafeReducedMotion } from '@/lib/motion';

const STAGES = [
  {
    step: '01',
    label: 'Study',
    title: 'Structured Video & Visual Lessons',
    tagline: 'Clear concepts from practicing instructors',
    description:
      'Learn through concise HD video lectures, visual concept maps, audio deep-dives, and downloadable PDF study guides built for deep retention.',
    features: [
      'Bite-sized HD video & audio monographs',
      'Downloadable PDF workbooks & cheat sheets',
      'Architectural diagrams for complex systems',
    ],
    deliverable: 'Study_Workbook_Module_01.pdf',
  },
  {
    step: '02',
    label: 'Recall',
    title: 'Interactive Quizzes & Guided Practice',
    tagline: 'Active recall that keeps knowledge durable',
    description:
      'Reinforce every lecture with instant-feedback knowledge checks, real-world case studies, and structured exercises tailored to your discipline.',
    features: [
      'Module knowledge checks with worked solutions',
      'Real-world case memos & forecasting templates',
      'Self-paced practice tied to clear rubrics',
    ],
    deliverable: 'Module_02_Knowledge_Check',
  },
  {
    step: '03',
    label: 'Certify',
    title: 'Live Cohorts, Capstones & Certificates',
    tagline: 'Verifiable proof of what you mastered',
    description:
      'Join live Q&A sessions, ship portfolio-ready capstone deliverables with instructor critiques, and earn verified completion credentials.',
    features: [
      'Live online classes & in-person workshops',
      'Direct instructor & peer studio feedback',
      'Verified certificates for portfolios & resumes',
    ],
    deliverable: 'Verified_Monograph_Certificate',
  },
];

export default function LearningWorkflow() {
  const railRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSafeReducedMotion();

  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ['start 78%', 'end 60%'],
  });
  const smoothScroll = useSpring(scrollYProgress, SCROLL_SPRING);
  const spineScaleY = useTransform(smoothScroll, [0, 1], [0.06, 1]);

  return (
    <section
      id="method"
      className="py-20 sm:py-24 lg:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky Editorial Left Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <span className="font-mono text-xs tabular-nums text-[var(--accent)] font-medium block">
              04 / Mastery rail
            </span>
            <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.65rem)] font-medium tracking-[-0.025em] leading-[1.1] text-[var(--text-primary)]">
              How curiosity becomes durable mastery.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-[1.65] max-w-[40ch]">
              Passive watching fades quickly. Ndemy pairs disciplined instruction, active recall
              checks, and reviewed capstones along a single structured track.
            </p>
            <div className="pt-4 border-t border-[var(--border-subtle)] font-mono text-xs tabular-nums text-[var(--text-muted)]">
              03 stages · Study · Recall · Certify
            </div>
          </div>

          {/* Right Asymmetric Hairline Ledger with Scroll-Drawn Spine */}
          <div ref={railRef} className="lg:col-span-8 relative pl-8 sm:pl-10">
            {/* Static background spine */}
            <div
              aria-hidden="true"
              className="absolute left-[9px] top-3 bottom-3 w-[2px] bg-[var(--border-subtle)]"
            />
            {/* Scroll-drawn active progress spine */}
            <motion.div
              aria-hidden="true"
              data-testid="mastery-rail-spine"
              style={{ scaleY: reducedMotion ? 1 : spineScaleY }}
              className="absolute left-[9px] top-3 bottom-3 w-[2px] bg-[var(--accent)] origin-top"
            />

            <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {STAGES.map((item, idx) => (
                <div key={item.step} className="relative">
                  {/* Spine Node Marker (outside ScrollReveal to prevent CLS) */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-8 sm:-left-10 top-9 sm:top-11 w-5 h-5 rounded-[4px] border border-[var(--accent)] bg-[var(--bg-canvas)] flex items-center justify-center"
                  >
                    <span className="w-1.5 h-1.5 bg-[var(--accent)]" />
                  </span>

                  <ScrollReveal delay={idx * 0.04}>
                    <div className="py-8 sm:py-10 grid grid-cols-1 md:grid-cols-12 gap-6">
                      <div className="md:col-span-7 space-y-2.5">
                        <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                          <span className="text-[var(--accent)] font-semibold">
                            Phase {item.step}
                          </span>
                          <span aria-hidden="true" className="text-[var(--border-strong)]">
                            /
                          </span>
                          <span className="text-[var(--text-muted)]">{item.label}</span>
                        </div>

                        <h3 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] leading-[1.2] text-[var(--text-primary)]">
                          {item.title}
                        </h3>

                        <p className="font-mono text-xs text-[var(--signal)]">{item.tagline}</p>

                        <p className="text-sm text-[var(--text-muted)] leading-[1.65] pt-1 max-w-[54ch]">
                          {item.description}
                        </p>
                      </div>

                      <div className="md:col-span-5 flex flex-col justify-between gap-5 md:border-l md:border-[var(--border-subtle)] md:pl-6">
                        <ul className="space-y-2.5 text-sm text-[var(--text-primary)]">
                          {item.features.map((feature, i) => (
                            <li key={i} className="flex items-start gap-2.5 leading-[1.5]">
                              <Check
                                className="w-4 h-4 text-[var(--signal)] mt-0.5 flex-shrink-0"
                                strokeWidth={2.25}
                              />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="pt-3 border-t border-[var(--border-subtle)] font-mono text-xs tabular-nums space-y-0.5">
                          <span className="text-[var(--text-muted)] block">Artifact</span>
                          <span className="text-[var(--text-primary)] font-medium block truncate">
                            {item.deliverable}
                          </span>
                        </div>
                      </div>
                    </div>
                  </ScrollReveal>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
