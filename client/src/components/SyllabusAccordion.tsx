'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronDown,
  Play,
  FileText,
  HelpCircle,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import {
  EDITORIAL_EASE,
  GLIDE_SPRING,
  useSafeReducedMotion,
} from '@/lib/motion';

interface LessonItem {
  title: string;
  duration: string;
  type: 'video' | 'quiz' | 'workbook' | 'guide';
  isFree?: boolean;
}

interface SyllabusModule {
  id: string;
  moduleNumber: string;
  title: string;
  description: string;
  totalTime: string;
  deliverable: string;
  lessons: LessonItem[];
}

interface CourseSyllabus {
  id: string;
  catalogCode: string;
  trackName: string;
  shortLabel: string;
  totalHours: string;
  totalModules: number;
  totalProjects: number;
  slug: string;
  modules: SyllabusModule[];
}

const FLAGSHIP_COURSES: CourseSyllabus[] = [
  {
    id: 'business-strategy',
    catalogCode: 'ND-101',
    shortLabel: 'Business Strategy',
    trackName: 'Business Strategy, Financial Modeling & Leadership',
    totalHours: '24h 30m',
    totalModules: 4,
    totalProjects: 4,
    slug: 'business-strategy-financial-modeling',
    modules: [
      {
        id: 'mod-1',
        moduleNumber: '01',
        title: 'Foundations of Competitive Strategy & Market Positioning',
        description:
          'Understand how enduring companies create defensible moats, price their products, and enter new markets.',
        totalTime: '5h 45m',
        deliverable: 'Competitive landscape matrix & strategic positioning memo',
        lessons: [
          {
            title: 'Why Great Strategies Fail: Lessons from Global Market Leaders',
            duration: '32m',
            type: 'video',
            isFree: true,
          },
          {
            title: 'Interactive Quiz: Evaluating Competitive Moats & Pricing Power',
            duration: '25m',
            type: 'quiz',
            isFree: true,
          },
          {
            title: 'Case Study Workbook: Analyzing Three High-Growth Business Models',
            duration: '45m',
            type: 'workbook',
          },
          {
            title: 'Study Guide: Porter Frameworks & Modern Value Chains',
            duration: '20m',
            type: 'guide',
          },
        ],
      },
      {
        id: 'mod-2',
        moduleNumber: '02',
        title: 'Unit Economics, Cash Flow & 3-Statement Financial Modeling',
        description:
          'Build dynamic financial forecasts from scratch, model customer lifetime value, and stress-test cash runway.',
        totalTime: '6h 30m',
        deliverable: '36-month dynamic financial model spreadsheet',
        lessons: [
          {
            title: 'Income Statement, Balance Sheet & Cash Flow Connected',
            duration: '40m',
            type: 'video',
          },
          {
            title: 'Interactive Quiz: LTV, CAC, Payback Period & Gross Margin',
            duration: '35m',
            type: 'quiz',
          },
          {
            title: 'Guided Workbook: Building Your Revenue & Expense Forecast',
            duration: '60m',
            type: 'workbook',
          },
          {
            title: 'Study Guide: Financial Ratios Every Manager Should Know',
            duration: '25m',
            type: 'guide',
          },
        ],
      },
      {
        id: 'mod-3',
        moduleNumber: '03',
        title: 'Executive Storytelling, Pitch Decks & Negotiation',
        description:
          'Turn complex analysis into clear, persuasive narratives for boards, investors, and cross-functional teams.',
        totalTime: '6h 00m',
        deliverable: '12-slide executive strategy & fundraising deck',
        lessons: [
          {
            title: 'The Pyramid Principle: Structuring Persuasive Executive Memos',
            duration: '35m',
            type: 'video',
          },
          {
            title: 'Negotiation Simulation: Handling Objections & Trade-Offs',
            duration: '45m',
            type: 'quiz',
          },
          {
            title: 'Slide Deck Template & Narrative Arc Exercises',
            duration: '50m',
            type: 'workbook',
          },
        ],
      },
      {
        id: 'mod-4',
        moduleNumber: '04',
        title: 'Capstone: Leading Growth & Operational Execution',
        description:
          'Synthesize strategy, finance, and team alignment into a quarterly operating plan ready for real-world execution.',
        totalTime: '6h 15m',
        deliverable: 'Complete quarterly OKR & financial operating plan',
        lessons: [
          {
            title: 'Setting Measurable OKRs & Avoiding Vanity Metrics',
            duration: '38m',
            type: 'video',
          },
          {
            title: 'Final Capstone Review & Instructor Feedback Checklist',
            duration: '55m',
            type: 'workbook',
          },
        ],
      },
    ],
  },
  {
    id: 'product-design',
    catalogCode: 'ND-204',
    shortLabel: 'Product Design',
    trackName: 'Product Design, Visual Storytelling & UX Mastery',
    totalHours: '21h 40m',
    totalModules: 4,
    totalProjects: 4,
    slug: 'design-systems-modern-ui-ux',
    modules: [
      {
        id: 'des-1',
        moduleNumber: '01',
        title: 'User Research, Empathy Mapping & Information Architecture',
        description:
          'Learn how to interview users, uncover real pain points, and organize complex content into intuitive journeys.',
        totalTime: '5h 10m',
        deliverable: 'User persona kit & complete app sitemap',
        lessons: [
          {
            title: 'How Great Designers Think: From Ambiguity to Clarity',
            duration: '30m',
            type: 'video',
            isFree: true,
          },
          {
            title: 'Interactive Quiz: Identifying Usability Friction in Everyday Apps',
            duration: '25m',
            type: 'quiz',
            isFree: true,
          },
          {
            title: 'Interview Script & Research Synthesis Workbook',
            duration: '40m',
            type: 'workbook',
          },
        ],
      },
      {
        id: 'des-2',
        moduleNumber: '02',
        title: 'Typography, Color Theory & Accessible Visual Systems',
        description:
          'Master visual hierarchy, contrast ratios, grid systems, and reusable Figma component libraries.',
        totalTime: '5h 50m',
        deliverable: 'Accessible design token & typography scale',
        lessons: [
          {
            title: 'The 8px Grid & Typographic Scale in Modern Interfaces',
            duration: '42m',
            type: 'video',
          },
          {
            title: 'Accessibility Audit: WCAG Contrast & Screen Reader Flows',
            duration: '35m',
            type: 'quiz',
          },
          {
            title: 'Study Guide: Color Psychology & Brand Harmony',
            duration: '25m',
            type: 'guide',
          },
        ],
      },
      {
        id: 'des-3',
        moduleNumber: '03',
        title: 'Interactive Prototyping & Usability Testing',
        description:
          'Create clickable prototypes, run structured 5-user usability tests, and iterate based on real feedback.',
        totalTime: '5h 20m',
        deliverable: 'Interactive mobile prototype & usability test report',
        lessons: [
          {
            title: 'Micro-Interactions & Motion That Guide Attention',
            duration: '38m',
            type: 'video',
          },
          {
            title: 'Usability Testing Checklist & Observation Workbook',
            duration: '45m',
            type: 'workbook',
          },
        ],
      },
      {
        id: 'des-4',
        moduleNumber: '04',
        title: 'Portfolio Case Study & Design Critique',
        description:
          'Present your design decisions clearly in a case study format that hiring managers and clients love.',
        totalTime: '5h 20m',
        deliverable: 'Published portfolio case study',
        lessons: [
          {
            title: 'Structuring a Standout Design Portfolio Story',
            duration: '35m',
            type: 'video',
          },
          {
            title: 'Final Portfolio Polish & Peer Critique Guide',
            duration: '50m',
            type: 'guide',
          },
        ],
      },
    ],
  },
  {
    id: 'ai-literacy',
    catalogCode: 'ND-308',
    shortLabel: 'Applied AI',
    trackName: 'Applied AI, Data Literacy & Modern Productivity',
    totalHours: '18h 15m',
    totalModules: 4,
    totalProjects: 4,
    slug: 'generative-ai-rag-application-mastery',
    modules: [
      {
        id: 'ai-1',
        moduleNumber: '01',
        title: 'How Modern AI Works: Intuition Without the Heavy Jargon',
        description:
          'Build a rock-solid mental model of how language models, embeddings, and multimodal AI actually reason.',
        totalTime: '4h 15m',
        deliverable: 'AI capability & limitation evaluation matrix',
        lessons: [
          {
            title: 'Demystifying Tokens, Context Windows & Model Reasoning',
            duration: '28m',
            type: 'video',
            isFree: true,
          },
          {
            title: 'Interactive Quiz: Spotting Hallucinations & Choosing the Right Model',
            duration: '20m',
            type: 'quiz',
            isFree: true,
          },
          {
            title: 'Study Guide: Everyday AI Workflows for Research & Writing',
            duration: '25m',
            type: 'guide',
          },
        ],
      },
      {
        id: 'ai-2',
        moduleNumber: '02',
        title: 'Structured Prompting, Knowledge Bases & Fact-Checking',
        description:
          'Design repeatable workflows for summarizing reports, analyzing spreadsheets, and drafting clear communications.',
        totalTime: '4h 50m',
        deliverable: 'Personal & team prompt playbook',
        lessons: [
          {
            title: 'Few-Shot Examples, Constraints & Role Framing',
            duration: '35m',
            type: 'video',
          },
          {
            title: 'Practical Workbook: Automating Weekly Research Briefs',
            duration: '45m',
            type: 'workbook',
          },
        ],
      },
      {
        id: 'ai-3',
        moduleNumber: '03',
        title: 'Data Literacy: Reading Charts, Statistics & Business Metrics',
        description:
          'Spot misleading graphs, understand correlation vs causation, and turn raw CSVs into clear decisions.',
        totalTime: '4h 40m',
        deliverable: 'Interactive KPI analysis report',
        lessons: [
          {
            title: 'Statistical Thinking for Non-Statisticians',
            duration: '40m',
            type: 'video',
          },
          {
            title: 'Interactive Quiz: Detecting Data Bias & Sampling Errors',
            duration: '30m',
            type: 'quiz',
          },
        ],
      },
      {
        id: 'ai-4',
        moduleNumber: '04',
        title: 'Ethics, Privacy & Responsible AI Adoption',
        description:
          'Establish safe, ethical guidelines for using AI tools in classrooms, creative studios, and enterprises.',
        totalTime: '4h 30m',
        deliverable: 'Team AI governance & privacy checklist',
        lessons: [
          {
            title: 'Data Privacy, Copyright & Human-in-the-Loop Review',
            duration: '32m',
            type: 'video',
          },
          {
            title: 'Capstone Assessment & Certificate Exam',
            duration: '45m',
            type: 'quiz',
          },
        ],
      },
    ],
  },
];

export default function SyllabusAccordion({
  onPreviewLesson,
}: {
  onPreviewLesson?: () => void;
}) {
  const reducedMotion = useSafeReducedMotion();
  const [selectedTrackId, setSelectedTrackId] = useState<string>('business-strategy');
  const [openModuleIds, setOpenModuleIds] = useState<Record<string, boolean>>({
    'mod-1': true,
    'des-1': true,
    'ai-1': true,
  });

  const currentTrack =
    FLAGSHIP_COURSES.find((t) => t.id === selectedTrackId) || FLAGSHIP_COURSES[0];

  const toggleModule = (modId: string) => {
    setOpenModuleIds((prev) => ({
      ...prev,
      [modId]: !prev[modId],
    }));
  };

  const getFormatTag = (type: LessonItem['type']) => {
    const base =
      'inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-mono text-[11px] tabular-nums whitespace-nowrap';
    switch (type) {
      case 'video':
        return (
          <span className={`${base} text-[var(--accent)]`}>
            <Play className="w-3 h-3" /> Video
          </span>
        );
      case 'quiz':
        return (
          <span className={`${base} text-[var(--signal)]`}>
            <HelpCircle className="w-3 h-3" /> Quiz
          </span>
        );
      case 'workbook':
        return (
          <span className={`${base} text-[var(--text-primary)]`}>
            <BookOpen className="w-3 h-3" /> Workbook
          </span>
        );
      case 'guide':
        return (
          <span className={`${base} text-[var(--text-muted)]`}>
            <FileText className="w-3 h-3" /> Study guide
          </span>
        );
    }
  };

  return (
    <section
      id="curriculum"
      className="py-20 sm:py-24 lg:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-[65ch]">
            <span className="font-mono text-xs tabular-nums text-[var(--accent)] font-medium block">
              03 / Curriculum explorer
            </span>
            <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.85rem)] font-medium tracking-[-0.025em] leading-[1.1] text-[var(--text-primary)]">
              Clear structure. Real-world outcomes.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-[1.65]">
              Every Ndemy monograph pairs concise video lectures with downloadable study guides,
              interactive knowledge checks, and applied deliverables.
            </p>
          </div>

          <motion.div
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            className="self-start lg:self-auto"
          >
            <Link
              href={`/courses/${currentTrack.slug}`}
              className="btn-secondary min-h-[44px] px-4 text-xs sm:text-[13px]"
            >
              <span>Explore full syllabus</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </div>

        {/* Hairline Track Selector Tabs */}
        <div
          role="tablist"
          aria-label="Curriculum tracks"
          className="grid grid-cols-1 md:grid-cols-3 border border-[var(--border-subtle)] rounded-[6px] bg-[var(--bg-surface)] divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] overflow-hidden mb-8"
        >
          {FLAGSHIP_COURSES.map((track) => {
            const isSelected = selectedTrackId === track.id;
            return (
              <motion.button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                whileTap={reducedMotion ? undefined : { scale: 0.99 }}
                onClick={() => setSelectedTrackId(track.id)}
                className={`relative min-h-[76px] p-4 sm:p-5 text-left flex flex-col justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="syllabus-tab-active"
                    transition={reducedMotion ? { duration: 0 } : GLIDE_SPRING}
                    aria-hidden="true"
                    className="absolute inset-0 bg-[var(--bg-surface-subtle)] border-b-2 border-b-[var(--accent)] pointer-events-none"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-xs tabular-nums">
                  <span
                    className={
                      isSelected
                        ? 'text-[var(--accent)] font-semibold'
                        : 'text-[var(--text-muted)]'
                    }
                  >
                    {track.catalogCode}
                  </span>
                  <span className="text-[var(--text-muted)]">{track.totalHours}</span>
                </div>
                <span className="relative z-10 font-display text-base font-medium leading-snug line-clamp-1">
                  {track.trackName}
                </span>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentTrack.id}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.22,
              ease: EDITORIAL_EASE,
            }}
            className="space-y-6"
          >
            {/* Active Track Summary Strip */}
            <div className="py-4 px-5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5 min-w-0">
                <h3 className="font-display text-lg font-medium text-[var(--text-primary)] truncate">
                  {currentTrack.trackName}
                </h3>
                <p className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  {currentTrack.catalogCode} · {String(currentTrack.totalModules).padStart(2, '0')} modules ·{' '}
                  {String(currentTrack.totalProjects).padStart(2, '0')} deliverables · {currentTrack.totalHours}
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-shrink-0">
                {onPreviewLesson && (
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                    onClick={onPreviewLesson}
                    className="btn-secondary min-h-[44px] px-4 text-xs"
                  >
                    Preview lesson 01
                  </motion.button>
                )}
                <motion.div whileTap={reducedMotion ? undefined : { scale: 0.98 }}>
                  <Link
                    href={`/courses/${currentTrack.slug}`}
                    className="btn-primary min-h-[44px] px-4 text-xs"
                  >
                    Open track
                  </Link>
                </motion.div>
              </div>
            </div>

            {/* Hairline-Divided Curriculum Ledger */}
            <div className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-[6px] divide-y divide-[var(--border-subtle)] overflow-hidden">
              {currentTrack.modules.map((mod) => {
                const isOpen = Boolean(openModuleIds[mod.id]);
                return (
                  <div key={mod.id}>
                    <motion.button
                      type="button"
                      whileTap={reducedMotion ? undefined : { scale: 0.995 }}
                      aria-expanded={isOpen}
                      onClick={() => toggleModule(mod.id)}
                      className="w-full min-h-[60px] px-4 sm:px-6 py-5 flex items-start justify-between gap-4 text-left hover:bg-[var(--bg-surface-subtle)] transition-colors cursor-pointer"
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span className="font-mono text-sm font-medium tabular-nums text-[var(--accent)] flex-shrink-0">
                          {mod.moduleNumber}
                        </span>
                        <div className="min-w-0 space-y-1">
                          <h4 className="font-display text-lg font-medium tracking-[-0.015em] text-[var(--text-primary)] leading-snug">
                            {mod.title}
                          </h4>
                          <p className="text-sm text-[var(--text-muted)] leading-[1.6] max-w-[65ch]">
                            {mod.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0 pt-0.5">
                        <span className="hidden sm:inline font-mono text-xs tabular-nums text-[var(--text-muted)]">
                          {mod.totalTime}
                        </span>
                        <span
                          aria-hidden="true"
                          className="w-8 h-8 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--text-muted)]"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </span>
                      </div>
                    </motion.button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-4 sm:px-6 pb-6 pt-4 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-4">
                          <div className="border-l-2 border-[var(--signal)] pl-3.5 py-0.5 text-xs sm:text-sm text-[var(--text-primary)]">
                            <span className="font-mono text-xs text-[var(--signal)] mr-2">
                              Deliverable:
                            </span>
                            <span>{mod.deliverable}</span>
                          </div>

                          <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                            {mod.lessons.map((lesson, idx) => (
                              <div
                                key={idx}
                                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 text-sm"
                              >
                                <div className="flex items-baseline gap-3 min-w-0">
                                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] flex-shrink-0 w-11">
                                    {mod.moduleNumber}.{String(idx + 1).padStart(2, '0')}
                                  </span>
                                  <span className="font-medium text-[var(--text-primary)] truncate">
                                    {lesson.title}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap flex-shrink-0 pl-14 sm:pl-0">
                                  {getFormatTag(lesson.type)}
                                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] w-10 text-right">
                                    {lesson.duration}
                                  </span>
                                  {lesson.isFree && (
                                    <Link
                                      href={`/courses/${currentTrack.slug}`}
                                      className="inline-flex items-center min-h-[44px] sm:min-h-[32px] px-2.5 rounded-[4px] border border-[var(--accent)] text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors whitespace-nowrap"
                                    >
                                      Free preview
                                    </Link>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
