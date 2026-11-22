'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  BookOpen,
  Video,
  FileText,
  CheckCircle2,
  RotateCcw,
  Users,
  Award,
  HelpCircle,
  Download,
  Terminal,
  Copy,
  Check,
  CornerDownLeft,
  ArrowUpRight,
} from 'lucide-react';

type TabMode = 'lesson' | 'cli' | 'live' | 'guide';

interface SubjectModule {
  id: string;
  shortSlug: string;
  label: string;
  courseTitle: string;
  lessonTitle: string;
  duration: string;
  instructor: string;
  cliCommand: string;
  keyPoints: string[];
  quizQuestion: string;
  quizOptions: string[];
  correctIndex: number;
  explanation: string;
}

interface TerminalEntry {
  id: string;
  command: string;
  lines: { text: string; tone?: 'default' | 'emerald' | 'amber' | 'muted' }[];
}

const SUBJECT_MODULES: Record<string, SubjectModule> = {
  finance: {
    id: 'finance',
    shortSlug: 'finance-04',
    label: 'Finance & Strategy',
    courseTitle: 'Business Strategy & Financial Modeling',
    lessonTitle: 'Lesson 04: Unit Economics & Compound Growth',
    duration: '14:20',
    instructor: 'Prof. Claire Bennett • Former VP Strategy',
    cliCommand: 'ndemy preview --track finance --lesson 04',
    keyPoints: [
      'LTV / CAC ratio measures long-term customer profitability (healthy target >= 3.0x).',
      'Payback period tracks how many months it takes to recover acquisition cost.',
      'Gross margin expansion compounds operating leverage at scale.',
    ],
    quizQuestion: 'If Customer LTV is $1,800 and CAC is $450, what is the LTV:CAC ratio?',
    quizOptions: [
      '2.5x (Needs improvement)',
      '4.0x (Strong unit economics)',
      '1.5x (Break-even)',
    ],
    correctIndex: 1,
    explanation:
      '$1,800 / $450 = 4.0x, indicating healthy, scalable unit economics above the 3.0x benchmark.',
  },
  design: {
    id: 'design',
    shortSlug: 'design-02',
    label: 'UI/UX & Design',
    courseTitle: 'Product Design & Visual Storytelling',
    lessonTitle: 'Lesson 02: Typographic Hierarchy & Contrast',
    duration: '11:45',
    instructor: 'Sophie Laurent • Principal Product Designer',
    cliCommand: 'ndemy preview --track design --lesson 02',
    keyPoints: [
      'Establish 3 clear visual levels: primary headline, scannable subhead, and body copy.',
      'WCAG AA requires at least 4.5:1 contrast ratio for standard body text.',
      'Consistent 8px spacing rhythm reduces cognitive load on dense screens.',
    ],
    quizQuestion: 'What is the minimum WCAG AA contrast ratio for normal body text?',
    quizOptions: ['2.5:1', '3.0:1', '4.5:1'],
    correctIndex: 2,
    explanation:
      'WCAG AA specifies a minimum 4.5:1 contrast ratio for normal text to ensure readability.',
  },
  'ai-data': {
    id: 'ai-data',
    shortSlug: 'applied-ai-03',
    label: 'Applied AI & Data',
    courseTitle: 'Applied AI & Data Literacy for Everyone',
    lessonTitle: 'Lesson 03: Structured Prompting & Evaluation',
    duration: '16:10',
    instructor: 'Dr. Sophia Vance • Applied AI Educator',
    cliCommand: 'ndemy preview --track ai-data --lesson 03',
    keyPoints: [
      'Define role, context, constraints, and output format for reliable results.',
      'Few-shot examples anchor tone and structure far better than abstract rules.',
      'Always verify factual claims against primary sources before publishing.',
    ],
    quizQuestion: 'Which technique most reliably standardizes the format of an AI output?',
    quizOptions: [
      'Few-shot examples with explicit schema',
      'Repeating the prompt twice',
      'Using all-caps',
    ],
    correctIndex: 0,
    explanation:
      'Providing 2-3 concrete input/output examples anchors structure and reduces formatting drift.',
  },
};

const CLI_PRESETS: { label: string; cmd: string }[] = [
  { label: 'tracks', cmd: 'ndemy tracks --featured' },
  { label: 'syllabus', cmd: 'ndemy syllabus finance' },
  { label: 'quiz', cmd: 'ndemy quiz --verify' },
  { label: 'cert', cmd: 'ndemy cert --status' },
];

function evaluateCliCommand(raw: string): TerminalEntry['lines'] {
  const cmd = raw.trim().toLowerCase();

  if (!cmd || cmd === 'help' || cmd === 'ndemy help' || cmd === 'ndemy --help') {
    return [
      { text: 'Ndemy Curriculum CLI v2.4 — Available commands:', tone: 'emerald' },
      { text: '  ndemy tracks --featured   List curated multi-discipline tracks', tone: 'default' },
      { text: '  ndemy syllabus finance    Inspect module breakdown & deliverables', tone: 'default' },
      { text: '  ndemy quiz --verify       Run sample knowledge-check validation', tone: 'default' },
      { text: '  ndemy cert --status       Check verified certificate readiness', tone: 'default' },
      { text: '  clear                     Reset terminal output history', tone: 'muted' },
    ];
  }

  if (cmd.includes('tracks')) {
    return [
      { text: '[CATALOG] 6 featured disciplines loaded (2,400+ courses total)', tone: 'muted' },
      { text: '  01  Business & Finance      24h 30m  |  4 modules  |  4.9/5', tone: 'default' },
      { text: '  02  UI/UX & Product Design  21h 40m  |  4 modules  |  4.9/5', tone: 'default' },
      { text: '  03  Applied AI & Data       18h 15m  |  4 modules  |  4.8/5', tone: 'default' },
      { text: '[OK] Run `ndemy syllabus finance` to inspect Lesson 01-04.', tone: 'emerald' },
    ];
  }

  if (cmd.includes('syllabus') || cmd.includes('preview')) {
    return [
      { text: '[SYLLABUS] Business Strategy & Financial Modeling (24h 30m)', tone: 'amber' },
      { text: '  M01  Competitive Strategy & Market Positioning    [Free Preview]', tone: 'emerald' },
      { text: '  M02  Unit Economics & 3-Statement Modeling        [Workbook + Quiz]', tone: 'default' },
      { text: '  M03  Executive Storytelling & Pitch Decks         [12-Slide Deck]', tone: 'default' },
      { text: '  M04  Capstone: Quarterly OKR & Operating Plan     [Verified Cert]', tone: 'default' },
    ];
  }

  if (cmd.includes('quiz')) {
    return [
      { text: '[CHECK] Running Unit Economics knowledge check (3 assertions)...', tone: 'muted' },
      { text: '  PASS  LTV ($1,800) / CAC ($450) == 4.0x           (12ms)', tone: 'emerald' },
      { text: '  PASS  Payback period < 12 months benchmark        (08ms)', tone: 'emerald' },
      { text: '  PASS  Gross margin >= 70% SaaS threshold          (06ms)', tone: 'emerald' },
      { text: '[OK] 3/3 passed — Module 04 unlocked.', tone: 'emerald' },
    ];
  }

  if (cmd.includes('cert')) {
    return [
      { text: '[CREDENTIAL] Ndemy Verified Certificate Telemetry', tone: 'amber' },
      { text: '  Track Progress:  68% (11 of 16 lessons completed)', tone: 'default' },
      { text: '  Capstone Review: Ready for instructor rubric check', tone: 'default' },
      { text: '  Credential ID:   NDEMY-2026-8841  [Shareable on LinkedIn]', tone: 'emerald' },
    ];
  }

  return [
    { text: `Command not recognized: "${raw.trim()}"`, tone: 'amber' },
    { text: 'Type `help` or click a preset above (tracks, syllabus, quiz, cert).', tone: 'muted' },
  ];
}

const INITIAL_HISTORY: TerminalEntry[] = [
  {
    id: 'init-1',
    command: 'ndemy tracks --featured',
    lines: evaluateCliCommand('ndemy tracks --featured'),
  },
];

const STUDY_GUIDES = [
  {
    name: 'Unit-Economics-Workbook.md',
    size: '2.4 MB',
    type: 'PDF & Markdown Guide',
    content:
      '# Unit Economics & Compound Growth Workbook\n\n- LTV / CAC target: >= 3.0x\n- Payback Period = CAC / Monthly Gross Margin per Customer\n- Gross Margin = (Revenue - COGS) / Revenue\n',
  },
  {
    name: 'Executive-Strategy-Templates.md',
    size: '1.1 MB',
    type: 'Strategy Template',
    content:
      '# Executive Strategy Memo Template\n\n1. Situation & Market Context\n2. Core Strategic Trade-off\n3. 36-Month Forecast & Milestones\n4. Key Risks & Mitigations\n',
  },
  {
    name: 'Course-Concept-Map.md',
    size: '840 KB',
    type: 'Visual Summary',
    content:
      '# Ndemy Course Concept Map\n\nModule 01: Competitive Moats -> Module 02: Financial Modeling -> Module 03: Executive Storytelling -> Module 04: Quarterly OKR Plan\n',
  },
];

const STUDIO_TABS: { id: TabMode; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'lesson', label: 'Interactive Lesson', shortLabel: 'Lesson', icon: BookOpen },
  { id: 'cli', label: 'Course CLI', shortLabel: 'CLI', icon: Terminal },
  { id: 'live', label: 'Live Class', shortLabel: 'Live', icon: Video },
  { id: 'guide', label: 'Study Guide', shortLabel: 'Guides', icon: FileText },
];

export default function HeroPlayerMockup() {
  const [activeTab, setActiveTab] = useState<TabMode>('lesson');
  const [activeSubject, setActiveSubject] = useState<string>('finance');
  const [selectedOption, setSelectedOption] = useState<number>(1);
  const [isChecking, setIsChecking] = useState(false);
  const [checkedResult, setCheckedResult] = useState<boolean | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [liveSeconds, setLiveSeconds] = useState(862); // 14:22
  const [copiedHeader, setCopiedHeader] = useState(false);

  // Course CLI Terminal state
  const [cliInput, setCliInput] = useState('');
  const [cliHistory, setCliHistory] = useState<TerminalEntry[]>(INITIAL_HISTORY);
  const [quickCliRan, setQuickCliRan] = useState(false);
  const [downloadedFiles, setDownloadedFiles] = useState<Record<string, boolean>>({});
  const terminalOutputRef = useRef<HTMLDivElement>(null);

  const current = SUBJECT_MODULES[activeSubject];

  useEffect(() => {
    if (!isPlaying || activeTab !== 'live') return;
    const timer = setInterval(() => {
      setLiveSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, activeTab]);

  useEffect(() => {
    if (terminalOutputRef.current) {
      terminalOutputRef.current.scrollTop = terminalOutputRef.current.scrollHeight;
    }
  }, [cliHistory]);

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleSubjectChange = (key: string) => {
    setActiveSubject(key);
    setSelectedOption(SUBJECT_MODULES[key].correctIndex);
    setCheckedResult(null);
    setQuickCliRan(false);
  };

  const handleCheckAnswer = () => {
    setIsChecking(true);
    setTimeout(() => {
      setIsChecking(false);
      setCheckedResult(selectedOption === current.correctIndex);
    }, 280);
  };

  const handleCopyCommand = () => {
    const textToCopy =
      activeTab === 'cli'
        ? cliHistory.map((e) => `$ ${e.command}\n${e.lines.map((l) => l.text).join('\n')}`).join('\n\n')
        : current.cliCommand;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy).catch(() => {});
    }
    setCopiedHeader(true);
    setTimeout(() => setCopiedHeader(false), 1800);
  };

  const runCliCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;
    if (trimmed.toLowerCase() === 'clear') {
      setCliHistory([]);
      setCliInput('');
      return;
    }
    const entry: TerminalEntry = {
      id: `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      command: trimmed,
      lines: evaluateCliCommand(trimmed),
    };
    setCliHistory((prev) => [...prev.slice(-4), entry]);
    setCliInput('');
  };

  const handleCliSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCliCommand(cliInput);
  };

  const handleDownloadGuide = (guide: (typeof STUDY_GUIDES)[number]) => {
    try {
      const blob = new Blob([guide.content], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = guide.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback visual confirmation
    }
    setDownloadedFiles((prev) => ({ ...prev, [guide.name]: true }));
  };

  return (
    <div className="w-full max-w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0c0c0e] shadow-xl overflow-hidden flex flex-col">
      {/* Row 1: Clean Window Title Bar (never collides with tabs on 390px mobile or 1440px desktop) */}
      <div className="px-3.5 sm:px-4 py-2.5 bg-neutral-100/90 dark:bg-[#121215] border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 flex-shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/75" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/75" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/75" />
          </div>
          <span className="text-[11px] font-mono text-neutral-600 dark:text-neutral-400 truncate">
            ndemy-studio // {activeTab === 'cli' ? 'curriculum-cli' : current.shortSlug}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopyCommand}
          className="flex-shrink-0 inline-flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-mono font-medium text-neutral-600 dark:text-neutral-300 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-400 dark:hover:border-neutral-500 transition-colors cursor-pointer"
          aria-label={activeTab === 'cli' ? 'Copy terminal output' : 'Copy CLI command'}
        >
          {copiedHeader ? (
            <>
              <Check className="w-3 h-3 text-emerald-500" />
              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Row 2: Dedicated Mode Switcher with Shared-Element Active Indicator */}
      <div
        role="tablist"
        aria-label="Hero learning studio modes"
        className="px-3 sm:px-4 py-2 bg-neutral-50 dark:bg-[#0f0f12] border-b border-neutral-200 dark:border-neutral-800 grid grid-cols-2 sm:flex sm:items-center gap-1"
      >
        {STUDIO_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors flex items-center justify-center sm:justify-start gap-1.5 cursor-pointer ${
                isActive
                  ? 'text-neutral-900 dark:text-white font-semibold'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="hero-studio-mode-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-md bg-white dark:bg-neutral-800 border border-neutral-200/90 dark:border-neutral-700 shadow-xs"
                />
              )}
              <Icon className="w-3.5 h-3.5 relative z-10 flex-shrink-0" />
              <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Panel Content with Smooth Mode Switch Transition */}
      <AnimatePresence mode="wait">
        {activeTab === 'lesson' && (
          <motion.div
            key="panel-lesson"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col"
          >
            {/* Subject Selector + Action */}
            <div className="px-3.5 sm:px-4 py-2 bg-neutral-50/70 dark:bg-[#101013] border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1 flex-wrap">
                {Object.values(SUBJECT_MODULES).map((subj) => {
                  const active = activeSubject === subj.id;
                  return (
                    <button
                      key={subj.id}
                      type="button"
                      onClick={() => handleSubjectChange(subj.id)}
                      className={`relative px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'text-emerald-800 dark:text-emerald-300 font-semibold'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hero-subject-pill"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className="absolute inset-0 rounded bg-emerald-500/15 border border-emerald-500/35"
                        />
                      )}
                      <span className="relative z-10">{subj.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCheckAnswer}
                disabled={isChecking}
                className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 active:translate-y-px text-white text-[11px] font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isChecking ? 'Checking...' : 'Check Understanding'}</span>
              </button>
            </div>

            {/* Lesson Body */}
            <div className="p-4 sm:p-5 space-y-3.5 bg-white dark:bg-[#09090b]">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold">
                    {current.courseTitle}
                  </div>
                  <h2 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-neutral-100 mt-0.5 leading-snug">
                    {current.lessonTitle}
                  </h2>
                  <div className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-0.5 tabular-nums">
                    {current.instructor} • {current.duration} HD Video + Quiz
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 flex-shrink-0">
                  Module 1 Free
                </span>
              </div>

              {/* Key Takeaways */}
              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#121215] p-3.5 space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-600 dark:text-neutral-400 font-semibold">
                  Key Takeaways
                </div>
                <ul className="space-y-1.5 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  {current.keyPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-600 dark:text-emerald-400 font-mono text-[11px] tabular-nums mt-0.5 flex-shrink-0">
                        0{i + 1}.
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interactive Knowledge Check */}
              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#121215] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    <span>Interactive Knowledge Check</span>
                  </span>
                  {checkedResult !== null && (
                    <button
                      type="button"
                      onClick={() => setCheckedResult(null)}
                      className="text-[11px] text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                <p className="text-xs font-medium text-neutral-900 dark:text-neutral-100 leading-relaxed">
                  {current.quizQuestion}
                </p>

                <div className="space-y-1.5">
                  {current.quizOptions.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedOption(idx);
                        setCheckedResult(null);
                      }}
                      className={`w-full text-left px-3 py-2 rounded border text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        selectedOption === idx
                          ? 'border-emerald-500 bg-emerald-500/10 text-neutral-900 dark:text-white font-medium'
                          : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#09090b] text-neutral-700 dark:text-neutral-300 hover:border-neutral-400 dark:hover:border-neutral-600'
                      }`}
                    >
                      <span>{opt}</span>
                      {selectedOption === idx && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                <AnimatePresence>
                  {checkedResult !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className={`p-2.5 rounded text-xs font-medium flex items-start gap-2 ${
                        checkedResult
                          ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/35'
                          : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="font-semibold">
                          {checkedResult
                            ? 'Correct! Knowledge check passed.'
                            : 'Not quite — try another option and check again.'}
                        </div>
                        <div className="text-[11px] opacity-90 mt-0.5 leading-relaxed">
                          {current.explanation}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Compact Quick CLI Strip (Intentional Curriculum Sandbox Link) */}
              <div className="rounded-lg bg-[#09090b] border border-neutral-800 p-3 font-mono text-[11px] text-neutral-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 overflow-x-auto">
                    <span className="text-emerald-400 select-none flex-shrink-0">$</span>
                    <code className="text-neutral-100 whitespace-nowrap">{current.cliCommand}</code>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setQuickCliRan(true);
                        runCliCommand(`ndemy syllabus ${current.id}`);
                      }}
                      className="px-2 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[10px] font-semibold transition-colors cursor-pointer"
                    >
                      Run
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('cli')}
                      className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[10px] transition-colors cursor-pointer"
                    >
                      Open CLI
                    </button>
                  </div>
                </div>
                {quickCliRan && (
                  <div className="text-[11px] text-emerald-400 border-t border-neutral-800 pt-1.5 leading-relaxed break-words">
                    [OK] Loaded {current.lessonTitle} — 100% ready in interactive sandbox.
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Status Bar */}
            <div className="px-4 py-2 bg-neutral-100 dark:bg-[#121215] border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2 text-[11px] font-mono text-neutral-600 dark:text-neutral-400">
              <span className="flex items-center gap-1.5 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                <span className="truncate">Multi-Format: Video • Quiz • PDF</span>
              </span>
              <span className="tabular-nums flex-shrink-0">Progress: 68%</span>
            </div>
          </motion.div>
        )}

        {activeTab === 'cli' && (
          <motion.div
            key="panel-cli"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col bg-[#09090b] text-neutral-100"
          >
            {/* Preset Command Strip */}
            <div className="px-3.5 sm:px-4 py-2.5 bg-[#121215] border-b border-neutral-800 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 mr-1">
                  Presets:
                </span>
                {CLI_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => runCliCommand(preset.cmd)}
                    className="px-2 py-1 rounded text-[11px] font-mono bg-neutral-900 hover:bg-neutral-800 text-neutral-200 hover:text-emerald-300 border border-neutral-800 hover:border-emerald-500/40 transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCliHistory(INITIAL_HISTORY)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Scrollable Monospace Terminal Viewport */}
            <div
              ref={terminalOutputRef}
              className="p-4 sm:p-5 font-mono text-[11px] sm:text-xs leading-[1.65] space-y-4 min-h-[280px] max-h-[340px] overflow-y-auto overflow-x-auto tabular-nums"
            >
              {cliHistory.length === 0 ? (
                <div className="text-neutral-500">
                  Terminal cleared. Click a preset above or type <code className="text-emerald-400">help</code> below.
                </div>
              ) : (
                cliHistory.map((entry) => (
                  <div key={entry.id} className="space-y-1">
                    <div className="flex items-start gap-2 text-neutral-100">
                      <span className="text-emerald-400 select-none flex-shrink-0">$</span>
                      <span className="font-semibold break-all">{entry.command}</span>
                    </div>
                    <div className="pl-4 space-y-0.5">
                      {entry.lines.map((line, idx) => (
                        <div
                          key={idx}
                          className={`whitespace-pre-wrap break-words ${
                            line.tone === 'emerald'
                              ? 'text-emerald-400'
                              : line.tone === 'amber'
                              ? 'text-amber-400'
                              : line.tone === 'muted'
                              ? 'text-neutral-400'
                              : 'text-neutral-200'
                          }`}
                        >
                          {line.text}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Interactive Prompt Form */}
            <form
              onSubmit={handleCliSubmit}
              className="px-3.5 sm:px-4 py-2.5 bg-[#121215] border-t border-neutral-800 flex items-center gap-2 font-mono text-xs"
            >
              <span className="text-emerald-400 select-none flex-shrink-0 text-[11px]">
                ndemy@cli:~$
              </span>
              <input
                type="text"
                value={cliInput}
                onChange={(e) => setCliInput(e.target.value)}
                placeholder="Type help, tracks, syllabus, quiz, cert, or clear..."
                aria-label="Run Ndemy CLI command"
                className="flex-1 min-w-0 bg-transparent text-neutral-100 placeholder-neutral-500 text-xs focus:outline-none"
              />
              <button
                type="submit"
                className="flex-shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <span>Run</span>
                <CornerDownLeft className="w-3 h-3" />
              </button>
            </form>
          </motion.div>
        )}

        {activeTab === 'live' && (
          <motion.div
            key="panel-live"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="p-4 sm:p-5 bg-[#09090b] text-white space-y-4"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-mono font-semibold uppercase">
                <span className={`w-1.5 h-1.5 rounded-full bg-rose-500 ${isPlaying ? 'animate-pulse' : ''}`} />
                LIVE CLASSROOM PREVIEW
              </span>
              <span className="text-xs font-mono text-neutral-300 flex items-center gap-1.5 tabular-nums">
                <Users className="w-3.5 h-3.5 text-emerald-400" />
                142 learners online • {formatTimer(liveSeconds)}
              </span>
            </div>

            <div className="rounded-lg bg-[#121215] border border-neutral-800 p-4 sm:p-5 flex flex-col justify-between gap-5 min-h-[240px]">
              <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-400 font-mono">
                <span>Cohort Session #04 • Interactive Q&amp;A</span>
                <span className="tabular-nums text-emerald-400">
                  {isPlaying ? 'Streaming 1080p' : 'Paused'}
                </span>
              </div>

              <div className="space-y-3 text-center max-w-md mx-auto">
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  aria-label={isPlaying ? 'Pause live preview' : 'Play live preview'}
                  className="w-12 h-12 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 flex items-center justify-center mx-auto text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>
                <div className="text-sm font-semibold text-white leading-snug">
                  Weekly Live Workshop: Building Your 2026 Career &amp; Skill Roadmap
                </div>
                <div className="text-xs text-neutral-400 leading-relaxed">
                  Live instructor feedback, real-time polls, and breakout study groups.
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] font-mono text-neutral-400 pt-3 border-t border-neutral-800">
                <span>Next Session: Thu 7:00 PM EST</span>
                <Link
                  href="/live-classes"
                  className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
                >
                  <span>Reserve Live Seat</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'guide' && (
          <motion.div
            key="panel-guide"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="p-4 sm:p-5 bg-white dark:bg-[#09090b] space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold">
                  Downloadable Course Resources
                </div>
                <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mt-0.5">
                  Included Study Guides, Workbooks &amp; Certificates
                </h2>
              </div>
              <Award className="w-5 h-5 text-amber-500 flex-shrink-0" />
            </div>

            <div className="space-y-2">
              {STUDY_GUIDES.map((file) => {
                const isDone = Boolean(downloadedFiles[file.name]);
                return (
                  <div
                    key={file.name}
                    className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#121215] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-neutral-900 dark:text-neutral-100 truncate">
                          {file.name}
                        </div>
                        <div className="text-[10px] font-mono text-neutral-500 tabular-nums">
                          {file.type} • {file.size}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadGuide(file)}
                      className={`flex-shrink-0 px-2.5 py-1.5 rounded text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isDone
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                          : 'bg-neutral-200/80 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3 h-3" />
                          <span>Download</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-[11px] font-mono text-neutral-500">
              <span>All workbooks unlocked with Free Starter</span>
              <Link
                href="/courses"
                className="text-emerald-700 dark:text-emerald-400 hover:underline font-semibold"
              >
                Browse Library &rarr;
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
