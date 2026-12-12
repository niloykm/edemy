'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';
import BackendStatusBanner from '@/components/BackendStatusBanner';
import ScrollProgressBar from '@/components/ScrollProgressBar';
import ScrollReveal from '@/components/ScrollReveal';
import CourseCard from '@/components/CourseCard';
import VideoPreviewModal from '@/components/VideoPreviewModal';
import CourseSyllabusDrawer from '@/components/CourseSyllabusDrawer';
import StatsCounter from '@/components/StatsCounter';
import HeroPlayerMockup from '@/components/HeroPlayerMockup';
import SyllabusAccordion from '@/components/SyllabusAccordion';
import LearningWorkflow from '@/components/LearningWorkflow';
import ProjectShowcase from '@/components/ProjectShowcase';
import PricingAndFAQ from '@/components/PricingAndFAQ';
import StickyEnrollmentBanner from '@/components/StickyEnrollmentBanner';
import { Course, SEED_COURSES } from '@/data/coursesData';
import { mapRemoteCourse } from '@/data/coursesService';
import { useAuth } from '@/context/AuthContext';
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

  return (
    <div className="flex flex-col min-h-screen w-full max-w-full overflow-x-clip bg-[#FAF9F6] dark:bg-[#0D0F12] text-[#111318] dark:text-[#F4F5F7] transition-colors">
      <Navbar />
      <BackendStatusBanner />
      <ScrollProgressBar />

      {/* SECTION 1: CALM EDITORIAL HERO */}
      <section className="pt-28 sm:pt-32 pb-20 sm:pb-24 border-b border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start lg:items-center">
            {/* Left Column: Editorial Headline, Copy & Search */}
            <div className="lg:col-span-6 space-y-7 min-w-0">
              <div className="flex items-center gap-3 flex-wrap text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1D4ED8]/20 text-[#1D4ED8] dark:text-[#93C5FD] font-medium">
                  Global Learning Platform
                </span>
                <span>Self-paced • Live classes • Workshops</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-[#111318] dark:text-[#F4F5F7] leading-[1.12]">
                Learn skills that{' '}
                <span className="text-[#1D4ED8] dark:text-[#60A5FA]">shape your future.</span>{' '}
                Master any subject at your own pace.
              </h1>

              <p className="text-base text-[#4B5563] dark:text-[#9CA3AF] leading-[1.68] max-w-[60ch]">
                Explore expert-led courses across business, technology, design, science, languages,
                and personal growth — with interactive quizzes, study guides, and verified
                certificates.
              </p>

              {/* Primary + Secondary Action */}
              <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
                <Link href="/courses" className="btn-primary py-3 px-6 text-sm">
                  <BookOpen className="w-4 h-4" />
                  <span>Browse all courses</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    if (courses.length > 0) setPreviewCourse(courses[0]);
                  }}
                  className="btn-secondary py-3 px-5 text-sm"
                >
                  <Play className="w-4 h-4 fill-[#1D4ED8] text-[#1D4ED8] dark:fill-[#60A5FA] dark:text-[#60A5FA]" />
                  <span>Start free lesson 1</span>
                </button>
              </div>

              {/* Search Bar */}
              <form onSubmit={handleHeroSearch} className="pt-1">
                <div className="relative max-w-xl">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
                  <input
                    type="text"
                    placeholder="What do you want to learn today? e.g., Finance, Design, AI, Spanish..."
                    aria-label="Search courses"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-28 py-3 bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] rounded-xl text-sm text-[#111318] dark:text-[#F4F5F7] placeholder-[#6B7280] focus:outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6] transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-[84px] top-1/2 -translate-y-1/2 p-1.5 text-[#6B7280] hover:text-[#111318] dark:hover:text-[#F4F5F7] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-lg bg-[#F3F1EC] dark:bg-[#1D212B] hover:bg-[#E7E5E0] dark:hover:bg-[#242933] text-[#111318] dark:text-[#F4F5F7] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Search
                  </button>
                </div>
              </form>

              {/* Quick Topic Shortcuts */}
              <div className="flex items-center gap-2 text-xs text-[#4B5563] dark:text-[#9CA3AF] flex-wrap">
                <span className="font-medium text-[#111318] dark:text-[#F4F5F7]">Popular:</span>
                {QUICK_TRACKS.map((tag) => {
                  const isActive = searchQuery.toLowerCase() === tag.toLowerCase();
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSearchQuery(isActive ? '' : tag)}
                      className={`px-3 py-1 rounded-full border text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1D4ED8]/20 text-[#1D4ED8] dark:text-[#93C5FD]'
                          : 'border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] hover:border-[#C7C3BA] dark:hover:border-[#3E4656] text-[#4B5563] dark:text-[#9CA3AF]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Interactive Learning Studio */}
            <div className="lg:col-span-6 min-w-0 w-full">
              <HeroPlayerMockup />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: METRICS & SUBJECT ECOSYSTEM */}
      <StatsCounter />

      {/* TRUSTED ORGANIZATIONS STRIP */}
      <section className="border-b border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12] py-5 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-[#6B7280]">
            <span className="font-medium text-[#4B5563] dark:text-[#9CA3AF]">
              Trusted by learners and teams at
            </span>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 font-display font-semibold text-sm text-[#4B5563] dark:text-[#9CA3AF]">
              {TRUSTED_ORGS.map((company) => (
                <span key={company} className="tracking-tight">
                  {company}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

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
