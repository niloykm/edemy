'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import CourseCard from '@/components/CourseCard';
import VideoPreviewModal from '@/components/VideoPreviewModal';
import StatsCounter from '@/components/StatsCounter';
import HeroPlayerMockup from '@/components/HeroPlayerMockup';
import SyllabusAccordion from '@/components/SyllabusAccordion';
import LearningWorkflow from '@/components/LearningWorkflow';
import ProjectShowcase from '@/components/ProjectShowcase';
import PricingAndFAQ from '@/components/PricingAndFAQ';
import StickyEnrollmentBanner from '@/components/StickyEnrollmentBanner';
import { Course, SEED_COURSES } from '@/data/coursesData';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowRight, Search, Terminal, Globe, Cpu, Smartphone,
  Cloud, Shield, CheckCircle2, Play, Sparkles, Filter,
  Code2, Flame, Award, BookOpen
} from 'lucide-react';

const TOPIC_FILTERS = [
  'All Topics',
  'Frontend & Web',
  'Backend & Databases',
  'Cloud & DevOps',
  'AI & Machine Learning',
  'Security & Systems',
];

const QUICK_TRACKS = [
  'Next.js 15 RSC',
  'Raft Consensus',
  'AI Agent Swarms',
  'Postgres Internals',
  'Kubernetes Platform',
  'Rust Zero-Copy',
];

const ENTERPRISE_COMPANIES = [
  'Google', 'Netflix', 'AWS', 'Meta', 'Stripe', 'Cloudflare', 'Datadog', 'Vercel'
];

export default function Home() {
  const { api } = useAuth();
  const [courses, setCourses] = useState<Course[]>(SEED_COURSES);
  const [previewCourse, setPreviewCourse] = useState<Course | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('All Topics');
  const [selectedLevel, setSelectedLevel] = useState<string>('All Levels');

  useEffect(() => {
    api.get('/courses').then(res => {
      if (Array.isArray(res.data) && res.data.length > 0) {
        const mapped = res.data.map((c: any) => ({
          ...c,
          id: String(c._id || c.id),
          _id: String(c._id || c.id),
          title: c.courseTitle || c.title,
          courseTitle: c.courseTitle || c.title,
          subtitle: c.courseDescription || c.subtitle,
          thumbnailUrl: c.courseThumbnail || c.thumbnailUrl || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
          previewVideoUrl: c.previewVideoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        }));
        setCourses(mapped);
      }
    }).catch(() => {
      // Keep rich SEED_COURSES fixture
    });
  }, [api]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/courses?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  // Client-side instant filter
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = (course.title || course.courseTitle || '').toLowerCase().includes(q);
        const subMatch = (course.subtitle || course.courseDescription || '').toLowerCase().includes(q);
        const catMatch = (course.category || '').toLowerCase().includes(q);
        const instructorMatch = (course.instructor?.name || course.tutorNames || '').toLowerCase().includes(q);
        if (!titleMatch && !subMatch && !catMatch && !instructorMatch) return false;
      }

      // Level filter
      if (selectedLevel !== 'All Levels') {
        if (course.level?.toLowerCase() !== selectedLevel.toLowerCase()) return false;
      }

      // Topic filter
      if (selectedTopic === 'All Topics') return true;
      const cat = (course.category || '').toLowerCase();
      const title = (course.title || course.courseTitle || '').toLowerCase();

      if (selectedTopic === 'Frontend & Web') {
        return cat.includes('web') || title.includes('react') || title.includes('next') || cat.includes('ui');
      }
      if (selectedTopic === 'Backend & Databases') {
        return cat.includes('database') || title.includes('postgresql') || title.includes('rust') || title.includes('systems');
      }
      if (selectedTopic === 'Cloud & DevOps') {
        return cat.includes('cloud') || title.includes('kubernetes') || title.includes('docker');
      }
      if (selectedTopic === 'AI & Machine Learning') {
        return cat.includes('artificial') || cat.includes('ai') || cat.includes('data science') || title.includes('agent');
      }
      if (selectedTopic === 'Security & Systems') {
        return cat.includes('cyber') || title.includes('security') || title.includes('distributed') || title.includes('rust');
      }

      return true;
    });
  }, [courses, searchQuery, selectedTopic, selectedLevel]);

  return (
    <div className="flex flex-col min-h-screen w-full max-w-full overflow-x-hidden bg-[#fafafa] dark:bg-[#09090b] text-neutral-900 dark:text-neutral-100 transition-colors selection:bg-emerald-500 selection:text-white">
      <Navbar />

      {/* ═══════════════════════════════════════════════════════
          SECTION 1: HIGH-IMPACT HERO SECTION
      ═══════════════════════════════════════════════════════ */}
      <section className="pt-28 pb-16 sm:pb-20 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0c0c0e] relative overflow-hidden">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Direct Value Proposition & Action Row */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider px-2.5 py-1 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/80">
                  <Flame className="w-3.5 h-3.5 text-emerald-500" />
                  Production-Ready Engineering Cohorts
                </span>
                <span className="text-xs text-neutral-500 font-mono">
                  v2.8 Workstation Catalog
                </span>
              </div>

              {/* Direct skill-focused headline that includes 'Learn skills that' */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 leading-[1.15]">
                Learn skills that <span className="text-emerald-600 dark:text-emerald-400">ship production systems.</span> Master modern engineering through hands-on code.
              </h1>

              <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-xl">
                A high-density workstation for serious developers: live cohorts, containerized in-browser test suites, and concrete capstone blueprints reviewed line-by-line by staff engineers.
              </p>

              {/* Action CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/courses"
                  className="btn-primary py-3 px-6 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 bg-neutral-950 hover:bg-neutral-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-neutral-950 transition-colors shadow-sm"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Browse All Tracks</span>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </Link>

                <button
                  onClick={() => {
                    if (courses.length > 0) setPreviewCourse(courses[0]);
                  }}
                  className="btn-secondary py-3 px-5 text-xs sm:text-sm font-medium flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-emerald-500 text-emerald-500" />
                  <span>Start Free Lesson 1</span>
                </button>
              </div>

              {/* Instant Search Bar Rail */}
              <form onSubmit={handleHeroSearch} className="pt-2">
                <div className="relative max-w-xl">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    placeholder="What do you want to learn today? e.g., Next.js, Raft, PostgreSQL, AI..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-24 py-2.5 bg-neutral-50 dark:bg-[#121215] border border-neutral-300 dark:border-neutral-700/80 rounded-md text-xs font-medium text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-medium font-mono transition-colors"
                  >
                    Filter
                  </button>
                </div>
              </form>

              {/* Quick Track Shortcuts */}
              <div className="flex items-center gap-2 text-xs text-neutral-500 pt-1 flex-wrap">
                <span className="font-semibold text-neutral-700 dark:text-neutral-300 font-mono text-[11px]">
                  Flagship Tracks:
                </span>
                {QUICK_TRACKS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSearchQuery(tag)}
                    className="px-2 py-0.5 rounded border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 hover:border-neutral-400 dark:hover:border-neutral-600 text-[11px] font-mono text-neutral-600 dark:text-neutral-400 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Interactive Course Player / Code Sandbox Preview Widget */}
            <div className="lg:col-span-6 min-w-0 max-w-full overflow-hidden">
              <HeroPlayerMockup />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 2: LIVE METRICS & TECH ECOSYSTEM BAR
      ═══════════════════════════════════════════════════════ */}
      <StatsCounter />

      {/* ═══════════════════════════════════════════════════════
          INDUSTRY STANDARDS / SOCIAL PROOF STRIP
      ═══════════════════════════════════════════════════════ */}
      <section className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100/60 dark:bg-[#09090b] py-3.5 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-neutral-500">
            <span className="font-semibold uppercase tracking-wider text-[11px] text-neutral-600 dark:text-neutral-400 font-mono">
              Curriculum standards informed by production systems at:
            </span>
            <div className="flex flex-wrap items-center gap-6 font-mono font-medium text-neutral-700 dark:text-neutral-300">
              {ENTERPRISE_COMPANIES.map((company) => (
                <span key={company} className="tracking-tight hover:text-emerald-500 transition-colors">
                  {company}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 3: FEATURED LEARNING TRACKS & COURSE MATRIX
      ═══════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0c0c0e] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700">
                  Coursework Matrix
                </span>
                <span className="text-xs text-neutral-500 font-mono">
                  {filteredCourses.length} of {courses.length} tracks available
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                Specialized Tracks for Senior Engineers
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                Multi-week curriculums engineered with concrete project deliverables, downloadable specs, and automated lab grading.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto">
              {/* Level Selector */}
              <div className="flex items-center gap-1 p-1 rounded-md bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-mono">
                {['All Levels', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setSelectedLevel(lvl)}
                    className={`px-2 py-1 rounded transition-colors ${
                      selectedLevel === lvl
                        ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-medium shadow-xs'
                        : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <Link href="/courses" className="btn-secondary text-xs">
                View All Tracks &rarr;
              </Link>
            </div>
          </div>

          {/* Interactive Topic Filter Rail */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-neutral-200 dark:border-neutral-800/80">
            {TOPIC_FILTERS.map((topic) => (
              <button
                key={topic}
                onClick={() => setSelectedTopic(topic)}
                className={`px-3 py-1.5 rounded-md text-xs font-mono whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  selectedTopic === topic
                    ? 'bg-neutral-900 dark:bg-emerald-500 text-white dark:text-neutral-950 font-semibold shadow-xs'
                    : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white border border-neutral-200 dark:border-neutral-800'
                }`}
              >
                <span>{topic}</span>
              </button>
            ))}
          </div>

          {/* Course Grid */}
          {filteredCourses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredCourses.map((course) => (
                <CourseCard
                  key={course.id || course._id}
                  course={course}
                  onPreview={(selected) => setPreviewCourse(selected)}
                />
              ))}
            </div>
          ) : (
            <div className="p-12 text-center rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#121215] space-y-3">
              <Code2 className="w-8 h-8 text-neutral-400 mx-auto" />
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                No engineering tracks found matching current filter
              </h3>
              <p className="text-xs text-neutral-500 max-w-md mx-auto">
                Try resetting your search query or switching to &ldquo;All Topics&rdquo; to see the full curriculum catalog.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTopic('All Topics');
                  setSelectedLevel('All Levels');
                }}
                className="btn-secondary text-xs mt-2"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 4: "INSIDE THE CURRICULUM" INTERACTIVE SYLLABUS
      ═══════════════════════════════════════════════════════ */}
      <SyllabusAccordion
        onPreviewLesson={() => {
          if (courses.length > 0) setPreviewCourse(courses[0]);
        }}
      />

      {/* ═══════════════════════════════════════════════════════
          SECTION 5: THE NDEMY LEARNING WORKFLOW (3-STEP MECHANICS)
      ═══════════════════════════════════════════════════════ */}
      <LearningWorkflow />

      {/* ═══════════════════════════════════════════════════════
          SECTION 6: STUDENT OUTCOMES & INTERACTIVE CAPSTONES
      ═══════════════════════════════════════════════════════ */}
      <ProjectShowcase />

      {/* ═══════════════════════════════════════════════════════
          SECTION 7: PRICING / ACCESS TIERS & FAQ
      ═══════════════════════════════════════════════════════ */}
      <PricingAndFAQ />

      {/* ═══════════════════════════════════════════════════════
          STICKY BOTTOM ENROLLMENT BANNER
      ═══════════════════════════════════════════════════════ */}
      <StickyEnrollmentBanner />

      {/* ═══════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════ */}
      <footer className="py-12 bg-white dark:bg-[#09090b] text-neutral-500 text-xs border-t border-neutral-200 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <img src="/logo.png" alt="Ndemy" className="w-5 h-5 rounded object-contain" />
                <span className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm">
                  Ndemy Workstation
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 leading-relaxed">
                Developer-first e-learning platform and LMS engineered for high-performance software practitioners.
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-neutral-900 dark:text-neutral-200">
                Curriculums
              </div>
              <ul className="space-y-1.5 text-neutral-500">
                <li><Link href="/courses" className="hover:text-emerald-500 transition-colors">Distributed Systems</Link></li>
                <li><Link href="/courses" className="hover:text-emerald-500 transition-colors">Next.js 15 RSC</Link></li>
                <li><Link href="/courses" className="hover:text-emerald-500 transition-colors">AI Agent Swarms</Link></li>
                <li><Link href="/courses" className="hover:text-emerald-500 transition-colors">PostgreSQL Internals</Link></li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-neutral-900 dark:text-neutral-200">
                Programs
              </div>
              <ul className="space-y-1.5 text-neutral-500">
                <li><Link href="/live-classes" className="hover:text-emerald-500 transition-colors">Live Online Cohorts</Link></li>
                <li><Link href="/workshops" className="hover:text-emerald-500 transition-colors">Physical Campus Labs</Link></li>
                <li><Link href="/dashboard-preview" className="hover:text-emerald-500 transition-colors">Student Workstation</Link></li>
                <li><Link href="/profile" className="hover:text-emerald-500 transition-colors">Verifiable Credentials</Link></li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-neutral-900 dark:text-neutral-200">
                Access & Auth
              </div>
              <ul className="space-y-1.5 text-neutral-500">
                <li><Link href="/auth/login" className="hover:text-emerald-500 transition-colors">Sign In to Workstation</Link></li>
                <li><Link href="/auth/register" className="hover:text-emerald-500 transition-colors">Create Free Account</Link></li>
                <li><Link href="/dashboard/student" className="hover:text-emerald-500 transition-colors">Student Dashboard</Link></li>
                <li><Link href="/dashboard/tutor" className="hover:text-emerald-500 transition-colors">Tutor Workplane</Link></li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-neutral-200 dark:border-neutral-800/80 pt-6 text-[11px] text-neutral-500">
            <div>
              &copy; {new Date().getFullYear()} Ndemy Engineering Academy Inc. All rights reserved.
            </div>
            <div className="flex items-center gap-4">
              <span>Strict Type Safety</span>
              <span>•</span>
              <span>Zero-Downtime Telemetry</span>
              <span>•</span>
              <span>Verified RFC Standards</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Interactive Video Preview Modal */}
      <VideoPreviewModal
        course={previewCourse}
        isOpen={Boolean(previewCourse)}
        onClose={() => setPreviewCourse(null)}
      />
    </div>
  );
}
