'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowUpRight, Check, Play } from 'lucide-react';
import CourseMonographCover from '@/components/CourseMonographCover';
import {
  EDITORIAL_EASE,
  GLIDE_SPRING,
  SCROLL_SPRING,
  useSafeReducedMotion,
} from '@/lib/motion';

interface InstrumentModule {
  code: string;
  title: string;
  durationHours: number;
  durationLabel: string;
  deliverable: string;
  insight: string;
}

interface InstrumentTrack {
  id: string;
  catalogCode: string;
  slug: string;
  shortLabel: string;
  category: string;
  title: string;
  instructor: string;
  level: string;
  rating: string;
  totalDuration: string;
  modules: InstrumentModule[];
}

const TRACKS: InstrumentTrack[] = [
  {
    id: 'finance',
    catalogCode: 'ND-101',
    slug: 'business-strategy-financial-modeling',
    shortLabel: 'Strategy',
    category: 'Business & Finance',
    title: 'Business Strategy & Financial Modeling',
    instructor: 'Prof. Claire Bennett',
    level: 'Intermediate',
    rating: '4.95',
    totalDuration: '18h 30m',
    modules: [
      {
        code: '01',
        title: 'Competitive Positioning & Moats',
        durationHours: 3.5,
        durationLabel: '3h 30m',
        deliverable: 'Market structure memo',
        insight: 'Quantify switching costs, pricing power, and margin durability before drafting a single forecast.',
      },
      {
        code: '02',
        title: 'Unit Economics & Cohort Retention',
        durationHours: 5.0,
        durationLabel: '5h 00m',
        deliverable: 'LTV:CAC workbook',
        insight: 'Model payback windows alongside gross margin expansion to test sustainable acquisition scale.',
      },
      {
        code: '03',
        title: 'Three-Statement Operating Model',
        durationHours: 6.0,
        durationLabel: '6h 00m',
        deliverable: '36-month forecast sheet',
        insight: 'Link revenue drivers directly to working capital and cash runway across bear, base, and bull cases.',
      },
      {
        code: '04',
        title: 'Board Narrative & Capital Allocation',
        durationHours: 4.0,
        durationLabel: '4h 00m',
        deliverable: 'Executive decision deck',
        insight: 'Distill sensitivity tables into three clear resource trade-offs a leadership team can approve.',
      },
    ],
  },
  {
    id: 'design',
    catalogCode: 'ND-204',
    slug: 'product-design-visual-storytelling',
    shortLabel: 'Design',
    category: 'Design & Creative',
    title: 'Product Design & Visual Storytelling',
    instructor: 'Sophie Laurent',
    level: 'All Levels',
    rating: '4.92',
    totalDuration: '14h 15m',
    modules: [
      {
        code: '01',
        title: 'Typographic Scale & Optical Rhythm',
        durationHours: 3.0,
        durationLabel: '3h 00m',
        deliverable: 'Type specimen sheet',
        insight: 'Establish contrast between editorial display faces, readable UI copy, and tabular numeric indices.',
      },
      {
        code: '02',
        title: 'Surface Tokens & WCAG AA Contrast',
        durationHours: 3.75,
        durationLabel: '3h 45m',
        deliverable: 'Dual-theme token spec',
        insight: 'Engineer semantic light and dark ramps that remain legible under bright daylight and low glare.',
      },
      {
        code: '03',
        title: 'Grid Architecture & Information Density',
        durationHours: 4.25,
        durationLabel: '4h 15m',
        deliverable: 'Responsive layout study',
        insight: 'Replace boxed card clutter with hairline rules, aligned columns, and deliberate negative space.',
      },
      {
        code: '04',
        title: 'Choreography & Tactile Micro-States',
        durationHours: 3.25,
        durationLabel: '3h 15m',
        deliverable: 'Interactive prototype',
        insight: 'Constrain transitions to transform and opacity with reduced-motion fallbacks built from day one.',
      },
    ],
  },
  {
    id: 'ai',
    catalogCode: 'ND-308',
    slug: 'applied-ai-data-literacy',
    shortLabel: 'Applied AI',
    category: 'Technology & AI',
    title: 'Applied AI & Data Literacy',
    instructor: 'Dr. Sophia Vance',
    level: 'Intermediate',
    rating: '4.89',
    totalDuration: '16h 20m',
    modules: [
      {
        code: '01',
        title: 'Problem Framing & Signal Quality',
        durationHours: 3.5,
        durationLabel: '3h 30m',
        deliverable: 'Dataset audit checklist',
        insight: 'Inspect missingness, leakage, and baseline heuristics before introducing probabilistic models.',
      },
      {
        code: '02',
        title: 'Structured Prompting & Schemas',
        durationHours: 4.25,
        durationLabel: '4h 15m',
        deliverable: 'Schema contract library',
        insight: 'Anchor extraction outputs with strict JSON schemas and representative few-shot exemplars.',
      },
      {
        code: '03',
        title: 'Retrieval Architecture & Grounding',
        durationHours: 4.75,
        durationLabel: '4h 45m',
        deliverable: 'Hybrid search pipeline',
        insight: 'Pair lexical matching with semantic vectors and inline citations to reduce unsupported claims.',
      },
      {
        code: '04',
        title: 'Evaluation Harnesses & Regression Gates',
        durationHours: 3.85,
        durationLabel: '3h 50m',
        deliverable: 'Golden eval suite',
        insight: 'Measure accuracy, latency, and cost per task automatically on every prompt or model revision.',
      },
    ],
  },
];

export interface SyllabusMasteryInstrumentProps {
  onPreviewTrack?: (slug: string, category: string) => void;
}

export default function SyllabusMasteryInstrument({
  onPreviewTrack,
}: SyllabusMasteryInstrumentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSafeReducedMotion();

  const [activeTrackId, setActiveTrackId] = useState<string>(TRACKS[0].id);
  const [activeModuleCode, setActiveModuleCode] = useState<string>('02');
  const [completedMap, setCompletedMap] = useState<Record<string, string[]>>({
    finance: ['01'],
    design: ['01', '02'],
    ai: ['01'],
  });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, SCROLL_SPRING);
  const plateY = useTransform(smoothScroll, [0, 1], [-14, 14]);
  const spineScaleY = useTransform(smoothScroll, [0.1, 0.85], [0.22, 1]);

  const activeTrack = useMemo(
    () => TRACKS.find((t) => t.id === activeTrackId) || TRACKS[0],
    [activeTrackId]
  );

  const completedCodes = completedMap[activeTrack.id] || [];

  const activeModule = useMemo(
    () =>
      activeTrack.modules.find((m) => m.code === activeModuleCode) ||
      activeTrack.modules[0],
    [activeTrack, activeModuleCode]
  );

  const totalHours = activeTrack.modules.reduce(
    (sum, m) => sum + m.durationHours,
    0
  );
  const completedHours = activeTrack.modules
    .filter((m) => completedCodes.includes(m.code))
    .reduce((sum, m) => sum + m.durationHours, 0);
  const remainingHours = Math.max(0, totalHours - completedHours);
  const masteryPct = Math.round(
    (completedCodes.length / activeTrack.modules.length) * 100
  );

  const handleTrackSwitch = (track: InstrumentTrack) => {
    setActiveTrackId(track.id);
    const done = completedMap[track.id] || [];
    const nextUnfinished = track.modules.find((m) => !done.includes(m.code));
    setActiveModuleCode(nextUnfinished ? nextUnfinished.code : track.modules[0].code);
  };

  const toggleModuleComplete = (code: string) => {
    setCompletedMap((prev) => {
      const current = prev[activeTrack.id] || [];
      const exists = current.includes(code);
      const next = exists
        ? current.filter((c) => c !== code)
        : [...current, code];
      return { ...prev, [activeTrack.id]: next };
    });
  };

  return (
    <div ref={containerRef} className="w-full min-w-0 relative">
      <motion.div
        style={reducedMotion ? undefined : { y: plateY }}
        className="w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
      >
        {/* Instrument Header + Track Switcher */}
        <div className="px-4 sm:px-5 pt-3.5 pb-0 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          <div className="flex items-center justify-between gap-3 pb-2.5">
            <span className="font-mono text-[11px] sm:text-xs tabular-nums text-[var(--text-muted)] truncate">
              Syllabus &amp; Mastery Instrument
            </span>
            <span className="font-mono text-[11px] sm:text-xs tabular-nums font-medium text-[var(--signal)] whitespace-nowrap">
              {activeTrack.catalogCode} · {activeTrack.rating}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Preview curriculum track"
            className="grid grid-cols-3 gap-1"
          >
            {TRACKS.map((track) => {
              const isSelected = track.id === activeTrack.id;
              return (
                <motion.button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  onClick={() => handleTrackSwitch(track)}
                  className={`relative min-h-[44px] px-2 text-xs sm:text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'text-[var(--text-primary)] font-semibold'
                      : 'text-[var(--text-muted)] font-medium hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="relative z-10">{track.shortLabel}</span>
                  {isSelected && (
                    <motion.span
                      layoutId="hero-track-indicator"
                      transition={reducedMotion ? { duration: 0 } : GLIDE_SPRING}
                      className="absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--accent)]"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Active Track Body */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTrack.id}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={
              reducedMotion
                ? { duration: 0.01 }
                : { duration: 0.24, ease: EDITORIAL_EASE }
            }
            className="p-4 sm:p-5 space-y-4"
          >
            {/* Deterministic Monograph Cover Plate */}
            <CourseMonographCover
              slug={activeTrack.slug}
              title={activeTrack.title}
              category={activeTrack.category}
              catalogCode={activeTrack.catalogCode}
              level={activeTrack.level}
              duration={activeTrack.totalDuration}
              aspectRatio="16/10"
              compact
            />

            {/* Live Mastery Telemetry Bar */}
            <div className="space-y-2 pt-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2 min-w-0">
                  <span className="font-mono text-2xl sm:text-[26px] leading-none font-semibold tabular-nums text-[var(--text-primary)]">
                    {masteryPct}%
                  </span>
                  <span className="text-xs text-[var(--text-muted)] truncate">
                    mastery progress
                  </span>
                </div>
                <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                  {completedCodes.length}/{activeTrack.modules.length} modules ·{' '}
                  {remainingHours.toFixed(1)}h left
                </span>
              </div>

              <div
                aria-hidden="true"
                className="relative h-[3px] w-full bg-[var(--bg-surface-subtle)] overflow-hidden"
              >
                <motion.div
                  initial={false}
                  animate={{ scaleX: masteryPct / 100 }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.32, ease: EDITORIAL_EASE }
                  }
                  className="absolute inset-0 bg-[var(--signal)] origin-left"
                />
              </div>
            </div>

            {/* Interactive Module Ledger with Scroll-Linked Spine */}
            <div className="relative pl-4">
              {/* Static hairline track */}
              <div
                aria-hidden="true"
                className="absolute left-[3px] top-1 bottom-1 w-[2px] bg-[var(--border-subtle)]"
              />
              {/* Scroll-linked active spine */}
              <motion.div
                aria-hidden="true"
                style={{
                  scaleY: reducedMotion ? 1 : spineScaleY,
                }}
                className="absolute left-[3px] top-1 bottom-1 w-[2px] bg-[var(--accent)] origin-top"
              />

              <ul className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                {activeTrack.modules.map((mod) => {
                  const isDone = completedCodes.includes(mod.code);
                  const isFocused = activeModule.code === mod.code;
                  return (
                    <li key={mod.code} className="relative">
                      {isFocused && (
                        <motion.span
                          layoutId="hero-module-indicator"
                          transition={
                            reducedMotion ? { duration: 0 } : GLIDE_SPRING
                          }
                          aria-hidden="true"
                          className="absolute inset-0 bg-[var(--bg-canvas)] pointer-events-none"
                        />
                      )}
                      <div className="relative z-10 flex items-center gap-1">
                        <motion.button
                          type="button"
                          whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                          onClick={() => toggleModuleComplete(mod.code)}
                          aria-label={
                            isDone
                              ? `Mark module ${mod.code} incomplete`
                              : `Mark module ${mod.code} complete`
                          }
                          aria-pressed={isDone}
                          className="w-11 h-11 min-w-[44px] min-h-[44px] flex-shrink-0 inline-flex items-center justify-center cursor-pointer"
                        >
                          <span
                            className={`w-5 h-5 rounded-[4px] border flex items-center justify-center transition-colors ${
                              isDone
                                ? 'bg-[var(--signal)] border-[var(--signal)] text-[var(--accent-ink)]'
                                : 'bg-[var(--bg-surface)] border-[var(--border-strong)] text-transparent'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                          </span>
                        </motion.button>

                        <button
                          type="button"
                          onClick={() => setActiveModuleCode(mod.code)}
                          className="flex-1 min-w-0 min-h-[44px] py-2 pr-2 flex items-center justify-between gap-2 text-left cursor-pointer"
                        >
                          <div className="flex items-baseline gap-2.5 min-w-0">
                            <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] flex-shrink-0">
                              {mod.code}
                            </span>
                            <span
                              className={`text-xs sm:text-[13px] truncate ${
                                isFocused
                                  ? 'text-[var(--text-primary)] font-semibold'
                                  : isDone
                                  ? 'text-[var(--text-muted)]'
                                  : 'text-[var(--text-primary)] font-medium'
                              }`}
                            >
                              {mod.title}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] sm:text-xs tabular-nums text-[var(--text-muted)] flex-shrink-0">
                            {mod.durationLabel}
                          </span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Active Module Deliverable Callout */}
            <div className="pt-0.5 space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono tabular-nums text-[var(--accent)] font-medium">
                  Module {activeModule.code} deliverable
                </span>
                <span className="text-[var(--text-muted)] truncate">
                  {activeModule.deliverable}
                </span>
              </div>
              <p className="text-xs sm:text-[13px] leading-[1.55] text-[var(--text-muted)]">
                {activeModule.insight}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Instrument Footer Actions */}
        <div className="px-4 sm:px-5 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onPreviewTrack?.(activeTrack.slug, activeTrack.category)}
            className="inline-flex items-center gap-2 min-h-[44px] px-2 -ml-2 text-xs sm:text-[13px] font-semibold text-[var(--accent)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current flex-shrink-0" />
            <span>Preview lesson 01</span>
          </button>

          <Link
            href="/courses"
            className="inline-flex items-center gap-1 min-h-[44px] px-2 -mr-2 text-xs sm:text-[13px] font-medium text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
          >
            <span>Inspect syllabus</span>
            <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
