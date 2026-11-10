'use client';

import React, { useState } from 'react';
import { Play, Pause, Terminal, Code2, Cpu, CheckCircle2, ChevronRight, Volume2, Maximize2, RotateCcw, Sparkles } from 'lucide-react';

type TabMode = 'sandbox' | 'video' | 'architecture';

const CODE_FILES: Record<string, { lang: string; code: string; testOutput: string[] }> = {
  'rate-limiter.ts': {
    lang: 'typescript',
    code: `import { Redis } from '@upstash/redis';

export class SlidingWindowRateLimiter {
  constructor(private redis: Redis, private windowMs = 60000, private limit = 60) {}

  async check(identifier: string): Promise<{ allowed: boolean; remaining: number }> {
    const now = Date.now();
    const key = \`ratelimit:\${identifier}\`;
    const clearBefore = now - this.windowMs;

    const pipeline = this.redis.pipeline();
    pipeline.zremrangebyscore(key, 0, clearBefore);
    pipeline.zcard(key);
    pipeline.zadd(key, { score: now, member: \`\${now}-\${Math.random()}\` });
    pipeline.expire(key, Math.ceil(this.windowMs / 1000));

    const [, currentCount] = await pipeline.exec();
    const count = (currentCount as number) || 0;
    
    return {
      allowed: count < this.limit,
      remaining: Math.max(0, this.limit - count - 1),
    };
  }
}`,
    testOutput: [
      '[INFO] Initializing sandboxed Redis node at 127.0.0.1:6379',
      '[PASS] sliding-window: permits burst of 50 requests in 200ms (took 14ms)',
      '[PASS] sliding-window: throttles 61st request with 429 Too Many Requests (took 6ms)',
      '[PASS] sliding-window: expires stale timestamp buckets correctly (took 18ms)',
      '✨ 3 passed, 0 failed in 38ms (Memory: 22.4MB)',
    ],
  },
  'route.ts': {
    lang: 'typescript',
    code: `import { NextRequest, NextResponse } from 'next/server';
import { SlidingWindowRateLimiter } from '@/lib/rate-limiter';
import { redis } from '@/lib/redis';

const limiter = new SlidingWindowRateLimiter(redis, 60_000, 100);

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? '127.0.0.1';
  const { allowed, remaining } = await limiter.check(ip);

  if (!allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Slow down.' },
      { status: 429, headers: { 'X-RateLimit-Remaining': '0' } }
    );
  }

  // Execute authenticated payload pipeline
  return NextResponse.json({ success: true, remaining });
}`,
    testOutput: [
      '[INFO] Mounting NextRequest mock handler (Node.js runtime)',
      '[PASS] POST /api/v2/ingest: returns 200 OK under rate quota (took 11ms)',
      '[PASS] POST /api/v2/ingest: attaches X-RateLimit-Remaining header (took 4ms)',
      '[PASS] POST /api/v2/ingest: isolates IP subnet buckets accurately (took 15ms)',
      '✨ All integration suites verified cleanly.',
    ],
  },
  'schema.prisma': {
    lang: 'prisma',
    code: `datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Organization {
  id        String   @id @default(uuid())
  slug      String   @unique
  tier      Tier     @default(PRO)
  members   User[]
  apiKeys   ApiKey[]
  createdAt DateTime @default(now())

  @@index([slug, tier])
}

model ApiKey {
  id        String       @id @default(cuid())
  keyHash   String       @unique
  orgId     String
  org       Organization @relation(fields: [orgId], references: [id], onDelete: Cascade)
  rateQuota Int          @default(1000)
}`,
    testOutput: [
      '[INFO] Generating Prisma client v5.19 & running migration diff',
      '[PASS] Migration applied: 20261110_init_tenant_schema.sql',
      '[PASS] Foreign key cascade verified on Organization -> ApiKey',
      '[PASS] Composite index @@index([slug, tier]) registered on Postgres B-Tree',
      '✨ Database schema synced in 54ms.',
    ],
  },
};

export default function HeroPlayerMockup() {
  const [activeTab, setActiveTab] = useState<TabMode>('sandbox');
  const [activeFile, setActiveFile] = useState<string>('rate-limiter.ts');
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [testsRan, setTestsRan] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const handleRunTests = () => {
    setIsRunningTests(true);
    setTimeout(() => {
      setIsRunningTests(false);
      setTestsRan(true);
    }, 600);
  };

  return (
    <div className="w-full max-w-full rounded-xl border border-neutral-300 dark:border-neutral-800 bg-[#09090b] text-neutral-100 shadow-2xl overflow-hidden flex flex-col font-mono text-xs">
      {/* Workstation Top Bar with Window Controls & Mode Tabs */}
      <div className="px-3 sm:px-4 py-2.5 bg-[#121215] border-b border-neutral-800 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          <span className="ml-1.5 text-[10px] text-neutral-400 font-mono hidden md:inline">
            ndemy-workstation // lesson-04-rate-limiting
          </span>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center p-0.5 rounded-md bg-neutral-900 border border-neutral-800 text-[10px] sm:text-[11px] flex-shrink-0">
          <button
            onClick={() => setActiveTab('sandbox')}
            className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded transition-colors ${
              activeTab === 'sandbox'
                ? 'bg-neutral-800 text-white font-medium shadow-xs'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Code2 className="w-3 h-3 text-emerald-400 flex-shrink-0" />
            <span><span className="hidden sm:inline">Interactive </span>Sandbox</span>
          </button>
          <button
            onClick={() => setActiveTab('video')}
            className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded transition-colors ${
              activeTab === 'video'
                ? 'bg-neutral-800 text-white font-medium shadow-xs'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Play className="w-3 h-3 text-amber-400 fill-amber-400 flex-shrink-0" />
            <span><span className="hidden sm:inline">Live </span>Stream</span>
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded transition-colors ${
              activeTab === 'architecture'
                ? 'bg-neutral-800 text-white font-medium shadow-xs'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Cpu className="w-3 h-3 text-sky-400 flex-shrink-0" />
            <span><span className="hidden sm:inline">System </span>Spec</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Body */}
      {activeTab === 'sandbox' && (
        <div className="flex flex-col h-[380px] sm:h-[420px] max-w-full overflow-hidden">
          {/* File Tab Strip */}
          <div className="flex items-center justify-between border-b border-neutral-800 bg-[#0e0e11] px-2 min-w-0 max-w-full overflow-hidden">
            <div className="flex items-center overflow-x-auto min-w-0 flex-1 scrollbar-none">
              {Object.keys(CODE_FILES).map((fileName) => (
                <button
                  key={fileName}
                  onClick={() => {
                    setActiveFile(fileName);
                    setTestsRan(false);
                  }}
                  className={`px-2.5 sm:px-3 py-2 text-xs border-r border-neutral-800/80 flex items-center gap-1.5 transition-colors whitespace-nowrap flex-shrink-0 ${
                    activeFile === fileName
                      ? 'bg-[#18181b] text-emerald-400 font-medium border-t-2 border-t-emerald-500'
                      : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50'
                  }`}
                >
                  <span className="text-[10px] text-neutral-500">TS</span>
                  <span>{fileName}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 pl-2 flex-shrink-0">
              <button
                onClick={handleRunTests}
                disabled={isRunningTests}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition-all duration-150 disabled:opacity-50 whitespace-nowrap"
              >
                {isRunningTests ? (
                  <>
                    <RotateCcw className="w-3 h-3 animate-spin" />
                    <span>Executing...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-white" />
                    <span>Run Lab Tests</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Editor & Code Body */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-w-0 max-w-full overflow-hidden bg-[#09090b]">
            {/* Code Lines Editor */}
            <div className="md:col-span-7 min-w-0 max-w-full p-3 sm:p-4 overflow-y-auto overflow-x-auto border-r border-neutral-800/80 text-[11px] leading-relaxed font-mono">
              <pre className="text-neutral-300">
                {CODE_FILES[activeFile].code.split('\n').map((line, idx) => (
                  <div key={idx} className="flex hover:bg-neutral-900/60 px-1 rounded">
                    <span className="w-7 text-right pr-3 select-none text-neutral-600 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="flex-1">
                      {line.includes('class') || line.includes('import') || line.includes('export') || line.includes('return') ? (
                        <span className="text-sky-400">{line}</span>
                      ) : line.includes('async') || line.includes('await') || line.includes('constructor') ? (
                        <span className="text-purple-400">{line}</span>
                      ) : line.includes('//') ? (
                        <span className="text-neutral-500 italic">{line}</span>
                      ) : line.includes('allowed') || line.includes('remaining') ? (
                        <span className="text-emerald-300">{line}</span>
                      ) : (
                        <span>{line}</span>
                      )}
                    </span>
                  </div>
                ))}
              </pre>
            </div>

            {/* In-Browser Test Runner Console */}
            <div className="md:col-span-5 min-w-0 max-w-full bg-[#0e0e11] p-3 sm:p-4 flex flex-col justify-between overflow-y-auto border-t md:border-t-0 border-neutral-800">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-neutral-400 pb-2 border-b border-neutral-800">
                  <div className="flex items-center gap-1.5 font-semibold text-neutral-300">
                    <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                    <span>In-Browser Test Runner</span>
                  </div>
                  <span className="px-1.5 py-0.2 rounded bg-emerald-950/80 text-emerald-400 text-[10px] border border-emerald-800/60">
                    Vitest v2.1
                  </span>
                </div>

                <div className="space-y-1.5 pt-1 text-[11px]">
                  {CODE_FILES[activeFile].testOutput.map((log, i) => (
                    <div
                      key={i}
                      className={`flex items-start gap-1.5 font-mono ${
                        log.startsWith('[PASS]')
                          ? 'text-emerald-400'
                          : log.startsWith('[INFO]')
                          ? 'text-neutral-400'
                          : 'text-amber-300 font-semibold'
                      }`}
                    >
                      {log.startsWith('[PASS]') ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-neutral-500 mt-0.5 flex-shrink-0" />
                      )}
                      <span>{log}</span>
                    </div>
                  ))}

                  {testsRan && (
                    <div className="mt-3 p-2 rounded bg-emerald-950/40 border border-emerald-800/80 text-emerald-300 text-[11px] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span>All unit tests passed. Deliverable branch ready to merge!</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Test Stats */}
              <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-between text-[10px] text-neutral-400 font-mono">
                <span>Coverage: 98.4%</span>
                <span className="text-emerald-400">Deterministic Sandbox</span>
                <span>Latency: 38ms</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Mockup Tab */}
      {activeTab === 'video' && (
        <div className="relative h-[380px] sm:h-[420px] bg-neutral-950 flex flex-col justify-between p-4 overflow-hidden">
          {/* Top Video Header */}
          <div className="flex items-center justify-between z-10">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-rose-600 text-white">
                LIVE LECTURE PREVIEW
              </span>
              <span className="text-xs text-neutral-300 font-medium">
                Lesson 04: Redis Cluster Consensus & Token Bucket Rate Limiting
              </span>
            </div>
            <span className="text-xs text-neutral-400 font-mono">1080p 60fps</span>
          </div>

          {/* Video Center Stage Preview */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-full h-full opacity-35 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="absolute text-center space-y-3 z-10">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-neutral-950 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
              >
                {isPlaying ? <Pause className="w-6 h-6 fill-neutral-950" /> : <Play className="w-6 h-6 fill-neutral-950 ml-0.5" />}
              </button>
              <div className="text-neutral-300 text-xs font-sans">
                Instructor: <strong className="text-white">Alex Petrov</strong> (Staff Distributed Systems)
              </div>
            </div>
          </div>

          {/* Bottom Player Timeline Scrubber */}
          <div className="space-y-2 z-10 bg-neutral-900/90 backdrop-blur-md p-3 rounded-lg border border-neutral-800">
            <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400">
              <span className="text-emerald-400 font-semibold">18:42</span>
              <div className="flex items-center gap-2">
                <span className="text-neutral-500">Chapter 3 of 6:</span>
                <span className="text-neutral-200">Sliding Window Log Algorithms</span>
              </div>
              <span>32:15</span>
            </div>

            {/* Scrubber Progress Bar */}
            <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden relative cursor-pointer">
              <div className="w-[58%] h-full bg-emerald-500 rounded-full" />
            </div>

            <div className="flex items-center justify-between pt-1 text-[11px] text-neutral-400">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="hover:text-white transition-colors"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <Volume2 className="w-3.5 h-3.5 hover:text-white cursor-pointer" />
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-800 border border-neutral-700 text-neutral-300 font-mono">
                  1.25x
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-neutral-500 hidden sm:inline">Press [Space] to pause</span>
                <Maximize2 className="w-3.5 h-3.5 hover:text-white cursor-pointer" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Architecture Spec Tab */}
      {activeTab === 'architecture' && (
        <div className="h-[380px] sm:h-[420px] bg-[#09090b] p-4 sm:p-6 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div>
                <h4 className="text-xs font-semibold text-white tracking-tight">
                  High-Throughput Rate Limiting Topology
                </h4>
                <p className="text-[11px] text-neutral-400 font-sans mt-0.5">
                  Production architecture implemented in Module 2 Capstone Deliverable.
                </p>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950/80 border border-emerald-800/80 text-emerald-400">
                Verified RFC 6585
              </span>
            </div>

            {/* Architecture Flow Diagram */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3">
              <div className="p-3 rounded-lg border border-neutral-800 bg-neutral-900/60 space-y-1">
                <div className="text-[10px] text-neutral-500 uppercase font-mono">Node 01</div>
                <div className="text-xs font-semibold text-neutral-200">Edge Gateway</div>
                <div className="text-[10px] text-neutral-400">Cloudflare Workers</div>
                <div className="text-[10px] font-mono text-emerald-400 pt-1">Latency: 2ms</div>
              </div>

              <div className="p-3 rounded-lg border border-neutral-800 bg-neutral-900/60 space-y-1">
                <div className="text-[10px] text-neutral-500 uppercase font-mono">Node 02</div>
                <div className="text-xs font-semibold text-neutral-200">Sliding Window</div>
                <div className="text-[10px] text-neutral-400">Upstash Redis Cluster</div>
                <div className="text-[10px] font-mono text-emerald-400 pt-1">ZSET Atomic Pipeline</div>
              </div>

              <div className="p-3 rounded-lg border border-neutral-800 bg-neutral-900/60 space-y-1">
                <div className="text-[10px] text-neutral-500 uppercase font-mono">Node 03</div>
                <div className="text-xs font-semibold text-neutral-200">Application Core</div>
                <div className="text-[10px] text-neutral-400">Next.js 15 App Router</div>
                <div className="text-[10px] font-mono text-emerald-400 pt-1">Streaming RSC</div>
              </div>

              <div className="p-3 rounded-lg border border-neutral-800 bg-neutral-900/60 space-y-1">
                <div className="text-[10px] text-neutral-500 uppercase font-mono">Node 04</div>
                <div className="text-xs font-semibold text-neutral-200">Persistence Store</div>
                <div className="text-[10px] text-neutral-400">PostgreSQL (Supabase)</div>
                <div className="text-[10px] font-mono text-emerald-400 pt-1">WAL Partitioning</div>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-md bg-neutral-900/80 border border-neutral-800 text-[11px] text-neutral-400 flex items-center justify-between">
            <span className="font-sans">
              All students write this exact distributed rate limiter against an integration test suite.
            </span>
            <span className="text-emerald-400 font-mono font-semibold">100% Hands-On</span>
          </div>
        </div>
      )}
    </div>
  );
}
