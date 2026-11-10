'use client';

import React, { useState } from 'react';
import { ExternalLink, Github, CheckCircle2, ArrowUpRight, Star, Terminal, Layers } from 'lucide-react';

interface StudentProject {
  id: string;
  title: string;
  category: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  summary: string;
  student: {
    name: string;
    roleBefore: string;
    roleAfter: string;
    company: string;
    avatar: string;
    quote: string;
  };
  demoUrl: string;
  repoUrl: string;
}

const PROJECTS: StudentProject[] = [
  {
    id: 'raft-kv',
    title: 'Distributed Raft Consensus KV Engine & Visualizer',
    category: 'Distributed Systems',
    stack: ['Go', 'Raft Protocol', 'gRPC', 'Docker', 'React'],
    metrics: [
      { label: 'Max Ingestion Throughput', value: '85,000 ops/sec' },
      { label: 'Split-Brain Recovery', value: '< 250ms' },
      { label: 'Jepsen Verification', value: '100% Pass' },
    ],
    summary: 'A fault-tolerant key-value store implementing full Raft consensus (leader election, log replication, snapshotting) with a real-time web visualizer showing partition dynamics.',
    student: {
      name: 'Alex Chen',
      roleBefore: 'Backend Developer',
      roleAfter: 'Staff Distributed Systems Engineer',
      company: 'Datadog',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
      quote: 'The distributed systems curriculum completely transformed my mental model of consensus and networking. The line-by-line staff code reviews were more rigorous than internal enterprise PRs.',
    },
    demoUrl: 'https://github.com',
    repoUrl: 'https://github.com',
  },
  {
    id: 'enterprise-rbac',
    title: 'Enterprise Multi-Tenant SaaS with Bitwise RBAC & Caching',
    category: 'Full-Stack Architecture',
    stack: ['Next.js 15', 'TypeScript 5', 'PostgreSQL', 'Redis', 'Prisma'],
    metrics: [
      { label: 'Permission Check Latency', value: '0.4ms' },
      { label: 'Tenant Isolation', value: 'Strict Schema-level' },
      { label: 'Rate Limiting Quota', value: '100k req/min' },
    ],
    summary: 'Production enterprise SaaS engine featuring bitwise permission authorization masks, sliding window rate limiters, multi-tenant Prisma schemas, and optimistic UI mutations.',
    student: {
      name: 'Priya Sharma',
      roleBefore: 'Frontend Engineer',
      roleAfter: 'Founding Engineer',
      company: 'ScaleOps',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&auto=format&fit=crop&q=80',
      quote: 'I went from surface-level tutorial knowledge to building scalable multi-tenant architectures and tuning Postgres query planners. I was hired as Founding Engineer directly after showing this capstone.',
    },
    demoUrl: 'https://github.com',
    repoUrl: 'https://github.com',
  },
  {
    id: 'financial-pipeline',
    title: 'High-Throughput Financial Event Processing Engine',
    category: 'High Performance & Rust',
    stack: ['Rust', 'Tokio', 'Apache Kafka', 'TimescaleDB', 'Prometheus'],
    metrics: [
      { label: 'Event Latency (p99)', value: '1.2ms' },
      { label: 'Zero-Copy Parsing', value: '100%' },
      { label: 'Memory Footprint', value: '18MB' },
    ],
    summary: 'A sub-millisecond financial transaction telemetry pipeline built in async Rust with zero memory allocations, handling concurrent broker streams and persistence.',
    student: {
      name: 'Marcus Lindqvist',
      roleBefore: 'Systems Developer',
      roleAfter: 'Senior Backend Engineer',
      company: 'Klarna',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&auto=format&fit=crop&q=80',
      quote: 'Ndemy does not pull punches. You are forced to master ownership, async runtimes, and memory layouts. The capstone was the exact centerpiece that secured my Senior offer.',
    },
    demoUrl: 'https://github.com',
    repoUrl: 'https://github.com',
  },
  {
    id: 'ai-swarm',
    title: 'Self-Healing Autonomous Agent Swarm with LangGraph',
    category: 'AI Systems',
    stack: ['Python 3.12', 'LangGraph', 'FastAPI', 'MCP Protocol', 'ChromaDB'],
    metrics: [
      { label: 'Agent Tool Accuracy', value: '97.8%' },
      { label: 'Cyclic Graph State', value: 'Zero Memory Leaks' },
      { label: 'Recovery from Error', value: 'Automatic Self-Heal' },
    ],
    summary: 'A multi-agent research swarm with dynamic hierarchical supervision, Model Context Protocol (MCP) clients, and persistent SQLite checkpointing for reliable reasoning.',
    student: {
      name: 'Dr. Sarah Connor',
      roleBefore: 'Data Scientist',
      roleAfter: 'Lead AI Systems Architect',
      company: 'CortexAI Labs',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80',
      quote: 'The MCP server integration and LangGraph state management modules demystified agent architecture completely. I deployed our enterprise agent swarm within two weeks of graduating.',
    },
    demoUrl: 'https://github.com',
    repoUrl: 'https://github.com',
  },
];

export default function ProjectShowcase() {
  const [selectedProjectId, setSelectedProjectId] = useState<string>('raft-kv');
  const project = PROJECTS.find((p) => p.id === selectedProjectId) || PROJECTS[0];

  return (
    <section className="py-16 sm:py-20 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#09090b] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl space-y-2 mb-10">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950/80 text-sky-800 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
              Student Capstones & Proven Outcomes
            </span>
            <span className="text-xs text-neutral-500 font-mono">Real Deliverables Shipped</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            What our graduates actually build and ship.
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Forget toy todo apps. Every student graduates with production-grade engineering artifacts, audited codebases, and measurable career acceleration.
          </p>
        </div>

        {/* Tabbed Capstone Selector Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-8">
          {PROJECTS.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProjectId(p.id)}
              className={`p-3.5 rounded-lg border text-left transition-all ${
                selectedProjectId === p.id
                  ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20 text-neutral-900 dark:text-white'
                  : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#121215] text-neutral-600 dark:text-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600'
              }`}
            >
              <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold uppercase">
                {p.category}
              </div>
              <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate mt-1">
                {p.title}
              </div>
              <div className="text-[11px] text-neutral-500 truncate mt-0.5">
                by {p.student.name}
              </div>
            </button>
          ))}
        </div>

        {/* Active Capstone Detail Workspace Box */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#121215] p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Project Telemetry & Architecture */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                    {project.category}
                  </span>
                  <span className="text-xs text-neutral-400 font-mono">• Capstone Deliverable</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                  {project.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-2 leading-relaxed">
                  {project.summary}
                </p>
              </div>

              {/* Tech Stack Pills */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-mono uppercase text-neutral-500 font-medium">
                  Verified Tech Stack:
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  {project.stack.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded text-xs font-mono bg-white dark:bg-[#18181b] border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Performance / Benchmark KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {project.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="p-3 rounded-md bg-white dark:bg-[#0c0c0e] border border-neutral-200 dark:border-neutral-800/80 font-mono"
                  >
                    <div className="text-[10px] text-neutral-400 truncate">{m.label}</div>
                    <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Student Career Transition Card */}
            <div className="lg:col-span-5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#18181b] p-6 space-y-5">
              {/* Student Header */}
              <div className="flex items-center gap-3">
                <img
                  src={project.student.avatar}
                  alt={project.student.name}
                  className="w-12 h-12 rounded-full object-cover border border-neutral-300 dark:border-neutral-700"
                />
                <div>
                  <h4 className="font-semibold text-sm text-neutral-900 dark:text-neutral-100">
                    {project.student.name}
                  </h4>
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono font-medium">
                    Now {project.student.roleAfter} @ {project.student.company}
                  </div>
                </div>
              </div>

              {/* Transition pill */}
              <div className="p-2.5 rounded bg-neutral-50 dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 text-[11px] font-mono flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                <span>Before: {project.student.roleBefore}</span>
                <span className="text-emerald-500 font-bold">&rarr;</span>
                <span className="text-neutral-900 dark:text-neutral-100 font-semibold">
                  {project.student.roleAfter}
                </span>
              </div>

              {/* Quote */}
              <blockquote className="text-xs text-neutral-600 dark:text-neutral-300 italic leading-relaxed">
                &ldquo;{project.student.quote}&rdquo;
              </blockquote>

              {/* Verification Stamp */}
              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-[11px] text-neutral-500">
                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verified Graduate Review</span>
                </div>
                <span className="font-mono text-[10px]">Cohort 2025</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
