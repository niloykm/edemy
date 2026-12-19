'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import Navbar from '@/components/Navbar';
import ScrollReveal from '@/components/ScrollReveal';
import CourseCard from '@/components/CourseCard';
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

const TOPIC_FILTERS = [
  'All Topics',
  'Business & Finance',
  'Design & Creative',
  'Technology & AI',
  'Personal Growth',
  'Science & Languages',
];

const LEVEL_FILTERS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];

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
  const [selectedTopic, setSelectedTopic] = useState('All Topics');
  const [selectedLevel, setSelectedLevel] = useState<string>('All Levels');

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

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = (course.title || course.courseTitle || '').toLowerCase().includes(q);
        const subMatch = (course.subtitle || course.courseDescription || '')
          .toLowerCase()
          .includes(q);
        const catMatch = (course.category || '').toLowerCase().includes(q);
        const instructorMatch = (course.instructor?.name || course.tutorNames || '')
          .toLowerCase()
          .includes(q);
        if (!titleMatch && !subMatch && !catMatch && !instructorMatch) return false;
      }

      if (selectedLevel !== 'All Levels') {
        if (course.level?.toLowerCase() !== selectedLevel.toLowerCase()) return false;
      }

      if (selectedTopic === 'All Topics') return true;
      const cat = (course.category || '').toLowerCase();
      const title = (course.title || course.courseTitle || '').toLowerCase();

      if (selectedTopic === 'Business & Finance') {
        return (
          cat.includes('business') ||
          cat.includes('finance') ||
          cat.includes('marketing') ||
          title.includes('strategy') ||
          title.includes('marketing')
        );
      }
      if (selectedTopic === 'Design & Creative') {
        return (
          cat.includes('design') ||
          cat.includes('ui/ux') ||
          cat.includes('creative') ||
          title.includes('photography') ||
          title.includes('figma')
        );
      }
      if (selectedTopic === 'Technology & AI') {
        return (
          cat.includes('artificial') ||
          cat.includes('ai') ||
          cat.includes('web') ||
          cat.includes('cloud') ||
          cat.includes('database') ||
          cat.includes('cyber') ||
          cat.includes('mobile') ||
          cat.includes('data science')
        );
      }
      if (selectedTopic === 'Personal Growth') {
        return (
          cat.includes('personal') ||
          cat.includes('leadership') ||
          title.includes('speaking') ||
          title.includes('communication')
        );
      }
      if (selectedTopic === 'Science & Languages') {
        return (
          cat.includes('science') ||
          cat.includes('humanities') ||
          cat.includes('language') ||
          title.includes('spanish') ||
          title.includes('economics')
        );
      }

      return true;
    });
  }, [courses, searchQuery, selectedTopic, selectedLevel]);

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
                    className="absolute right-1 min-h-[40px] px-3.5 rounded-[4px] bg-[var(--bg-surface-subtle)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-semibold transition-colors cursor-pointer"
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

      {/* SECTION 3: AIRY EDITORIAL COURSE CATALOG */}
      <section
        id="catalog"
        className="py-20 sm:py-28 border-b border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] transition-colors"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="space-y-3 max-w-[65ch]">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                  Course catalog
                </span>
                <span className="text-xs text-[#6B7280] font-mono tabular-nums">
                  {filteredCourses.length} of {courses.length} courses
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111318] dark:text-[#F4F5F7]">
                Explore Courses Across Every Discipline
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#9CA3AF] leading-[1.65]">
                Structured self-paced video courses, downloadable study guides, interactive quizzes,
                and hands-on projects taught by world-class instructors.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <div
                role="tablist"
                aria-label="Filter courses by difficulty level"
                className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#FAF9F6] dark:bg-[#0D0F12] border border-[#E7E5E0] dark:border-[#242933] text-xs max-w-full"
              >
                {LEVEL_FILTERS.map((lvl) => {
                  const isActive = selectedLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedLevel(lvl)}
                      className={`relative px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[#111318] dark:text-[#F4F5F7] font-semibold'
                          : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F5F7]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="home-level-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-white dark:bg-[#1D212B] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{lvl}</span>
                    </button>
                  );
                })}
              </div>

              <Link href="/courses" className="btn-secondary text-xs px-4 py-2">
                View all courses &rarr;
              </Link>
            </div>
          </div>

          {/* Topic Filter Rail */}
          <div
            role="tablist"
            aria-label="Filter courses by subject topic"
            className="flex items-center gap-2 overflow-x-auto pb-5 mb-10 border-b border-[#E7E5E0] dark:border-[#242933]"
          >
            {TOPIC_FILTERS.map((topic) => {
              const isActive = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedTopic(topic)}
                  className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'bg-[#FAF9F6] dark:bg-[#0D0F12] text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F5F7] border border-[#E7E5E0] dark:border-[#242933]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="home-topic-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#1D4ED8] dark:bg-[#3B82F6] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{topic}</span>
                </button>
              );
            })}
          </div>

          {/* Course Grid (3-column editorial rhythm with 25ms stagger) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedTopic}-${selectedLevel}-${searchQuery.trim() ? 'search' : 'all'}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            >
              {filteredCourses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {filteredCourses.map((course, idx) => (
                    <motion.div
                      key={course.id || course._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: Math.min(idx * 0.025, 0.18),
                        ease: [0.23, 1, 0.32, 1],
                      }}
                    >
                      <CourseCard
                        course={course}
                        onPreview={(selected) => setPreviewCourse(selected)}
                        onInspectSyllabus={(selected) => setSyllabusCourse(selected)}
                      />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="p-14 text-center rounded-2xl border border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12] space-y-4">
                  <BookOpen className="w-9 h-9 text-[#6B7280] mx-auto" />
                  <h3 className="font-display text-base font-semibold text-[#111318] dark:text-[#F4F5F7]">
                    No courses found matching current filter
                  </h3>
                  <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] max-w-md mx-auto leading-relaxed">
                    Try resetting your search query or switching to &ldquo;All Topics&rdquo; to see
                    the full course catalog.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedTopic('All Topics');
                      setSelectedLevel('All Levels');
                    }}
                    className="btn-secondary text-sm mt-2"
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <ScrollReveal>
        <SyllabusAccordion
          onPreviewLesson={() => {
            if (courses.length > 0) setPreviewCourse(courses[0]);
          }}
        />
      </ScrollReveal>

      <LearningWorkflow />

      <ScrollReveal>
        <ProjectShowcase />
      </ScrollReveal>

      <ScrollReveal>
        <PricingAndFAQ />
      </ScrollReveal>

      <StickyEnrollmentBanner
        onStartFreeLesson={() => {
          if (courses.length > 0) setPreviewCourse(courses[0]);
        }}
      />

      {/* FOOTER */}
      <footer className="py-16 bg-[#FAF9F6] dark:bg-[#0D0F12] text-[#4B5563] dark:text-[#9CA3AF] text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1 space-y-3">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <img src="/logo.png" alt="Ndemy" className="w-6 h-6 rounded-md object-contain" />
                <span className="font-display font-bold text-[#111318] dark:text-[#F4F5F7] text-base">
                  Ndemy
                </span>
              </Link>
              <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] leading-[1.65]">
                A calm, structured online learning platform for self-paced courses, live online
                classes, and in-person workshops.
              </p>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#111318] dark:text-[#F4F5F7]">
                Top subjects
              </div>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/courses?category=Business+%26+Finance"
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    Business &amp; Finance
                  </Link>
                </li>
                <li>
                  <Link
                    href="/courses?category=Artificial+Intelligence"
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    Technology &amp; AI
                  </Link>
                </li>
                <li>
                  <Link
                    href="/courses?category=Design+%26+Creative"
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    Design &amp; Creative
                  </Link>
                </li>
                <li>
                  <Link
                    href="/courses?category=Languages"
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    Languages &amp; Growth
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#111318] dark:text-[#F4F5F7]">
                Learning formats
              </div>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/courses"
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    Self-paced courses
                  </Link>
                </li>
                <li>
                  <Link
                    href="/live-classes"
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    Live online classes
                  </Link>
                </li>
                <li>
                  <Link
                    href="/workshops"
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    In-person workshops
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard-preview"
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    Interactive sandbox
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#111318] dark:text-[#F4F5F7]">
                Account &amp; studio
              </div>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/auth/login"
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link
                    href="/auth/register"
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    Create free account
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/student"
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    Student dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/tutor"
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    Instructor studio
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E7E5E0] dark:border-[#242933] pt-8 text-xs text-[#6B7280]">
            <div>&copy; {new Date().getFullYear()} Ndemy Learning Inc. All rights reserved.</div>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <span>Verified certificates</span>
              <span>•</span>
              <span>Multi-format lessons</span>
              <span>•</span>
              <span>Global learning community</span>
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
