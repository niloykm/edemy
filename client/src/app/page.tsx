'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import Navbar from '@/components/Navbar';
import ScrollReveal from '@/components/ScrollReveal';
import CuratedCatalog from '@/components/CuratedCatalog';
import VideoPreviewModal from '@/components/VideoPreviewModal';
import CourseSyllabusDrawer from '@/components/CourseSyllabusDrawer';
import EditorialMetricsStrip from '@/components/EditorialMetricsStrip';
import SyllabusMasteryInstrument from '@/components/SyllabusMasteryInstrument';
import SyllabusAccordion from '@/components/SyllabusAccordion';
import LearningWorkflow from '@/components/LearningWorkflow';
import ProjectShowcase from '@/components/ProjectShowcase';
import PricingAndFAQ from '@/components/PricingAndFAQ';
import StickyEnrollmentBanner from '@/components/StickyEnrollmentBanner';
import { Course, SEED_COURSES } from '@/data/coursesData';
import { mapRemoteCourse } from '@/data/coursesService';
import { useAuth } from '@/context/AuthContext';
import { useSafeReducedMotion } from '@/lib/motion';
import { ArrowRight, Search, Play, BookOpen, X } from 'lucide-react';

const QUICK_TRACKS = [
  'Business Strategy',
  'Applied AI',
  'UI/UX Design',
  'Public Speaking',
  'Photography',
  'Spanish',
];

export default function Home() {
  const router = useRouter();
  const reducedMotion = useSafeReducedMotion();
  const { api, hasRemoteApi, backendStatus, connectionVersion } = useAuth();
  const [courses, setCourses] = useState<Course[]>(SEED_COURSES);
  const [previewCourse, setPreviewCourse] = useState<Course | null>(null);
  const [syllabusCourse, setSyllabusCourse] = useState<Course | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!hasRemoteApi || backendStatus === 'paused' || backendStatus === 'offline') return;
    let cancelled = false;
    api
      .get('/courses')
      .then((res) => {
        if (!cancelled && Array.isArray(res.data) && res.data.length > 0) {
          setCourses(res.data.map((c: any) => mapRemoteCourse(c, 'video')));
        }
      })
      .catch(() => {
        // Keep rich SEED_COURSES fallback when backend is paused or unreachable
      });
    return () => {
      cancelled = true;
    };
  }, [api, hasRemoteApi, backendStatus, connectionVersion]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/courses');
    }
  };

  const handlePreviewByTrack = (slug: string, category: string) => {
    const match =
      courses.find((c) => c.slug === slug) ||
      courses.find((c) =>
        (c.category || '').toLowerCase().includes(category.split(' ')[0].toLowerCase())
      ) ||
      courses[0];
    if (match) setPreviewCourse(match);
  };

  return (
    <div className="flex flex-col min-h-screen w-full max-w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar />

      {/* SECTION 1: EDITORIAL MONOGRAPH HERO */}
      <section className="pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-20 lg:pb-24 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-start lg:items-center">
            {/* Left Column: Editorial Headline, Lead Copy, CTAs & Search */}
            <div className="lg:col-span-6 space-y-6 sm:space-y-7 min-w-0">
              <div className="flex items-center gap-3 flex-wrap pb-3 border-b border-[var(--border-subtle)]">
                <span className="inline-flex items-center gap-2 font-mono text-xs tabular-nums text-[var(--text-primary)] font-medium">
                  <span aria-hidden="true" className="w-2 h-2 bg-[var(--accent)]" />
                  <span>ED. 2026</span>
                </span>
                <span aria-hidden="true" className="text-[var(--border-strong)]">
                  /
                </span>
                <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  Self-paced · Live cohorts · Workshops
                </span>
              </div>

              <h1 className="font-display text-[clamp(2.35rem,4.9vw,3.9rem)] font-medium tracking-[-0.025em] text-[var(--text-primary)] leading-[1.06]">
                Structured mastery for{' '}
                <em className="italic font-normal text-[var(--accent)]">
                  serious learners
                </em>{' '}
                across every discipline.
              </h1>

              <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-[1.65] max-w-[56ch]">
                Study business, technology, design, science, and languages through
                authored video monographs, interactive knowledge checks, downloadable
                workbooks, and live studio feedback.
              </p>

              {/* Primary + Secondary Action */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <motion.div
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  className="sm:w-auto w-full"
                >
                  <Link
                    href="/courses"
                    className="btn-primary w-full sm:w-auto min-h-[48px] px-6 text-sm"
                  >
                    <BookOpen className="w-4 h-4 flex-shrink-0" />
                    <span>Explore course catalog</span>
                    <ArrowRight className="w-4 h-4 flex-shrink-0" />
                  </Link>
                </motion.div>

                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  onClick={() => {
                    if (courses.length > 0) setPreviewCourse(courses[0]);
                  }}
                  className="btn-secondary w-full sm:w-auto min-h-[48px] px-5 text-sm"
                >
                  <Play className="w-3.5 h-3.5 fill-[var(--accent)] text-[var(--accent)] flex-shrink-0" />
                  <span>Watch lesson 01</span>
                </motion.button>
              </div>

              {/* Accessible Catalog Search */}
              <form onSubmit={handleHeroSearch} className="pt-1">
                <label htmlFor="hero-course-search" className="sr-only">
                  Search courses by subject, skill, or instructor
                </label>
                <div className="relative max-w-xl flex items-center">
                  <Search
                    aria-hidden="true"
                    className="absolute left-3.5 w-4 h-4 text-[var(--text-muted)] pointer-events-none"
                  />
                  <input
                    id="hero-course-search"
                    type="search"
                    placeholder="Search Finance, Design, AI, Spanish..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full min-h-[48px] pl-10 pr-32 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[6px] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-[78px] w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <motion.button
                    type="submit"
                    whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                    className="absolute right-0.5 min-h-[44px] px-3.5 rounded-[4px] bg-[var(--bg-surface-subtle)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Search
                  </motion.button>
                </div>
              </form>

              {/* Quick Topic Index */}
              <div className="space-y-2">
                <div className="font-mono text-[11px] sm:text-xs tabular-nums text-[var(--text-muted)]">
                  Popular tracks
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {QUICK_TRACKS.map((tag) => {
                    const isActive =
                      searchQuery.toLowerCase() === tag.toLowerCase();
                    return (
                      <motion.button
                        key={tag}
                        type="button"
                        whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                        onClick={() => setSearchQuery(isActive ? '' : tag)}
                        className={`min-h-[44px] px-3 rounded-[4px] border text-xs font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {tag}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Living Syllabus & Mastery Instrument */}
            <div className="lg:col-span-6 min-w-0 w-full">
              <SyllabusMasteryInstrument onPreviewTrack={handlePreviewByTrack} />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: COMPACT EDITORIAL METRICS STRIP */}
      <EditorialMetricsStrip />

      {/* SECTION 3: CURATED EDITORIAL CATALOG (1 Flagship + 6 Monographs) */}
      <CuratedCatalog
        courses={courses}
        searchQuery={searchQuery}
        onClearSearch={() => setSearchQuery('')}
        onPreviewCourse={(selected) => setPreviewCourse(selected)}
        onInspectSyllabus={(selected) => setSyllabusCourse(selected)}
      />

      {/* SECTION 4: INTERACTIVE CURRICULUM EXPLORER */}
      <ScrollReveal>
        <SyllabusAccordion
          onPreviewLesson={() => {
            if (courses.length > 0) setPreviewCourse(courses[0]);
          }}
        />
      </ScrollReveal>

      {/* SECTION 5: ASYMMETRIC 3-STEP MASTERY RAIL */}
      <LearningWorkflow />

      {/* SECTION 6: LEARNER OUTCOMES & MONOGRAM PULL-QUOTES */}
      <ScrollReveal>
        <ProjectShowcase />
      </ScrollReveal>

      {/* SECTION 7: TUITION LEDGER & HAIRLINE FAQ */}
      <ScrollReveal>
        <PricingAndFAQ />
      </ScrollReveal>

      <StickyEnrollmentBanner
        onStartFreeLesson={() => {
          if (courses.length > 0) setPreviewCourse(courses[0]);
        }}
      />

      {/* MINIMAL ARCHITECTURAL FOOTER */}
      <footer className="bg-[var(--bg-canvas)] text-[var(--text-muted)] text-sm border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            <div className="lg:col-span-4 space-y-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2.5 min-h-[44px]"
              >
                <img
                  src="/logo.png"
                  alt="Ndemy"
                  width={26}
                  height={26}
                  className="w-[26px] h-[26px] rounded-[4px] object-contain"
                />
                <span className="font-display font-semibold text-lg tracking-[-0.02em] text-[var(--text-primary)]">
                  Ndemy
                </span>
              </Link>
              <p className="text-sm text-[var(--text-muted)] leading-[1.65] max-w-[36ch]">
                An editorial learning platform for self-paced monographs, interactive knowledge
                checks, live online cohorts, and in-person workshops.
              </p>
              <div className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                ED. 2026 · {courses.length} cataloged monographs
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8 sm:border-l sm:border-[var(--border-subtle)] sm:pl-8">
              <div className="space-y-3">
                <div className="font-mono text-xs tabular-nums text-[var(--text-primary)] font-medium">
                  01 / Disciplines
                </div>
                <ul className="space-y-0.5 text-sm">
                  <li>
                    <Link
                      href="/courses?category=Business+%26+Finance"
                      className="min-h-[44px] inline-flex items-center hover:text-[var(--accent)] transition-colors"
                    >
                      Business &amp; Finance
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/courses?category=Artificial+Intelligence"
                      className="min-h-[44px] inline-flex items-center hover:text-[var(--accent)] transition-colors"
                    >
                      Technology &amp; AI
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/courses?category=Design+%26+Creative"
                      className="min-h-[44px] inline-flex items-center hover:text-[var(--accent)] transition-colors"
                    >
                      Design &amp; Creative
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/courses?category=Languages"
                      className="min-h-[44px] inline-flex items-center hover:text-[var(--accent)] transition-colors"
                    >
                      Languages &amp; Growth
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <div className="font-mono text-xs tabular-nums text-[var(--text-primary)] font-medium">
                  02 / Formats
                </div>
                <ul className="space-y-0.5 text-sm">
                  <li>
                    <Link
                      href="/courses"
                      className="min-h-[44px] inline-flex items-center hover:text-[var(--accent)] transition-colors"
                    >
                      Self-paced courses
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/live-classes"
                      className="min-h-[44px] inline-flex items-center hover:text-[var(--accent)] transition-colors"
                    >
                      Live online classes
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/workshops"
                      className="min-h-[44px] inline-flex items-center hover:text-[var(--accent)] transition-colors"
                    >
                      In-person workshops
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/dashboard-preview"
                      className="min-h-[44px] inline-flex items-center hover:text-[var(--accent)] transition-colors"
                    >
                      Interactive sandbox
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3 col-span-2 sm:col-span-1">
                <div className="font-mono text-xs tabular-nums text-[var(--text-primary)] font-medium">
                  03 / Studio
                </div>
                <ul className="space-y-0.5 text-sm">
                  <li>
                    <Link
                      href="/auth/login"
                      className="min-h-[44px] inline-flex items-center hover:text-[var(--accent)] transition-colors"
                    >
                      Sign in
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/auth/register"
                      className="min-h-[44px] inline-flex items-center hover:text-[var(--accent)] transition-colors"
                    >
                      Create account
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/dashboard/student"
                      className="min-h-[44px] inline-flex items-center hover:text-[var(--accent)] transition-colors"
                    >
                      Student dashboard
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/dashboard/tutor"
                      className="min-h-[44px] inline-flex items-center hover:text-[var(--accent)] transition-colors"
                    >
                      Instructor studio
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 font-mono text-xs tabular-nums text-[var(--text-muted)]">
            <div>&copy; {new Date().getFullYear()} Ndemy Learning Inc.</div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>Verified certificates</span>
              <span aria-hidden="true">·</span>
              <span>Multi-format lessons</span>
              <span aria-hidden="true">·</span>
              <span>Archival Vellum &amp; Obsidian Study</span>
            </div>
          </div>
        </div>
      </footer>

      <VideoPreviewModal
        course={previewCourse}
        isOpen={Boolean(previewCourse)}
        onClose={() => setPreviewCourse(null)}
      />

      <CourseSyllabusDrawer
        course={syllabusCourse}
        isOpen={Boolean(syllabusCourse)}
        onClose={() => setSyllabusCourse(null)}
        onPreview={(selected) => setPreviewCourse(selected)}
      />
    </div>
  );
}
