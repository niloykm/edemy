'use client';

import React from 'react';
import { Network, Terminal, Rocket, Check, ArrowRight, ShieldCheck, GitPullRequest, Laptop } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Deep Theory & Architecture Blueprints',
    tagline: 'Deconstruct before you construct',
    description: 'We tear down production RFCs, distributed consensus protocols, and memory layouts with animated state machines and verified architecture maps.',
    icon: Network,
    badge: 'Step 01: Concept Map',
    features: [
      'Interactive architecture topology diagrams',
      'Memory layout & network partition breakdowns',
      'Downloadable system RFCs & cheatsheets',
    ],
    mockUI: {
      type: 'spec',
      header: 'RFC 9110 // HTTP Semantics & Edge Caching',
      lines: [
        'Client -> Cloudflare Worker (Edge)',
        'Cache-Control: s-maxage=3600, stale-while-revalidate=86400',
        'State: Cache-Hit ratio = 96.4%',
      ],
    },
  },
  {
    step: '02',
    title: 'In-Browser Labs & Test-Driven Development',
    tagline: 'Green test suites or nothing',
    description: 'Write real TypeScript, Go, Rust, or Python against automated test suites running inside sandboxed containers right in your browser.',
    icon: Terminal,
    badge: 'Step 02: Active Code Execution',
    features: [
      'Zero local environment setup friction',
      'Automated Vitest / Go test verification',
      'Deterministic latency & memory profiling',
    ],
    mockUI: {
      type: 'test',
      header: 'test-runner // raft_election_test.go',
      lines: [
        '=== RUN   TestInitialElection',
        '--- PASS: TestInitialElection (0.42s)',
        '=== RUN   TestReElectionOnHeartbeatTimeout',
        '--- PASS: TestReElectionOnHeartbeatTimeout (0.88s)',
        'PASS: all 12 test assertions green',
      ],
    },
  },
  {
    step: '03',
    title: 'Ship Capstones & Staff Peer Reviews',
    tagline: 'Verifiable proof of engineering work',
    description: 'Deploy your fully functioning capstone to production URLs, configure CI/CD pipelines, and receive line-by-line pull request code reviews from senior engineers.',
    icon: Rocket,
    badge: 'Step 03: Production Delivery',
    features: [
      'Live staging URL with DNS and SSL configuration',
      'Detailed PR reviews with staff-level feedback',
      'Verified credential stamped on the blockchain',
    ],
    mockUI: {
      type: 'pr',
      header: 'PR #42 // Feat: Bitwise RBAC Engine & Audit Log',
      lines: [
        'Reviewed by @alex-staff (Anthropic)',
        'LGTM: Clean bitwise mask math & constant-time validation.',
        'Staging: https://rbac-demo-alpha.ndemy.app [DEPLOYED]',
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
              The Ndemy Engineering Mechanics
            </span>
            <span className="text-xs text-neutral-500 font-mono">3-Step Learning Loop</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            How serious engineers actually acquire mastery.
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Passive video watching leads to the illusion of competence. Ndemy replaces passive consumption with a rigorous three-step mechanical loop designed for permanent retention.
          </p>
        </div>

        {/* 3 Step Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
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

                {/* Mock Visual Terminal / Preview inside Card */}
                <div className="rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#09090b] p-3 text-[11px] font-mono space-y-1.5">
                  <div className="text-[10px] text-neutral-400 pb-1 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                    <span>{item.mockUI.header}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  </div>
                  <div className="space-y-1 text-neutral-600 dark:text-neutral-400 pt-1">
                    {item.mockUI.lines.map((l, li) => (
                      <div
                        key={li}
                        className={
                          l.includes('PASS') || l.includes('LGTM') || l.includes('Cache-Hit')
                            ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                            : ''
                        }
                      >
                        {l}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
