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

  const getFormatBadge = (type: LessonItem['type']) => {
    switch (type) {
      case 'video':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-blue-50 dark:bg-blue-950/40 text-[#1D4ED8] dark:text-[#93C5FD]">
            <Play className="w-3 h-3" /> Video
          </span>
        );
      case 'quiz':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-emerald-50 dark:bg-emerald-950/40 text-[#059669] dark:text-[#6EE7B7]">
            <HelpCircle className="w-3 h-3" /> Quiz
          </span>
        );
      case 'workbook':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-amber-50 dark:bg-amber-950/40 text-[#B45309] dark:text-[#FCD34D]">
            <BookOpen className="w-3 h-3" /> Workbook
          </span>
        );
      case 'guide':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-[#F3F1EC] dark:bg-[#1D212B] text-[#4B5563] dark:text-[#D1D5DB]">
            <FileText className="w-3 h-3" /> Study guide
          </span>
        );
    }
  };

  return (
    <section className="py-20 sm:py-28 border-b border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-[65ch]">
            <span className="inline-block text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
              Inside the curriculum
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111318] dark:text-[#F4F5F7]">
              Clear structure. Real-world outcomes.
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#9CA3AF] leading-[1.65]">
              Every Ndemy course pairs concise video lessons with downloadable study guides,
              interactive quizzes, and hands-on projects.
            </p>
          </div>

          <Link
            href={`/courses/${currentTrack.slug}`}
            className="btn-secondary text-sm self-start md:self-auto"
          >
            Explore full syllabus &rarr;
          </Link>
        </div>

        {/* Course Selector Tabs */}
        <div
          role="tablist"
          aria-label="Curriculum tracks"
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10"
        >
          {FLAGSHIP_COURSES.map((track) => {
            const isSelected = selectedTrackId === track.id;
            return (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedTrackId(track.id)}
                className={`relative p-5 rounded-xl border text-left transition-colors flex flex-col justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'border-[#1D4ED8] dark:border-[#3B82F6] text-[#111318] dark:text-[#F4F5F7]'
                    : 'border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] text-[#4B5563] dark:text-[#9CA3AF] hover:border-[#C7C3BA] dark:hover:border-[#3E4656]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="syllabus-track-active-bg"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-white dark:bg-[#14171D] ring-1 ring-[#1D4ED8] dark:ring-[#3B82F6] pointer-events-none"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                    {track.badge}
                  </span>
                  <span className="text-xs font-mono text-[#6B7280] tabular-nums">
                    {track.totalHours}
                  </span>
                </div>
                <span className="relative z-10 font-display font-semibold text-sm sm:text-base leading-snug line-clamp-2">
                  {track.trackName}
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentTrack.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          >
            {/* Selected Course Overview Banner */}
            <div className="p-5 sm:p-6 rounded-xl border border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] dark:bg-[#1D4ED8]/20 text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center flex-shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-[#111318] dark:text-[#F4F5F7] text-base">
                    {currentTrack.trackName}
                  </h3>
                  <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] font-mono tabular-nums mt-0.5">
                    {currentTrack.totalModules} Core Modules • {currentTrack.totalProjects} Practical
                    Projects • {currentTrack.totalHours}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {onPreviewLesson && (
                  <button
                    type="button"
                    onClick={onPreviewLesson}
                    className="btn-secondary text-xs px-3.5 py-2"
                  >
                    Preview Lesson 1
                  </button>
                )}
                <Link
                  href={`/courses/${currentTrack.slug}`}
                  className="btn-primary text-xs px-4 py-2"
                >
                  Enroll in course
                </Link>
              </div>
            </div>

            {/* GPU-Animated Accordion List */}
            <div className="space-y-4">
              {currentTrack.modules.map((mod) => {
                const isOpen = Boolean(openModuleIds[mod.id]);
                return (
                  <div
                    key={mod.id}
                    className="rounded-xl border border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] overflow-hidden transition-colors"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleModule(mod.id)}
                      className="w-full p-5 sm:p-6 flex items-start justify-between gap-4 text-left hover:bg-[#FAF9F6] dark:hover:bg-[#1D212B]/50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-[#F3F1EC] dark:bg-[#1D212B] flex items-center justify-center text-xs font-mono font-semibold text-[#111318] dark:text-[#F4F5F7] flex-shrink-0 mt-0.5 tabular-nums">
                          {mod.moduleNumber}
                        </span>
                        <div className="min-w-0 space-y-1.5">
                          <h4 className="font-display font-semibold text-base text-[#111318] dark:text-[#F4F5F7]">
                            {mod.title}
                          </h4>
                          <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-[1.6] max-w-[65ch]">
                            {mod.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0 pt-1">
                        <span className="text-xs font-mono text-[#6B7280] hidden sm:inline tabular-nums">
                          {mod.totalTime}
                        </span>
                        <div className="w-7 h-7 rounded-lg bg-[#F3F1EC] dark:bg-[#1D212B] flex items-center justify-center text-[#4B5563] dark:text-[#9CA3AF]">
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </div>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-[#E7E5E0] dark:border-[#242933] space-y-4">
                          <div className="p-3.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/50 flex items-center gap-2.5 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
                            <Sparkles className="w-4 h-4 text-[#059669] dark:text-[#10B981] flex-shrink-0" />
                            <span>
                              <strong>Module outcome:</strong> {mod.deliverable}
                            </span>
                          </div>

                          <div className="divide-y divide-[#F3F1EC] dark:divide-[#1D212B] rounded-lg border border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12]">
                            {mod.lessons.map((lesson, idx) => (
                              <div
                                key={idx}
                                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 text-sm"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="text-xs font-mono text-[#6B7280] tabular-nums w-5 flex-shrink-0">
                                    {idx + 1}.
                                  </span>
                                  <span className="font-medium text-[#111318] dark:text-[#F4F5F7] truncate">
                                    {lesson.title}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap flex-shrink-0 pl-8 sm:pl-0">
                                  {getFormatBadge(lesson.type)}
                                  <span className="text-xs font-mono text-[#6B7280] tabular-nums">
                                    {lesson.duration}
                                  </span>
                                  {lesson.isFree && (
                                    <Link
                                      href={`/courses/${currentTrack.slug}`}
                                      className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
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
