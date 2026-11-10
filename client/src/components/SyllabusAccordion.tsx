'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp, Play, Code, FileText, CheckCircle2, Clock, Layers, Sparkles, Download } from 'lucide-react';

interface LessonItem {
  title: string;
  duration: string;
  type: 'code' | 'video' | 'spec' | 'lab';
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

interface TrackSyllabus {
  id: string;
  trackName: string;
  badge: string;
  totalHours: string;
  totalModules: number;
  totalProjects: number;
  slug: string;
  modules: SyllabusModule[];
}

const FLAGSHIP_TRACKS: TrackSyllabus[] = [
  {
    id: 'ts-arch',
    trackName: 'Full-Stack TypeScript & Next.js 15 Enterprise Architecture',
    badge: 'Flagship Curriculum',
    totalHours: '28h 45m',
    totalModules: 5,
    totalProjects: 4,
    slug: 'nextjs-15-enterprise-production-architecture',
    modules: [
      {
        id: 'mod-1',
        moduleNumber: '01',
        title: 'React 19 & RSC Mental Models: Streaming SSR & Server Actions',
        description: 'Master the boundary between client and server components, streaming Suspense waterfalls, and optimistic form mutations.',
        totalTime: '5h 15m',
        deliverable: 'High-speed streaming dashboard with optimistic mutations & zero layout shift',
        lessons: [
          { title: 'Deconstructing RSC vs SSR: The Compilation & Execution Pipeline', duration: '35m', type: 'video', isFree: true },
          { title: 'Interactive Lab: Profiling React 19 Suspense Waterfalls', duration: '45m', type: 'lab', isFree: true },
          { title: 'Server Actions with Type-Safe Zod Validation & Error Enums', duration: '50m', type: 'code' },
          { title: 'RFC Architecture Spec: Streaming SSR Edge Network Topology', duration: '25m', type: 'spec' },
        ],
      },
      {
        id: 'mod-2',
        moduleNumber: '02',
        title: 'Multi-Tenant Security: Custom RBAC Engine & Session Cryptography',
        description: 'Design and code a zero-trust permissions engine with bitwise authorization masks and distributed session revocation.',
        totalTime: '6h 30m',
        deliverable: 'Production-ready RBAC authorization middleware with bitwise permission checks',
        lessons: [
          { title: 'Session Cryptography: Rotating JWTs vs Stateful Redis Sessions', duration: '40m', type: 'video' },
          { title: 'Interactive Lab: Building Bitwise Role-Based Access Control (RBAC)', duration: '65m', type: 'lab' },
          { title: 'CSRF, SSRF & Cross-Tenant Data Leak Vulnerability Teardown', duration: '45m', type: 'code' },
          { title: 'Verifiable Blueprint: Multi-Tenant Data Isolation Strategy', duration: '30m', type: 'spec' },
        ],
      },
      {
        id: 'mod-3',
        moduleNumber: '03',
        title: 'Distributed State & Rate Limiting: Redis ZSET Sliding Window',
        description: 'Implement distributed locking, atomic rate limiters, and stale-while-revalidate cache invalidators.',
        totalTime: '5h 50m',
        deliverable: 'In-memory sliding window rate limiter with microsecond latency benchmarks',
        lessons: [
          { title: 'Sliding Window Log vs Token Bucket: Algorithm Deep-Dive', duration: '40m', type: 'video' },
          { title: 'Interactive Lab: Writing Atomic Lua Scripts in Redis Clusters', duration: '60m', type: 'lab' },
          { title: 'Thundering Herd Cache Invalidation & Distributed Redlock', duration: '55m', type: 'code' },
          { title: 'Production Load Test Harness: 100,000 req/sec k6 Benchmarks', duration: '35m', type: 'code' },
        ],
      },
      {
        id: 'mod-4',
        moduleNumber: '04',
        title: 'PostgreSQL Internals: Connection Pooling, Indexing & WAL',
        description: 'Master write-ahead logging, B-Tree vs BRIN indexes, query execution plans, and zero-downtime schema migrations.',
        totalTime: '5h 40m',
        deliverable: 'Prisma schema tuned for 10M rows with partitioned indexes & pgBouncer pooling',
        lessons: [
          { title: 'Postgres Under the Hood: Heap Tables, WAL, and MVCC Concurrency', duration: '45m', type: 'video' },
          { title: 'Interactive Lab: Query Plan EXPLAIN ANALYZE Optimization', duration: '55m', type: 'lab' },
          { title: 'Zero-Downtime Database Migrations with Dual-Writing Pipelines', duration: '50m', type: 'code' },
          { title: 'Technical Spec: Connection Pooling Sizing with PgBouncer', duration: '30m', type: 'spec' },
        ],
      },
      {
        id: 'mod-5',
        moduleNumber: '05',
        title: 'Production Observability & Capstone Deployment',
        description: 'Instrument OpenTelemetry tracing, configure Docker multi-stage builds, and deploy live to edge environments.',
        totalTime: '5h 30m',
        deliverable: 'Deployed production SaaS template on custom staging domain with full CI/CD pipeline',
        lessons: [
          { title: 'OpenTelemetry Distributed Tracing & Grafana Telemetry Dashboards', duration: '45m', type: 'video' },
          { title: 'Interactive Lab: Multi-Stage Dockerfile Size Optimization (<80MB)', duration: '40m', type: 'lab' },
          { title: 'Senior Staff Engineer PR Teardown & Code Review Checklist', duration: '50m', type: 'spec' },
          { title: 'Capstone Defense: Live Staging Deployment & Test Verification', duration: '60m', type: 'code' },
        ],
      },
    ],
  },
  {
    id: 'dist-sys',
    trackName: 'Distributed Systems Architecture & Raft Consensus in Go',
    badge: 'Advanced Systems',
    totalHours: '32h 10m',
    totalModules: 4,
    totalProjects: 3,
    slug: 'distributed-systems-design',
    modules: [
      {
        id: 'ds-1',
        moduleNumber: '01',
        title: 'Consistency, PACELC & Network Partitions',
        description: 'Deconstruct CAP, linearizability vs sequential consistency, and network partitions with Jepsen tests.',
        totalTime: '7h 15m',
        deliverable: 'Deterministic network partition simulator and clock skew benchmark',
        lessons: [
          { title: 'Deconstructing CAP, PACELC and Real Latency Costs', duration: '45m', type: 'video', isFree: true },
          { title: 'Raft Consensus State Machine Architecture Blueprint', duration: '35m', type: 'spec', isFree: true },
          { title: 'Interactive Lab: Simulating Split-Brain Scenarios in Go', duration: '60m', type: 'lab' },
        ],
      },
      {
        id: 'ds-2',
        moduleNumber: '02',
        title: 'Raft Consensus Protocol: Leader Election & Log Replication',
        description: 'Build a production-grade distributed consensus engine from scratch using Go channels and gRPC.',
        totalTime: '9h 30m',
        deliverable: 'Complete Go Raft library passing all randomized leader election tests',
        lessons: [
          { title: 'Leader Election State Machine & Randomized Term Timers', duration: '55m', type: 'video' },
          { title: 'Interactive Lab: AppendEntries RPC and Commit Index Synchronization', duration: '75m', type: 'lab' },
          { title: 'Snapshotting & Log Compaction Under Heavy Ingestion', duration: '60m', type: 'code' },
        ],
      },
    ],
  },
  {
    id: 'ai-agents',
    trackName: 'Full-Stack AI Agent Engineering with LangGraph & MCP',
    badge: 'AI Systems',
    totalHours: '24h 30m',
    totalModules: 4,
    totalProjects: 4,
    slug: 'ai-agent-engineering-mastery',
    modules: [
      {
        id: 'ai-1',
        moduleNumber: '01',
        title: 'Foundations of Autonomous Agents: Cyclic Graphs & State',
        description: 'Architect deterministic state machines for LLM agents using LangGraph and function calling schemas.',
        totalTime: '6h 00m',
        deliverable: 'Tool-calling autonomous research agent with persistent SQLite checkpointing',
        lessons: [
          { title: 'Welcome & Agent Architecture Blueprint', duration: '30m', type: 'video', isFree: true },
          { title: 'Interactive Lab: Deterministic State Management with LangGraph', duration: '55m', type: 'lab', isFree: true },
          { title: 'Model Context Protocol (MCP) Server Integration', duration: '50m', type: 'code' },
        ],
      },
    ],
  },
];

interface SyllabusAccordionProps {
  onPreviewLesson?: (lessonTitle: string) => void;
}

export default function SyllabusAccordion({ onPreviewLesson }: SyllabusAccordionProps) {
  const [selectedTrackIndex, setSelectedTrackIndex] = useState(0);
  const [openModuleIds, setOpenModuleIds] = useState<Record<string, boolean>>({
    'mod-1': true,
    'mod-2': true,
  });

  const currentTrack = FLAGSHIP_TRACKS[selectedTrackIndex];

  const toggleModule = (modId: string) => {
    setOpenModuleIds((prev) => ({
      ...prev,
      [modId]: !prev[modId],
    }));
  };

  const getFormatBadge = (type: LessonItem['type']) => {
    switch (type) {
      case 'code':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-sky-950/60 text-sky-300 border border-sky-800/60">
            <Code className="w-2.5 h-2.5" />
            Code Exercise
          </span>
        );
      case 'lab':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
            <CheckCircle2 className="w-2.5 h-2.5" />
            In-Browser Lab
          </span>
        );
      case 'spec':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-950/60 text-amber-300 border border-amber-800/60">
            <FileText className="w-2.5 h-2.5" />
            RFC Blueprint
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-neutral-800 text-neutral-300 border border-neutral-700">
            <Play className="w-2.5 h-2.5" />
            Video Stream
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
              <span className="text-xs text-neutral-500 font-mono">Verified Engineering Syllabi</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              No generic theory. Concrete software deliverables.
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Every single module culminates in shippable code, benchmarked unit tests, and production blueprints reviewed by staff engineers.
            </p>
          </div>

          <Link
            href={`/courses/${currentTrack.slug}`}
            className="btn-secondary text-xs self-start md:self-auto"
          >
            Explore Full Track Syllabus &rarr;
          </Link>
        </div>

        {/* Track Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 border-b border-neutral-200 dark:border-neutral-800">
          {FLAGSHIP_TRACKS.map((track, idx) => (
            <button
              key={track.id}
              onClick={() => setSelectedTrackIndex(idx)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium font-mono whitespace-nowrap transition-colors flex items-center gap-2 ${
                selectedTrackIndex === idx
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-semibold'
                  : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white border border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <span>{track.trackName}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-sans ${
                selectedTrackIndex === idx
                  ? 'bg-neutral-800 dark:bg-neutral-200 text-neutral-200 dark:text-neutral-900'
                  : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500'
              }`}>
                {track.totalHours}
              </span>
            </button>
          ))}
        </div>

        {/* Selected Track Overview Banner */}
        <div className="p-4 sm:p-5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#121215] mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm font-sans">
                {currentTrack.trackName}
              </h3>
              <p className="text-[11px] text-neutral-500">
                {currentTrack.totalModules} Core Modules • {currentTrack.totalProjects} Production Capstones • {currentTrack.totalHours} of Hands-On Engineering
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/courses/${currentTrack.slug}`}
              className="btn-primary text-xs py-1.5 px-3"
            >
              Enroll in Track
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
                className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121215] overflow-hidden transition-all duration-150"
              >
                {/* Accordion Header */}
                <button
                  onClick={() => toggleModule(mod.id)}
                  className="w-full p-4 sm:p-5 flex items-start justify-between gap-4 text-left hover:bg-neutral-50 dark:hover:bg-[#18181b]/50 transition-colors"
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <span className="w-7 h-7 rounded bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-xs font-mono font-bold text-neutral-700 dark:text-neutral-300 flex-shrink-0 mt-0.5">
                      {mod.moduleNumber}
                    </span>
                    <div>
                      <h4 className="font-semibold text-sm sm:text-base text-neutral-900 dark:text-neutral-100">
                        {mod.title}
                      </h4>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed max-w-3xl">
                        {mod.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0 pt-0.5">
                    <span className="text-xs font-mono text-neutral-400 hidden sm:inline tabular-nums">
                      {mod.totalTime}
                    </span>
                    <div className="w-6 h-6 rounded bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-500">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </button>

                {/* Collapsible Content */}
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-neutral-100 dark:border-neutral-800/80 space-y-4">
                    {/* Module Deliverable Highlight */}
                    <div className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 flex items-start sm:items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                        <Sparkles className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        <span>
                          <strong>Module Deliverable:</strong> {mod.deliverable}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold flex-shrink-0">
                        Graded Lab
                      </span>
                    </div>

                    {/* Lesson Rows */}
                    <div className="space-y-1.5">
                      {mod.lessons.map((lesson, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-md border border-neutral-100 dark:border-neutral-800/60 bg-neutral-50/50 dark:bg-[#0c0c0e] flex items-center justify-between gap-3 text-xs hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-[10px] font-mono text-neutral-400 tabular-nums w-4">
                              {idx + 1}.
                            </span>
                            <span className="font-medium text-neutral-800 dark:text-neutral-200 truncate">
                              {lesson.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5 flex-shrink-0">
                            {getFormatBadge(lesson.type)}
                            <span className="text-[11px] font-mono text-neutral-400 tabular-nums">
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
                              <span className="text-[10px] text-neutral-400 font-mono">Pro</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
