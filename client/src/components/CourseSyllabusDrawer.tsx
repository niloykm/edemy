'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  ChevronDown,
  Clock,
  Layers,
  Play,
  BookOpen,
  Check,
  Lock,
  ArrowRight,
  Star,
} from 'lucide-react';
import { Course } from '@/data/coursesData';
import { useAuth } from '@/context/AuthContext';
import { useLenis } from '@/components/MotionProvider';
import CourseMonographCover from '@/components/CourseMonographCover';
import { getCourseCatalogCode, getInitials } from '@/lib/courseMedia';
import { EDITORIAL_EASE, useSafeReducedMotion } from '@/lib/motion';

interface CourseSyllabusDrawerProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  onPreview?: (course: Course) => void;
}

export function getCourseOutcomes(course: Course): string[] {
  const title = (course.title || course.courseTitle || '').toLowerCase();
  const cat = (course.category || '').toLowerCase();

  if (title.includes('distributed') || title.includes('raft')) {
    return [
      'Design production-ready, highly available distributed architectures from scratch.',
      'Analyze Raft consensus state machines and multi-datacenter partition quorums.',
      'Implement resilient error-recovery pipelines, circuit breakers, and telemetry.',
      'Download staff-level system design blueprints, formulas, and RFC specifications.',
    ];
  }
  if (cat.includes('business') || cat.includes('finance') || cat.includes('marketing')) {
    return [
      'Build dynamic financial forecasts, unit economics models, and growth plans.',
      'Translate analytical insights into executive-ready memos and pitch narratives.',
      'Apply repeatable strategic frameworks to pricing, retention, and market entry.',
      'Complete guided workbooks and templates ready for real-world team decisions.',
    ];
  }
  if (cat.includes('design') || cat.includes('ui/ux') || cat.includes('creative')) {
    return [
      'Establish calm typographic hierarchy, accessible contrast, and layout rhythm.',
      'Design reusable component tokens and interactive prototypes from user research.',
      'Run structured usability critiques and refine interfaces with real learner feedback.',
      'Package your final capstone into a clear, portfolio-ready case study.',
    ];
  }
  if (cat.includes('language') || cat.includes('science') || cat.includes('personal')) {
    return [
      'Build daily fluency and structured mental models through active-recall practice.',
      'Apply core concepts in realistic conversational, analytical, or leadership scenarios.',
      'Download concise study guides and structured worksheets for self-paced review.',
      'Validate mastery with module knowledge checks and a verified completion certificate.',
    ];
  }

  return [
    `Master foundational and applied workflows in ${course.category || 'this discipline'}.`,
    'Practice concepts immediately with structured quizzes, study guides, and labs.',
    'Complete real-world module deliverables reviewed against clear quality rubrics.',
    'Earn a verifiable Ndemy certificate upon completing the full curriculum.',
  ];
}

export default function CourseSyllabusDrawer({
  course,
  isOpen,
  onClose,
  onPreview,
}: CourseSyllabusDrawerProps) {
  const { user, enrollLocalCourse } = useAuth();
  const { lenis } = useLenis();
  const reducedMotion = useSafeReducedMotion();
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({});
  const [isMobile, setIsMobile] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsMobile(mql.matches);
    sync();
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', sync);
      return () => mql.removeEventListener('change', sync);
    }
    mql.addListener(sync);
    return () => mql.removeListener(sync);
  }, []);

  useEffect(() => {
    if (course?.curriculum?.length) {
      setOpenModules({ [course.curriculum[0].id || 'mod-0']: true });
    }
  }, [course]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();
    window.addEventListener('keydown', onKeyDown);

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 60);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, lenis]);

  const outcomes = useMemo(() => (course ? getCourseOutcomes(course) : []), [course]);

  if (!course) return null;

  const courseId = String(course.id || course._id);
  const courseSlug = course.slug || courseId;
  const catalogCode = getCourseCatalogCode(courseSlug, course.category);
  const isEnrolled = Boolean(
    user?.enrolledCourses?.includes(courseId) || user?.enrolledCourses?.includes(courseSlug)
  );
  const price = Number(course.price ?? course.coursePrice ?? 0);
  const instructorName = course.instructor?.name || course.tutorNames || 'Ndemy Instructor';
  const instructorRole = course.instructor?.role || course.institutionName || 'Course Instructor';
  const modules = course.curriculum || [];
  const durationLabel = course.duration || '16h 30m';

  const sheetInitial = reducedMotion
    ? { opacity: 1 }
    : isMobile
      ? { y: '100%' }
      : { x: '100%' };
  const sheetAnimate = reducedMotion
    ? { opacity: 1 }
    : isMobile
      ? { y: '0%' }
      : { x: '0%' };
  const sheetExit = reducedMotion
    ? { opacity: 0 }
    : isMobile
      ? { y: '100%' }
      : { x: '100%' };
  const sheetTransition = reducedMotion
    ? { duration: 0.01 }
    : isMobile
      ? { type: 'spring' as const, damping: 30, stiffness: 320 }
      : { duration: 0.28, ease: EDITORIAL_EASE };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className={`fixed inset-0 z-50 flex ${
            isMobile ? 'items-end justify-center' : 'items-stretch justify-end'
          }`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-[#111110]/55"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            data-drawer-variant={isMobile ? 'bottom-sheet' : 'side-drawer'}
            aria-label={`Syllabus overview for ${course.title || course.courseTitle}`}
            initial={sheetInitial}
            animate={sheetAnimate}
            exit={sheetExit}
            transition={sheetTransition}
            className={`relative z-10 flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-hidden ${
              isMobile
                ? 'w-full max-h-[88vh] rounded-t-[8px] border-t border-[var(--border-subtle)]'
                : 'w-full max-w-xl h-full border-l border-[var(--border-subtle)]'
            }`}
          >
            {/* Mobile bottom-sheet handle bar */}
            {isMobile && (
              <div
                aria-hidden="true"
                className="flex justify-center pt-2.5 pb-1 bg-[var(--bg-surface)]"
              >
                <span className="w-10 h-1 bg-[var(--border-strong)] rounded-[2px]" />
              </div>
            )}

            {/* Header */}
            <div className="px-5 sm:px-6 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  <span className="text-[var(--accent)] font-medium">{catalogCode}</span>
                  <span aria-hidden="true">/</span>
                  <span className="truncate font-sans">{course.category || 'Course'}</span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-medium tracking-[-0.02em] text-[var(--text-primary)] leading-snug">
                  {course.title || course.courseTitle}
                </h2>
              </div>

              <motion.button
                ref={closeBtnRef}
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                onClick={onClose}
                aria-label="Close syllabus drawer"
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-subtle)] inline-flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Scrollable Body */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 sm:py-6 space-y-6"
            >
              <CourseMonographCover
                slug={courseSlug}
                title={course.title || course.courseTitle}
                category={course.category || 'Course'}
                catalogCode={catalogCode}
                level={course.level}
                duration={durationLabel}
                aspectRatio="16/10"
                compact
              />

              <div className="space-y-3">
                <p className="text-sm text-[var(--text-muted)] leading-[1.65] max-w-[62ch]">
                  {course.subtitle || course.courseDescription}
                </p>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-[var(--border-subtle)] font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)] font-medium">
                    <Star className="w-3.5 h-3.5 fill-[var(--accent)] text-[var(--accent)]" />
                    {Number(course.rating || 4.8).toFixed(1)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    {modules.length || 4} modules
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    {course.lessonsCount || course.lessons?.length || 12} lessons
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {durationLabel}
                  </span>
                </div>
              </div>

              {/* Instructor Typographic Monogram */}
              <div className="py-3.5 px-4 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-3.5">
                <div className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[4px] bg-[var(--bg-surface-subtle)] border border-[var(--border-strong)] text-[var(--accent)] flex items-center justify-center font-mono text-xs font-semibold flex-shrink-0">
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

              {/* Key Outcomes */}
              <div className="space-y-3">
                <h3 className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  Key outcomes
                </h3>
                <ul className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                  {outcomes.map((item, idx) => (
                    <li
                      key={idx}
                      className="py-2.5 flex items-start gap-2.5 text-sm text-[var(--text-primary)] leading-[1.55]"
                    >
                      <Check
                        className="w-4 h-4 text-[var(--signal)] flex-shrink-0 mt-1"
                        strokeWidth={2.25}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Expandable Syllabus */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    Course curriculum
                  </h3>
                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {String(modules.length).padStart(2, '0')} modules
                  </span>
                </div>

                <div className="border border-[var(--border-subtle)] rounded-[6px] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] overflow-hidden">
                  {modules.map((mod, mIdx) => {
                    const modId = mod.id || `mod-${mIdx}`;
                    const modNum = String(mIdx + 1).padStart(2, '0');
                    const expanded = Boolean(openModules[modId]);
                    return (
                      <div key={modId}>
                        <motion.button
                          type="button"
                          whileTap={reducedMotion ? undefined : { scale: 0.99 }}
                          aria-expanded={expanded}
                          onClick={() =>
                            setOpenModules((prev) => ({ ...prev, [modId]: !prev[modId] }))
                          }
                          className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-surface-subtle)] transition-colors cursor-pointer"
                        >
                          <div className="flex items-baseline gap-3 min-w-0">
                            <span className="font-mono text-xs tabular-nums text-[var(--accent)] flex-shrink-0">
                              {modNum}
                            </span>
                            <div className="min-w-0">
                              <div className="font-display text-[15px] font-medium text-[var(--text-primary)] truncate">
                                {mod.title}
                              </div>
                              <div className="font-mono text-[11px] tabular-nums text-[var(--text-muted)] mt-0.5">
                                {mod.lessons && mod.lessons.length > 0
                                  ? `${mod.lessons.length} lessons`
                                  : 'Guided module'}
                              </div>
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-200 flex-shrink-0 ${
                              expanded ? 'rotate-180' : ''
                            }`}
                          />
                        </motion.button>

                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                            expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] divide-y divide-[var(--border-subtle)]">
                              {(mod.lessons || []).map((lesson, lIdx) => (
                                <div
                                  key={lesson.id || lIdx}
                                  className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)] flex-shrink-0">
                                      {modNum}.{String(lIdx + 1).padStart(2, '0')}
                                    </span>
                                    {lesson.isFreePreview || isEnrolled ? (
                                      <Play className="w-3.5 h-3.5 text-[var(--accent)] flex-shrink-0" />
                                    ) : (
                                      <Lock className="w-3.5 h-3.5 text-[var(--text-muted)] flex-shrink-0" />
                                    )}
                                    <span className="text-[var(--text-primary)] truncate">
                                      {lesson.title || lesson.lessonTitle}
                                    </span>
                                  </div>
                                  <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)] flex-shrink-0">
                                    {lesson.duration || '15 mins'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-5 sm:px-6 py-4 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center justify-between sm:justify-start gap-4">
                <span className="font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                  {price === 0 ? 'Free' : `$${price}`}
                </span>
                {onPreview && (
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                    onClick={() => {
                      onClose();
                      onPreview(course);
                    }}
                    className="min-h-[44px] px-2 text-xs font-semibold text-[var(--accent)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Preview lesson 01
                  </motion.button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {!isEnrolled && (
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                    onClick={() => enrollLocalCourse(courseSlug)}
                    className="btn-secondary min-h-[44px] flex-1 sm:flex-none text-xs px-4"
                  >
                    Quick enroll
                  </motion.button>
                )}
                <motion.div
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  className="flex-1 sm:flex-none"
                >
                  <Link
                    href={`/courses/${courseSlug}`}
                    onClick={onClose}
                    className="btn-primary w-full min-h-[44px] text-xs px-4"
                  >
                    <span>{isEnrolled ? 'Continue' : 'Open course'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
