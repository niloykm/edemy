'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';
import ScrollProgressBar from '@/components/ScrollProgressBar';
import ScrollReveal from '@/components/ScrollReveal';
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
  ArrowRight,
  Search,
  Play,
  Sparkles,
  BookOpen,
  X,
} from 'lucide-react';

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

const TRUSTED_ORGS = [
  'Google',
  'Spotify',
  'Shopify',
  'Deloitte',
  'Airbnb',
  'Microsoft',
  'Adobe',
  'Stripe',
];

export default function Home() {
  const router = useRouter();
  const { api, hasRemoteApi } = useAuth();
  const [courses, setCourses] = useState<Course[]>(SEED_COURSES);
  const [previewCourse, setPreviewCourse] = useState<Course | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('All Topics');
  const [selectedLevel, setSelectedLevel] = useState<string>('All Levels');

  useEffect(() => {
    if (!hasRemoteApi) return;
    let cancelled = false;
    api
      .get('/courses')
      .then((res) => {
        if (!cancelled && Array.isArray(res.data) && res.data.length > 0) {
          const mapped = res.data.map((c: any) => ({
            ...c,
            id: String(c._id || c.id),
            _id: String(c._id || c.id),
            title: c.courseTitle || c.title,
            courseTitle: c.courseTitle || c.title,
            subtitle: c.courseDescription || c.subtitle,
            thumbnailUrl:
              c.courseThumbnail ||
              c.thumbnailUrl ||
              'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
            previewVideoUrl:
              c.previewVideoUrl ||
              'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          }));
          setCourses(mapped);
        }
      })
      .catch(() => {
        // Keep rich SEED_COURSES fixture
      });
    return () => {
      cancelled = true;
    };
  }, [api, hasRemoteApi]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/courses');
    }
  };

  // Client-side instant filter
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = (course.title || course.courseTitle || '').toLowerCase().includes(q);
        const subMatch = (course.subtitle || course.courseDescription || '').toLowerCase().includes(q);
        const catMatch = (course.category || '').toLowerCase().includes(q);
        const instructorMatch = (course.instructor?.name || course.tutorNames || '').toLowerCase().includes(q);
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

  return (
    <div className="flex flex-col min-h-screen w-full max-w-full overflow-x-clip bg-[#fafafa] dark:bg-[#09090b] text-neutral-900 dark:text-neutral-100 transition-colors selection:bg-emerald-500 selection:text-white">
      <Navbar />
      <ScrollProgressBar />

      {/* ═══════════════════════════════════════════════════════
          SECTION 1: HIGH-IMPACT HERO SECTION
      ═══════════════════════════════════════════════════════ */}
      <section className="pt-24 sm:pt-28 pb-14 sm:pb-20 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0c0c0e] relative">
        {/* Subtle structural dot grid background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px]"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start lg:items-center">
            {/* Left Column: Direct Value Proposition & Action Row */}
            <div className="lg:col-span-6 space-y-6 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider px-2.5 py-1 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/80">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Global Learning Platform
                </span>
                <span className="text-xs text-neutral-600 dark:text-neutral-400 font-mono">
                  Self-Paced • Live Classes • Workshops
                </span>
              </div>

              {/* Direct skill-focused headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 leading-[1.12]">
                Learn skills that{' '}
                <span className="text-emerald-600 dark:text-emerald-400">shape your future.</span>{' '}
                Master any subject at your own pace.
              </h1>

              <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-xl">
                Explore thousands of expert-led courses across business, technology, design,
                science, languages, and personal growth — with interactive quizzes, study guides,
                and verified certificates.
              </p>

              {/* Action CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/courses"
                  className="btn-primary py-3 px-6 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 bg-neutral-950 hover:bg-neutral-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-neutral-950 transition-colors shadow-sm"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Browse All Courses</span>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </Link>

                <button
                  type="button"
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
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="What do you want to learn today? e.g., Finance, Design, AI, Spanish..."
                    aria-label="Search courses"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-28 py-2.5 bg-neutral-50 dark:bg-[#121215] border border-neutral-300 dark:border-neutral-700/80 rounded-md text-xs font-medium text-neutral-900 dark:text-neutral-100 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-[74px] top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-medium font-mono transition-colors cursor-pointer"
                  >
                    Search
                  </button>
                </div>
              </form>

              {/* Quick Topic Shortcuts */}
              <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400 pt-1 flex-wrap">
                <span className="font-semibold text-neutral-700 dark:text-neutral-300 font-mono text-[11px]">
                  Popular Topics:
                </span>
                {QUICK_TRACKS.map((tag) => {
                  const isActive = searchQuery.toLowerCase() === tag.toLowerCase();
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSearchQuery(isActive ? '' : tag)}
                      className={`px-2 py-0.5 rounded border text-[11px] font-mono transition-colors cursor-pointer ${
                        isActive
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold'
                          : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 hover:border-neutral-400 dark:hover:border-neutral-600 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Interactive Learning Studio & Course CLI */}
            <div className="lg:col-span-6 min-w-0 w-full">
              <HeroPlayerMockup />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 2: LIVE METRICS & SUBJECT ECOSYSTEM BAR
      ═══════════════════════════════════════════════════════ */}
      <StatsCounter />

      {/* ═══════════════════════════════════════════════════════
          TRUSTED ORGANIZATIONS STRIP
      ═══════════════════════════════════════════════════════ */}
      <section className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100/60 dark:bg-[#09090b] py-3.5 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-neutral-500">
            <span className="font-semibold uppercase tracking-wider text-[11px] text-neutral-600 dark:text-neutral-400 font-mono">
              Trusted by learners and teams at:
            </span>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono font-medium text-neutral-700 dark:text-neutral-300">
              {TRUSTED_ORGS.map((company) => (
                <span key={company} className="tracking-tight hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                  {company}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 3: FEATURED COURSES & SUBJECT CATALOG
      ═══════════════════════════════════════════════════════ */}
      <section
        id="catalog"
        className="py-16 sm:py-20 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0c0c0e] transition-colors"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700">
                  Course Catalog
                </span>
                <span className="text-xs text-neutral-600 dark:text-neutral-400 font-mono tabular-nums">
                  {filteredCourses.length} of {courses.length} courses available
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                Explore Courses Across Every Discipline
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                Structured self-paced video courses, downloadable study guides, interactive quizzes,
                and hands-on projects taught by world-class instructors.
              </p>
            </div>

            {/* Level Selector + View All CTA (Responsive & Zero Overflow at 390px) */}
            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
              <div
                role="tablist"
                aria-label="Filter courses by difficulty level"
                className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-mono max-w-full"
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
                      className={`relative px-2.5 py-1 rounded transition-colors cursor-pointer ${
                        isActive
                          ? 'text-neutral-900 dark:text-white font-semibold'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="home-level-pill"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className="absolute inset-0 rounded bg-white dark:bg-neutral-800 shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{lvl}</span>
                    </button>
                  );
                })}
              </div>

              <Link href="/courses" className="btn-secondary text-xs">
                View All Courses &rarr;
              </Link>
            </div>
          </div>

          {/* Interactive Topic Filter Rail */}
          <div
            role="tablist"
            aria-label="Filter courses by subject topic"
            className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-neutral-200 dark:border-neutral-800/80"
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
                  className={`relative px-3 py-1.5 rounded-md text-xs font-mono whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'text-white dark:text-neutral-950 font-semibold'
                      : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white border border-neutral-200 dark:border-neutral-800'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="home-topic-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-neutral-900 dark:bg-emerald-500 shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{topic}</span>
                </button>
              );
            })}
          </div>

          {/* Course Grid with Smooth Filter Transition */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedTopic}-${selectedLevel}-${searchQuery.trim() ? 'search' : 'all'}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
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
                  <BookOpen className="w-8 h-8 text-neutral-400 mx-auto" />
                  <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    No courses found matching current filter
                  </h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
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
                    className="btn-secondary text-xs mt-2"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 4: "INSIDE THE CURRICULUM" INTERACTIVE SYLLABUS
      ═══════════════════════════════════════════════════════ */}
      <ScrollReveal>
        <SyllabusAccordion
          onPreviewLesson={() => {
            if (courses.length > 0) setPreviewCourse(courses[0]);
          }}
        />
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════
          SECTION 5: THE NDEMY LEARNING WORKFLOW (3-STEP MECHANICS)
      ═══════════════════════════════════════════════════════ */}
      <LearningWorkflow />

      {/* ═══════════════════════════════════════════════════════
          SECTION 6: STUDENT OUTCOMES & INTERACTIVE CAPSTONES
      ═══════════════════════════════════════════════════════ */}
      <ScrollReveal>
        <ProjectShowcase />
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════
          SECTION 7: PRICING / ACCESS TIERS & FAQ
      ═══════════════════════════════════════════════════════ */}
      <ScrollReveal>
        <PricingAndFAQ />
      </ScrollReveal>

      {/* ═══════════════════════════════════════════════════════
          STICKY BOTTOM ENROLLMENT BANNER
      ═══════════════════════════════════════════════════════ */}
      <StickyEnrollmentBanner
        onStartFreeLesson={() => {
          if (courses.length > 0) setPreviewCourse(courses[0]);
        }}
      />

      {/* ═══════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════ */}
      <footer className="py-12 bg-white dark:bg-[#09090b] text-neutral-600 dark:text-neutral-400 text-xs border-t border-neutral-200 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1 space-y-3">
              <Link href="/" className="inline-flex items-center gap-2">
                <img src="/logo.png" alt="Ndemy" className="w-5 h-5 rounded object-contain" />
                <span className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm">
                  Ndemy
                </span>
              </Link>
              <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                A general-purpose online learning platform for self-paced courses, live online
                classes, and in-person workshops.
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-neutral-900 dark:text-neutral-200">
                Top Subjects
              </div>
              <ul className="space-y-1.5">
                <li>
                  <Link
                    href="/courses?category=Business+%26+Finance"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    Business &amp; Finance
                  </Link>
                </li>
                <li>
                  <Link
                    href="/courses?category=Artificial+Intelligence"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    Technology &amp; AI
                  </Link>
                </li>
                <li>
                  <Link
                    href="/courses?category=Design+%26+Creative"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    Design &amp; Creative
                  </Link>
                </li>
                <li>
                  <Link
                    href="/courses?category=Languages"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    Languages &amp; Growth
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-neutral-900 dark:text-neutral-200">
                Learning Formats
              </div>
              <ul className="space-y-1.5">
                <li>
                  <Link
                    href="/courses"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    Self-Paced Courses
                  </Link>
                </li>
                <li>
                  <Link
                    href="/live-classes"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    Live Online Classes
                  </Link>
                </li>
                <li>
                  <Link
                    href="/workshops"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    In-Person Workshops
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard-preview"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    Interactive Sandbox
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-neutral-900 dark:text-neutral-200">
                Access &amp; Auth
              </div>
              <ul className="space-y-1.5">
                <li>
                  <Link
                    href="/auth/login"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link
                    href="/auth/register"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    Create Free Account
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/student"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    Student Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/tutor"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    Instructor Studio
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-neutral-200 dark:border-neutral-800/80 pt-6 text-[11px] text-neutral-500">
            <div>&copy; {new Date().getFullYear()} Ndemy Learning Inc. All rights reserved.</div>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <span>Verified Certificates</span>
              <span>•</span>
              <span>Multi-Format Lessons</span>
              <span>•</span>
              <span>Global Learning Community</span>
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
