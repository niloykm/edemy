'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Play, FileText, Layers, Sparkles, HelpCircle, BookOpen } from 'lucide-react';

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
  trackName: string;
  badge: string;
  totalHours: string;
  totalModules: number;
  totalProjects: number;
  slug: string;
  modules: SyllabusModule[];
}

const FLAGSHIP_COURSES: CourseSyllabus[] = [
  {
    id: 'business-strategy',
    trackName: 'Business Strategy, Financial Modeling & Leadership',
    badge: 'Flagship Course',
    totalHours: '24h 30m',
    totalModules: 4,
    totalProjects: 4,
    slug: 'business-strategy-financial-modeling',
    modules: [
      {
        id: 'mod-1',
        moduleNumber: '01',
        title: 'Foundations of Competitive Strategy & Market Positioning',
        description: 'Understand how enduring companies create defensible moats, price their products, and enter new markets.',
        totalTime: '5h 45m',
        deliverable: 'Competitive landscape matrix & strategic positioning memo',
        lessons: [
          { title: 'Why Great Strategies Fail: Lessons from Global Market Leaders', duration: '32m', type: 'video', isFree: true },
          { title: 'Interactive Quiz: Evaluating Competitive Moats & Pricing Power', duration: '25m', type: 'quiz', isFree: true },
          { title: 'Case Study Workbook: Analyzing Three High-Growth Business Models', duration: '45m', type: 'workbook' },
          { title: 'Study Guide: Porter Frameworks & Modern Value Chains', duration: '20m', type: 'guide' },
        ],
      },
      {
        id: 'mod-2',
        moduleNumber: '02',
        title: 'Unit Economics, Cash Flow & 3-Statement Financial Modeling',
        description: 'Build dynamic financial forecasts from scratch, model customer lifetime value, and stress-test cash runway.',
        totalTime: '6h 30m',
        deliverable: '36-month dynamic financial model spreadsheet',
        lessons: [
          { title: 'Income Statement, Balance Sheet & Cash Flow Connected', duration: '40m', type: 'video' },
          { title: 'Interactive Quiz: LTV, CAC, Payback Period & Gross Margin', duration: '35m', type: 'quiz' },
          { title: 'Guided Workbook: Building Your Revenue & Expense Forecast', duration: '60m', type: 'workbook' },
          { title: 'Study Guide: Financial Ratios Every Manager Should Know', duration: '25m', type: 'guide' },
        ],
      },
      {
        id: 'mod-3',
        moduleNumber: '03',
        title: 'Executive Storytelling, Pitch Decks & Negotiation',
        description: 'Turn complex analysis into clear, persuasive narratives for boards, investors, and cross-functional teams.',
        totalTime: '6h 00m',
        deliverable: '12-slide executive strategy & fundraising deck',
        lessons: [
          { title: 'The Pyramid Principle: Structuring Persuasive Executive Memos', duration: '35m', type: 'video' },
          { title: 'Negotiation Simulation: Handling Objections & Trade-Offs', duration: '45m', type: 'quiz' },
          { title: 'Slide Deck Template & Narrative Arc Exercises', duration: '50m', type: 'workbook' },
        ],
      },
      {
        id: 'mod-4',
        moduleNumber: '04',
        title: 'Capstone: Leading Growth & Operational Execution',
        description: 'Synthesize strategy, finance, and team alignment into a quarterly operating plan ready for real-world execution.',
        totalTime: '6h 15m',
        deliverable: 'Complete quarterly OKR & financial operating plan',
        lessons: [
          { title: 'Setting Measurable OKRs & Avoiding Vanity Metrics', duration: '38m', type: 'video' },
          { title: 'Final Capstone Review & Instructor Feedback Checklist', duration: '55m', type: 'workbook' },
        ],
      },
    ],
  },
  {
    id: 'product-design',
    trackName: 'Product Design, Visual Storytelling & UX Mastery',
    badge: 'Creative Track',
    totalHours: '21h 40m',
    totalModules: 4,
    totalProjects: 4,
    slug: 'design-systems-modern-ui-ux',
    modules: [
      {
        id: 'des-1',
        moduleNumber: '01',
        title: 'User Research, Empathy Mapping & Information Architecture',
        description: 'Learn how to interview users, uncover real pain points, and organize complex content into intuitive journeys.',
        totalTime: '5h 10m',
        deliverable: 'User persona kit & complete app sitemap',
        lessons: [
          { title: 'How Great Designers Think: From Ambiguity to Clarity', duration: '30m', type: 'video', isFree: true },
          { title: 'Interactive Quiz: Identifying Usability Friction in Everyday Apps', duration: '25m', type: 'quiz', isFree: true },
          { title: 'Interview Script & Research Synthesis Workbook', duration: '40m', type: 'workbook' },
        ],
      },
      {
        id: 'des-2',
        moduleNumber: '02',
        title: 'Typography, Color Theory & Accessible Visual Systems',
        description: 'Master visual hierarchy, contrast ratios, grid systems, and reusable Figma component libraries.',
        totalTime: '5h 50m',
        deliverable: 'Accessible design token & typography scale',
        lessons: [
          { title: 'The 8px Grid & Typographic Scale in Modern Interfaces', duration: '42m', type: 'video' },
          { title: 'Accessibility Audit: WCAG Contrast & Screen Reader Flows', duration: '35m', type: 'quiz' },
          { title: 'Study Guide: Color Psychology & Brand Harmony', duration: '25m', type: 'guide' },
        ],
      },
      {
        id: 'des-3',
        moduleNumber: '03',
        title: 'Interactive Prototyping & Usability Testing',
        description: 'Create clickable prototypes, run structured 5-user usability tests, and iterate based on real feedback.',
        totalTime: '5h 20m',
        deliverable: 'Interactive mobile prototype & usability test report',
        lessons: [
          { title: 'Micro-Interactions & Motion That Guide Attention', duration: '38m', type: 'video' },
          { title: 'Usability Testing Checklist & Observation Workbook', duration: '45m', type: 'workbook' },
        ],
      },
      {
        id: 'des-4',
        moduleNumber: '04',
        title: 'Portfolio Case Study & Design Critique',
        description: 'Present your design decisions clearly in a case study format that hiring managers and clients love.',
        totalTime: '5h 20m',
        deliverable: 'Published portfolio case study',
        lessons: [
          { title: 'Structuring a Standout Design Portfolio Story', duration: '35m', type: 'video' },
          { title: 'Final Portfolio Polish & Peer Critique Guide', duration: '50m', type: 'guide' },
        ],
      },
    ],
  },
  {
    id: 'ai-literacy',
    trackName: 'Applied AI, Data Literacy & Modern Productivity',
    badge: 'Most Popular',
    totalHours: '18h 15m',
    totalModules: 4,
    totalProjects: 4,
    slug: 'generative-ai-rag-application-mastery',
    modules: [
      {
        id: 'ai-1',
        moduleNumber: '01',
        title: 'How Modern AI Works: Intuition Without the Heavy Jargon',
        description: 'Build a rock-solid mental model of how language models, embeddings, and multimodal AI actually reason.',
        totalTime: '4h 15m',
        deliverable: 'AI capability & limitation evaluation matrix',
        lessons: [
          { title: 'Demystifying Tokens, Context Windows & Model Reasoning', duration: '28m', type: 'video', isFree: true },
          { title: 'Interactive Quiz: Spotting Hallucinations & Choosing the Right Model', duration: '20m', type: 'quiz', isFree: true },
          { title: 'Study Guide: Everyday AI Workflows for Research & Writing', duration: '25m', type: 'guide' },
        ],
      },
      {
        id: 'ai-2',
        moduleNumber: '02',
        title: 'Structured Prompting, Knowledge Bases & Fact-Checking',
        description: 'Design repeatable workflows for summarizing reports, analyzing spreadsheets, and drafting clear communications.',
        totalTime: '4h 50m',
        deliverable: 'Personal & team prompt playbook',
        lessons: [
          { title: 'Few-Shot Examples, Constraints & Role Framing', duration: '35m', type: 'video' },
          { title: 'Practical Workbook: Automating Weekly Research Briefs', duration: '45m', type: 'workbook' },
        ],
      },
      {
        id: 'ai-3',
        moduleNumber: '03',
        title: 'Data Literacy: Reading Charts, Statistics & Business Metrics',
        description: 'Spot misleading graphs, understand correlation vs causation, and turn raw CSVs into clear decisions.',
        totalTime: '4h 40m',
        deliverable: 'Interactive KPI analysis report',
        lessons: [
          { title: 'Statistical Thinking for Non-Statisticians', duration: '40m', type: 'video' },
          { title: 'Interactive Quiz: Detecting Data Bias & Sampling Errors', duration: '30m', type: 'quiz' },
        ],
      },
      {
        id: 'ai-4',
        moduleNumber: '04',
        title: 'Ethics, Privacy & Responsible AI Adoption',
        description: 'Establish safe, ethical guidelines for using AI tools in classrooms, creative studios, and enterprises.',
        totalTime: '4h 30m',
        deliverable: 'Team AI governance & privacy checklist',
        lessons: [
          { title: 'Data Privacy, Copyright & Human-in-the-Loop Review', duration: '32m', type: 'video' },
          { title: 'Capstone Assessment & Certificate Exam', duration: '45m', type: 'quiz' },
        ],
      },
    ],
  },
];

export default function SyllabusAccordion({ onPreviewLesson }: { onPreviewLesson?: () => void }) {
  const [selectedTrackId, setSelectedTrackId] = useState<string>('business-strategy');
  const [openModuleIds, setOpenModuleIds] = useState<Record<string, boolean>>({ 'mod-1': true, 'mod-2': true, 'des-1': true, 'ai-1': true });

  const currentTrack = FLAGSHIP_COURSES.find((t) => t.id === selectedTrackId) || FLAGSHIP_COURSES[0];

  const toggleModule = (modId: string) => {
    setOpenModuleIds((prev) => ({
      ...prev,
      [modId]: !prev[modId],
    }));
  };

  const getFormatBadge = (type: LessonItem['type']) => {
    switch (type) {
      case 'video':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
            <Play className="w-2.5 h-2.5" /> Video Lesson
          </span>
        );
      case 'quiz':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <HelpCircle className="w-2.5 h-2.5" /> Interactive Quiz
          </span>
        );
      case 'workbook':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <BookOpen className="w-2.5 h-2.5" /> Workbook
          </span>
        );
      case 'guide':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-neutral-200/80 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-300 dark:border-neutral-700">
            <FileText className="w-2.5 h-2.5" /> Study Guide
          </span>
        );
    }
  };

  return (
    <section className="py-16 sm:py-20 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#09090b] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                Inside the Curriculum
              </span>
              <span className="text-xs text-neutral-500 font-mono">Structured Learning Paths</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              Clear structure. Real-world outcomes.
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Every Ndemy course pairs concise video lessons with downloadable study guides, interactive quizzes, and hands-on projects.
            </p>
          </div>

          <Link
            href={`/courses/${currentTrack.slug}`}
            className="btn-secondary text-xs self-start md:self-auto"
          >
            Explore Full Syllabus &rarr;
          </Link>
        </div>

        {/* Course Selector Tabs */}
        <div role="tablist" aria-label="Curriculum tracks" className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
          {FLAGSHIP_COURSES.map((track) => {
            const isSelected = selectedTrackId === track.id;
            return (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedTrackId(track.id)}
                className={`relative p-4 rounded-lg border text-left transition-colors flex flex-col justify-between gap-2 cursor-pointer ${
                  isSelected
                    ? 'border-emerald-500/80 text-neutral-900 dark:text-white'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#121215] text-neutral-600 dark:text-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="syllabus-track-active-bg"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-emerald-50/40 dark:bg-emerald-950/25 ring-1 ring-emerald-500/50 pointer-events-none"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-neutral-200/80 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                    {track.badge}
                  </span>
                  <span className="text-[11px] font-mono text-neutral-600 dark:text-neutral-400 tabular-nums">
                    {track.totalHours}
                  </span>
                </div>
                <span className="relative z-10 font-semibold text-xs sm:text-sm leading-snug line-clamp-2">
                  {track.trackName}
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentTrack.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Selected Course Overview Banner */}
            <div className="p-4 sm:p-5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#121215] mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm font-sans">
                    {currentTrack.trackName}
                  </h3>
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400 tabular-nums">
                    {currentTrack.totalModules} Core Modules • {currentTrack.totalProjects} Practical Projects • {currentTrack.totalHours} of Guided Learning
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/courses/${currentTrack.slug}`}
                  className="btn-primary text-xs py-1.5 px-3"
                >
                  Enroll in Course
                </Link>
              </div>
            </div>

            {/* Modules Accordion List */}
            <div className="space-y-3">
              {currentTrack.modules.map((mod) => {
                const isOpen = Boolean(openModuleIds[mod.id]);
                return (
                  <div
                    key={mod.id}
                    className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121215] overflow-hidden transition-colors"
                  >
                    {/* Accordion Header */}
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleModule(mod.id)}
                      className="w-full p-4 sm:p-5 flex items-start justify-between gap-4 text-left hover:bg-neutral-50 dark:hover:bg-[#18181b]/50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-start gap-3 sm:gap-4 min-w-0">
                        <span className="w-7 h-7 rounded bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-xs font-mono font-bold text-neutral-700 dark:text-neutral-300 flex-shrink-0 mt-0.5 tabular-nums">
                          {mod.moduleNumber}
                        </span>
                        <div className="min-w-0">
                          <h4 className="font-semibold text-sm sm:text-base text-neutral-900 dark:text-neutral-100">
                            {mod.title}
                          </h4>
                          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed max-w-3xl">
                            {mod.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0 pt-0.5">
                        <span className="text-xs font-mono text-neutral-500 hidden sm:inline tabular-nums">
                          {mod.totalTime}
                        </span>
                        <div className="w-6 h-6 rounded bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-400">
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </div>
                    </button>

                    {/* Animated Collapsible Content */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-neutral-100 dark:border-neutral-800/80 space-y-4">
                            {/* Module Deliverable Highlight */}
                            <div className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                                <span>
                                  <strong>Module Outcome:</strong> {mod.deliverable}
                                </span>
                              </div>
                              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold flex-shrink-0">
                                Practical Project
                              </span>
                            </div>

                            {/* Lesson Rows */}
                            <div className="space-y-1.5">
                              {mod.lessons.map((lesson, idx) => (
                                <div
                                  key={idx}
                                  className="p-2.5 rounded-md border border-neutral-100 dark:border-neutral-800/60 bg-neutral-50/50 dark:bg-[#0c0c0e] flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 text-xs hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="text-[10px] font-mono text-neutral-500 tabular-nums w-4 flex-shrink-0">
                                      {idx + 1}.
                                    </span>
                                    <span className="font-medium text-neutral-800 dark:text-neutral-200 truncate">
                                      {lesson.title}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap flex-shrink-0 pl-6 sm:pl-0">
                                    {getFormatBadge(lesson.type)}
                                    <span className="text-[11px] font-mono text-neutral-500 tabular-nums">
                                      {lesson.duration}
                                    </span>
                                    {lesson.isFree ? (
                                      <Link
                                        href={`/courses/${currentTrack.slug}`}
                                        className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-emerald-500 text-neutral-950 hover:bg-emerald-400 transition-colors"
                                      >
                                        Free Preview
                                      </Link>
                                    ) : (
                                      <span className="text-[10px] text-neutral-500 font-mono">Plus</span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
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
