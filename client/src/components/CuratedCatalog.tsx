'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Play,
  Star,
} from 'lucide-react';
import { Course } from '@/data/coursesData';
import CourseMonographCover from '@/components/CourseMonographCover';
import { getCourseCatalogCode, getInitials } from '@/lib/courseMedia';
import {
  EDITORIAL_EASE,
  GLIDE_SPRING,
  useSafeReducedMotion,
} from '@/lib/motion';

const TOPIC_FILTERS = [
  'All Topics',
  'Business & Finance',
  'Design & Creative',
  'Technology & AI',
  'Personal Growth',
  'Science & Languages',
];

const FLAGSHIP_SLUG = 'business-strategy-financial-modeling';

const CURATED_SLUGS = [
  'ai-agent-engineering-mastery',
  'design-systems-modern-ui-ux',
  'public-speaking-executive-communication',
  'digital-photography-visual-storytelling',
  'behavioral-economics-decision-making',
  'conversational-spanish-fluency-mastery',
];

export interface CuratedCatalogProps {
  courses: Course[];
  searchQuery: string;
  onClearSearch: () => void;
  onPreviewCourse: (course: Course) => void;
  onInspectSyllabus: (course: Course) => void;
}

function matchesTopic(course: Course, topic: string): boolean {
  if (topic === 'All Topics') return true;
  const cat = (course.category || '').toLowerCase();
  const title = (course.title || course.courseTitle || '').toLowerCase();

  if (topic === 'Business & Finance') {
    return (
      cat.includes('business') ||
      cat.includes('finance') ||
      cat.includes('marketing') ||
      title.includes('strategy') ||
      title.includes('marketing')
    );
  }
  if (topic === 'Design & Creative') {
    return (
      cat.includes('design') ||
      cat.includes('ui/ux') ||
      cat.includes('creative') ||
      title.includes('photography') ||
      title.includes('figma')
    );
  }
  if (topic === 'Technology & AI') {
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
  if (topic === 'Personal Growth') {
    return (
      cat.includes('personal') ||
      cat.includes('leadership') ||
      title.includes('speaking') ||
      title.includes('communication')
    );
  }
  if (topic === 'Science & Languages') {
    return (
      cat.includes('science') ||
      cat.includes('humanities') ||
      cat.includes('language') ||
      title.includes('spanish') ||
      title.includes('economics')
    );
  }
  return true;
}

export default function CuratedCatalog({
  courses,
  searchQuery,
  onClearSearch,
  onPreviewCourse,
  onInspectSyllabus,
}: CuratedCatalogProps) {
  const reducedMotion = useSafeReducedMotion();
  const [selectedTopic, setSelectedTopic] = useState<string>('All Topics');
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const filmstripRef = useRef<HTMLDivElement>(null);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      if (q) {
        const titleMatch = (course.title || course.courseTitle || '')
          .toLowerCase()
          .includes(q);
        const subMatch = (course.subtitle || course.courseDescription || '')
          .toLowerCase()
          .includes(q);
        const catMatch = (course.category || '').toLowerCase().includes(q);
        const instructorMatch = (
          course.instructor?.name ||
          course.tutorNames ||
          ''
        )
          .toLowerCase()
          .includes(q);
        if (!titleMatch && !subMatch && !catMatch && !instructorMatch) {
          return false;
        }
      }
      return matchesTopic(course, selectedTopic);
    });
  }, [courses, searchQuery, selectedTopic]);

  const { flagshipCourse, curatedSix } = useMemo(() => {
    if (filteredCourses.length === 0) {
      return { flagshipCourse: null, curatedSix: [] as Course[] };
    }

    const isDefaultView =
      selectedTopic === 'All Topics' && !searchQuery.trim();

    if (isDefaultView) {
      const lead =
        filteredCourses.find((c) => c.slug === FLAGSHIP_SLUG) ||
        filteredCourses[0];
      const leadKey = lead.slug || String(lead.id || lead._id);
      const chosen: Course[] = [];
      const seen = new Set<string>([leadKey]);

      for (const slug of CURATED_SLUGS) {
        const match = filteredCourses.find((c) => c.slug === slug);
        if (match) {
          const key = match.slug || String(match.id || match._id);
          if (!seen.has(key)) {
            seen.add(key);
            chosen.push(match);
          }
        }
      }

      if (chosen.length < 6) {
        for (const c of filteredCourses) {
          const key = c.slug || String(c.id || c._id);
          if (!seen.has(key)) {
            seen.add(key);
            chosen.push(c);
          }
          if (chosen.length === 6) break;
        }
      }

      return { flagshipCourse: lead, curatedSix: chosen.slice(0, 6) };
    }

    return {
      flagshipCourse: filteredCourses[0],
      curatedSix: filteredCourses.slice(1, 7),
    };
  }, [filteredCourses, selectedTopic, searchQuery]);

  const handleTopicChange = (topic: string) => {
    setSelectedTopic(topic);
    setActiveSlide(0);
    if (filmstripRef.current) {
      filmstripRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  };

  const handleFilmstripScroll = () => {
    const el = filmstripRef.current;
    if (!el || curatedSix.length === 0) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    if (!firstCard) return;
    const step = firstCard.offsetWidth + 16;
    if (step <= 0) return;
    const idx = Math.round(el.scrollLeft / step);
    const clamped = Math.max(0, Math.min(curatedSix.length - 1, idx));
    if (clamped !== activeSlide) {
      setActiveSlide(clamped);
    }
  };

  const scrollToSlide = (index: number) => {
    const el = filmstripRef.current;
    if (!el || curatedSix.length === 0) return;
    const clamped = Math.max(0, Math.min(curatedSix.length - 1, index));
    const child = el.children[clamped] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({
        left: child.offsetLeft - 16,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
      setActiveSlide(clamped);
    }
  };

  const displayedCount = (flagshipCourse ? 1 : 0) + curatedSix.length;
  const slideProgress =
    curatedSix.length > 0 ? (activeSlide + 1) / curatedSix.length : 1;

  return (
    <section
      id="catalog"
      className="py-20 sm:py-24 lg:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-[65ch]">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-mono text-xs tabular-nums text-[var(--accent)] font-medium">
                02 / Curated catalog
              </span>
              <span aria-hidden="true" className="text-[var(--border-strong)]">
                ·
              </span>
              <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                {searchQuery.trim() || selectedTopic !== 'All Topics'
                  ? `${filteredCourses.length} matched · showing ${displayedCount}`
                  : `${displayedCount} curated monographs · ${courses.length} total in index`}
              </span>
            </div>
            <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.85rem)] font-medium tracking-[-0.025em] leading-[1.1] text-[var(--text-primary)]">
              Curated monographs across every discipline.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-[1.65]">
              A focused reading room rather than an endless thumbnail wall. Inspect a flagship track
              and six cross-discipline selections below, or open the full catalog index.
            </p>
          </div>

          <motion.div
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            className="self-start lg:self-auto"
          >
            <Link
              href="/courses"
              className="btn-secondary min-h-[44px] px-4 text-xs sm:text-[13px]"
            >
              <span>Browse full {courses.length}-course index</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </div>

        {/* Category Filter Bar with layoutId Gliding Indicator */}
        <div className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-[6px] px-1.5 py-1.5 mb-10">
          <div
            role="tablist"
            aria-label="Filter curated courses by discipline"
            className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {TOPIC_FILTERS.map((topic) => {
              const isActive = selectedTopic === topic;
              return (
                <motion.button
                  key={topic}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  onClick={() => handleTopicChange(topic)}
                  className={`relative min-h-[44px] px-3.5 rounded-[4px] text-xs sm:text-[13px] whitespace-nowrap transition-colors cursor-pointer flex-shrink-0 ${
                    isActive
                      ? 'text-[var(--text-primary)] font-semibold'
                      : 'text-[var(--text-muted)] font-medium hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="catalog-category-pill"
                      transition={reducedMotion ? { duration: 0 } : GLIDE_SPRING}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[4px] bg-[var(--bg-surface-subtle)] border-b-2 border-b-[var(--accent)] pointer-events-none"
                    />
                  )}
                  <span className="relative z-10">{topic}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Curated Display */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedTopic}-${searchQuery.trim() ? 'q' : 'all'}`}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.22,
              ease: EDITORIAL_EASE,
            }}
            className="space-y-8"
          >
            {!flagshipCourse ? (
              <div className="p-12 text-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
                <BookOpen className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-medium text-[var(--text-primary)]">
                    No monographs match this filter
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
                    Clear your search or return to All Topics to inspect the curated front-page
                    selections.
                  </p>
                </div>
                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  onClick={() => {
                    onClearSearch();
                    handleTopicChange('All Topics');
                  }}
                  className="btn-secondary min-h-[44px] px-5 text-sm"
                >
                  Reset filters
                </motion.button>
              </div>
            ) : (
              <>
                {/* 1. Wide Asymmetric Flagship Track */}
                {(() => {
                  const slug =
                    flagshipCourse.slug ||
                    String(flagshipCourse.id || flagshipCourse._id);
                  const title =
                    flagshipCourse.title || flagshipCourse.courseTitle;
                  const code = getCourseCatalogCode(
                    slug,
                    flagshipCourse.category
                  );
                  const duration =
                    flagshipCourse.duration ||
                    `${Math.round((flagshipCourse.durationMinutes || 720) / 60)}h`;
                  const modulesCount = flagshipCourse.curriculum?.length || 4;
                  const rating = Number(flagshipCourse.rating || 4.9).toFixed(2);
                  const price = Number(
                    flagshipCourse.price ?? flagshipCourse.coursePrice ?? 0
                  );
                  const instructorName =
                    flagshipCourse.instructor?.name ||
                    flagshipCourse.tutorNames ||
                    'Ndemy Faculty';
                  const instructorRole =
                    flagshipCourse.instructor?.role ||
                    flagshipCourse.institutionName ||
                    'Lead Instructor';

                  return (
                    <article
                      data-testid="flagship-track"
                      className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
                    >
                      <div className="lg:col-span-6 p-4 sm:p-6 bg-[var(--bg-surface-subtle)] border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] flex items-center">
                        <CourseMonographCover
                          slug={slug}
                          title={title}
                          category={flagshipCourse.category || 'Flagship'}
                          catalogCode={code}
                          level={flagshipCourse.level}
                          duration={duration}
                          aspectRatio="16/10"
                        />
                      </div>

                      <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-[var(--border-subtle)]">
                            <span className="font-mono text-xs tabular-nums text-[var(--accent)] font-medium">
                              Flagship track · {code}
                            </span>
                            <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                              {flagshipCourse.category}
                              {flagshipCourse.level
                                ? ` · ${flagshipCourse.level}`
                                : ''}
                            </span>
                          </div>

                          <Link href={`/courses/${slug}`} className="block group">
                            <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.025em] leading-[1.15] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                              {title}
                            </h3>
                          </Link>

                          <p className="text-sm sm:text-[15px] text-[var(--text-muted)] leading-[1.65] max-w-[54ch]">
                            {flagshipCourse.subtitle ||
                              flagshipCourse.courseDescription}
                          </p>

                          <div className="flex items-center gap-3 pt-1">
                            <div className="w-10 h-10 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--accent)] font-mono text-xs font-semibold flex items-center justify-center flex-shrink-0">
                              {getInitials(instructorName)}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                                {instructorName}
                              </div>
                              <div className="text-xs text-[var(--text-muted)] truncate">
                                {instructorRole}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs tabular-nums">
                            <div>
                              <div className="text-[var(--text-muted)]">
                                Modules
                              </div>
                              <div className="text-[var(--text-primary)] font-semibold mt-0.5">
                                {String(modulesCount).padStart(2, '0')}
                              </div>
                            </div>
                            <div>
                              <div className="text-[var(--text-muted)]">
                                Duration
                              </div>
                              <div className="text-[var(--text-primary)] font-semibold mt-0.5">
                                {duration}
                              </div>
                            </div>
                            <div>
                              <div className="text-[var(--text-muted)]">
                                Rating
                              </div>
                              <div className="text-[var(--text-primary)] font-semibold mt-0.5 inline-flex items-center gap-1">
                                <Star className="w-3 h-3 fill-[var(--accent)] text-[var(--accent)]" />
                                {rating}
                              </div>
                            </div>
                            <div>
                              <div className="text-[var(--text-muted)]">
                                Tuition
                              </div>
                              <div className="text-[var(--text-primary)] font-semibold mt-0.5">
                                {price === 0 ? 'Free' : `$${price}`}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <motion.button
                              type="button"
                              whileTap={
                                reducedMotion ? undefined : { scale: 0.98 }
                              }
                              onClick={() => onInspectSyllabus(flagshipCourse)}
                              className="btn-primary min-h-[44px] px-4 text-xs sm:text-[13px]"
                            >
                              <span>Inspect syllabus</span>
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={
                                reducedMotion ? undefined : { scale: 0.98 }
                              }
                              onClick={() => onPreviewCourse(flagshipCourse)}
                              className="btn-secondary min-h-[44px] px-4 text-xs sm:text-[13px]"
                            >
                              <Play className="w-3.5 h-3.5 fill-[var(--accent)] text-[var(--accent)]" />
                              <span>Watch lesson 01</span>
                            </motion.button>
                            <Link
                              href={`/courses/${slug}`}
                              className="inline-flex items-center gap-1 min-h-[44px] px-3 text-xs sm:text-[13px] font-medium text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
                            >
                              <span>Open course</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })()}

                {/* 2. Six Curated Courses — Desktop/Tablet Grid */}
                {curatedSix.length > 0 && (
                  <>
                    <div
                      data-testid="curated-desktop-grid"
                      className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                      {curatedSix.map((course) => {
                        const slug =
                          course.slug || String(course.id || course._id);
                        const title = course.title || course.courseTitle;
                        const code = getCourseCatalogCode(
                          slug,
                          course.category
                        );
                        const duration =
                          course.duration ||
                          `${Math.round((course.durationMinutes || 720) / 60)}h`;
                        const modulesCount = course.curriculum?.length || 4;
                        const rating = Number(course.rating || 4.8).toFixed(1);
                        const price = Number(
                          course.price ?? course.coursePrice ?? 0
                        );
                        const instructorName =
                          course.instructor?.name ||
                          course.tutorNames ||
                          'Ndemy Faculty';

                        return (
                          <article
                            key={course.id || course._id}
                            className="group rounded-[8px] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] flex flex-col overflow-hidden transition-colors"
                          >
                            <Link
                              href={`/courses/${slug}`}
                              className="block p-3.5 pb-0"
                            >
                              <CourseMonographCover
                                slug={slug}
                                title={title}
                                category={course.category || 'Course'}
                                catalogCode={code}
                                level={course.level}
                                duration={duration}
                                aspectRatio="16/10"
                                compact
                              />
                            </Link>

                            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                              <div className="space-y-2.5">
                                <div className="flex items-center justify-between gap-2 font-mono text-[11px] sm:text-xs tabular-nums text-[var(--text-muted)]">
                                  <span className="text-[var(--accent)] font-medium">
                                    {code}
                                  </span>
                                  <span className="truncate font-sans">
                                    {course.category}
                                  </span>
                                </div>
                                <Link href={`/courses/${slug}`} className="block">
                                  <h3 className="font-display text-lg font-medium tracking-[-0.02em] leading-[1.25] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors line-clamp-2">
                                    {title}
                                  </h3>
                                </Link>
                                <p className="text-xs sm:text-[13px] text-[var(--text-muted)] truncate">
                                  With {instructorName}
                                </p>
                              </div>

                              <div className="pt-3.5 border-t border-[var(--border-subtle)] space-y-2.5">
                                <div className="flex items-center justify-between font-mono text-xs tabular-nums text-[var(--text-muted)]">
                                  <span>
                                    {modulesCount} mod · {duration}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[var(--text-primary)] font-medium">
                                    <Star className="w-3 h-3 fill-[var(--accent)] text-[var(--accent)]" />
                                    {rating}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                                    {price === 0 ? 'Free' : `$${price}`}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <motion.button
                                      type="button"
                                      whileTap={
                                        reducedMotion
                                          ? undefined
                                          : { scale: 0.97 }
                                      }
                                      onClick={() => onInspectSyllabus(course)}
                                      className="min-h-[44px] px-2.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                                    >
                                      Syllabus
                                    </motion.button>
                                    <Link
                                      href={`/courses/${slug}`}
                                      className="min-h-[44px] px-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:text-[var(--text-primary)] transition-colors"
                                    >
                                      <span>Open</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {/* 3. Mobile (< 640px) Swipe-Physics Horizontal Filmstrip */}
                    <div className="sm:hidden space-y-3">
                      <div
                        ref={filmstripRef}
                        onScroll={handleFilmstripScroll}
                        data-testid="curated-mobile-filmstrip"
                        className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 scroll-pl-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                      >
                        {curatedSix.map((course) => {
                          const slug =
                            course.slug || String(course.id || course._id);
                          const title = course.title || course.courseTitle;
                          const code = getCourseCatalogCode(
                            slug,
                            course.category
                          );
                          const duration =
                            course.duration ||
                            `${Math.round((course.durationMinutes || 720) / 60)}h`;
                          const price = Number(
                            course.price ?? course.coursePrice ?? 0
                          );
                          const rating = Number(course.rating || 4.8).toFixed(1);

                          return (
                            <article
                              key={course.id || course._id}
                              className="snap-start shrink-0 w-[calc(100%-2.25rem)] max-w-[332px] rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col overflow-hidden"
                            >
                              <div className="p-3 pb-0">
                                <CourseMonographCover
                                  slug={slug}
                                  title={title}
                                  category={course.category || 'Course'}
                                  catalogCode={code}
                                  level={course.level}
                                  duration={duration}
                                  aspectRatio="16/10"
                                  compact
                                />
                              </div>

                              <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                                    <span className="text-[var(--accent)] font-medium">
                                      {code}
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-[var(--text-primary)]">
                                      <Star className="w-3 h-3 fill-[var(--accent)] text-[var(--accent)]" />
                                      {rating}
                                    </span>
                                  </div>
                                  <h3 className="font-display text-lg font-medium tracking-[-0.02em] leading-[1.25] text-[var(--text-primary)] line-clamp-2">
                                    {title}
                                  </h3>
                                  <div className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                                    {duration} ·{' '}
                                    {price === 0 ? 'Free' : `$${price}`}
                                  </div>
                                </div>

                                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center gap-2">
                                  <motion.button
                                    type="button"
                                    whileTap={
                                      reducedMotion
                                        ? undefined
                                        : { scale: 0.97 }
                                    }
                                    onClick={() => onInspectSyllabus(course)}
                                    className="btn-secondary flex-1 min-h-[44px] text-xs px-3"
                                  >
                                    Syllabus glance
                                  </motion.button>
                                  <Link
                                    href={`/courses/${slug}`}
                                    className="btn-primary min-h-[44px] text-xs px-3.5"
                                  >
                                    <span>Open</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </Link>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>

                      {/* Active slide progress indicator */}
                      <div className="flex items-center justify-between gap-3 pt-1">
                        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                          {String(activeSlide + 1).padStart(2, '0')} /{' '}
                          {String(curatedSix.length).padStart(2, '0')}
                        </span>

                        <div
                          aria-hidden="true"
                          className="relative flex-1 h-[2px] bg-[var(--border-subtle)] overflow-hidden"
                        >
                          <motion.div
                            initial={false}
                            animate={{ scaleX: slideProgress }}
                            transition={
                              reducedMotion
                                ? { duration: 0 }
                                : { duration: 0.24, ease: EDITORIAL_EASE }
                            }
                            className="absolute inset-0 bg-[var(--accent)] origin-left"
                          />
                        </div>

                        <div className="flex items-center gap-1.5">
                          <motion.button
                            type="button"
                            whileTap={
                              reducedMotion ? undefined : { scale: 0.95 }
                            }
                            onClick={() => scrollToSlide(activeSlide - 1)}
                            disabled={activeSlide === 0}
                            aria-label="Previous curated course"
                            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={
                              reducedMotion ? undefined : { scale: 0.95 }
                            }
                            onClick={() => scrollToSlide(activeSlide + 1)}
                            disabled={activeSlide >= curatedSix.length - 1}
                            aria-label="Next curated course"
                            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Bottom Architectural Index Bar */}
                <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {displayedCount} of {courses.length} monographs featured on
                    the front page
                  </span>
                  <motion.div
                    whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  >
                    <Link
                      href="/courses"
                      className="inline-flex items-center gap-2 min-h-[44px] px-1 text-sm font-semibold text-[var(--accent)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      <span>Browse full {courses.length}-course index</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </motion.div>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
