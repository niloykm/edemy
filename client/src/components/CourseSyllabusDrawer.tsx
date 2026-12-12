'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ChevronDown,
  Clock,
  Layers,
  Play,
  BookOpen,
  CheckCircle2,
  Lock,
  ArrowRight,
  Star,
} from 'lucide-react';
import { Course } from '@/data/coursesData';
import { useAuth } from '@/context/AuthContext';
import { getInitials } from '@/lib/courseMedia';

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
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({});
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
    if (course?.curriculum?.length) {
      setOpenModules({ [course.curriculum[0].id || 'mod-0']: true });
    }
  }, [course]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const outcomes = useMemo(() => (course ? getCourseOutcomes(course) : []), [course]);

  if (!course) return null;

  const courseId = String(course.id || course._id);
  const courseSlug = course.slug || courseId;
  const isEnrolled = Boolean(
    user?.enrolledCourses?.includes(courseId) || user?.enrolledCourses?.includes(courseSlug),
  );
  const price = Number(course.price ?? course.coursePrice ?? 0);
  const instructorName = course.instructor?.name || course.tutorNames || 'Ndemy Instructor';
  const instructorRole = course.instructor?.role || course.institutionName || 'Course Instructor';
  const modules = course.curriculum || [];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111318]/45 backdrop-blur-[2px]"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`Syllabus overview for ${course.title || course.courseTitle}`}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            className="relative z-10 w-full max-w-xl bg-[#FAF9F6] dark:bg-[#0D0F12] border-l border-[#E7E5E0] dark:border-[#242933] h-full flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 bg-white dark:bg-[#14171D] border-b border-[#E7E5E0] dark:border-[#242933] flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                  <span className="font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                    {course.category || 'Course'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{course.level || 'All Levels'}</span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#111318] dark:text-[#F4F5F7] leading-snug">
                  {course.title || course.courseTitle}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close syllabus drawer"
                className="p-2 rounded-lg text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#F3F1EC] dark:hover:bg-[#1D212B] transition-colors cursor-pointer flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
              <div className="space-y-4">
                <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-[1.68] max-w-[65ch]">
                  {course.subtitle || course.courseDescription}
                </p>

                <div className="flex flex-wrap items-center gap-5 text-xs text-[#4B5563] dark:text-[#9CA3AF] font-mono tabular-nums pt-1">
                  <span className="inline-flex items-center gap-1.5 text-[#111318] dark:text-[#F4F5F7] font-semibold font-sans">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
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
                    {course.duration || '16h 30m'}
                  </span>
                </div>
              </div>

              {/* Instructor Card */}
              <div className="p-4 rounded-xl bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] flex items-center gap-3.5">
                {course.instructor?.avatarUrl && !avatarFailed ? (
                  <img
                    src={course.instructor.avatarUrl}
                    alt={instructorName}
                    onError={() => setAvatarFailed(true)}
                    className="w-11 h-11 rounded-full object-cover border border-[#E7E5E0] dark:border-[#242933] flex-shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#EFF6FF] dark:bg-[#1D4ED8]/25 text-[#1D4ED8] dark:text-[#93C5FD] flex items-center justify-center text-xs font-semibold flex-shrink-0">
                    {getInitials(instructorName)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#111318] dark:text-[#F4F5F7] truncate">
                    {instructorName}
                  </div>
                  <div className="text-xs text-[#4B5563] dark:text-[#9CA3AF] truncate">
                    {instructorRole}
                  </div>
                </div>
              </div>

              {/* What You'll Learn */}
              <div className="space-y-3">
                <h3 className="font-display text-sm font-semibold text-[#111318] dark:text-[#F4F5F7]">
                  What you will learn
                </h3>
                <ul className="space-y-2.5">
                  {outcomes.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-[1.6]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#10B981] flex-shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Expandable Syllabus */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold text-[#111318] dark:text-[#F4F5F7]">
                    Course curriculum
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-[#6B7280]">
                    {modules.length} modules
                  </span>
                </div>

                <div className="space-y-2.5">
                  {modules.map((mod, mIdx) => {
                    const modId = mod.id || `mod-${mIdx}`;
                    const expanded = Boolean(openModules[modId]);
                    return (
                      <div
                        key={modId}
                        className="rounded-xl bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] overflow-hidden"
                      >
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() =>
                            setOpenModules((prev) => ({ ...prev, [modId]: !prev[modId] }))
                          }
                          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF9F6] dark:hover:bg-[#1D212B]/60 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#111318] dark:text-[#F4F5F7] truncate">
                              {mod.title}
                            </div>
                            <div className="text-xs text-[#6B7280] font-mono tabular-nums mt-0.5">
                              {mod.lessons && mod.lessons.length > 0
                                ? `${mod.lessons.length} lessons`
                                : 'Guided module'}
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-[#6B7280] transition-transform duration-200 flex-shrink-0 ${
                              expanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                            expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="border-t border-[#E7E5E0] dark:border-[#242933] divide-y divide-[#F3F1EC] dark:divide-[#1D212B]">
                              {(mod.lessons || []).map((lesson, lIdx) => (
                                <div
                                  key={lesson.id || lIdx}
                                  className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    {lesson.isFreePreview || isEnrolled ? (
                                      <Play className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] flex-shrink-0" />
                                    ) : (
                                      <Lock className="w-3.5 h-3.5 text-[#9CA3AF] flex-shrink-0" />
                                    )}
                                    <span className="text-[#111318] dark:text-[#F4F5F7] truncate">
                                      {lesson.title || lesson.lessonTitle}
                                    </span>
                                  </div>
                                  <span className="font-mono tabular-nums text-[#6B7280] flex-shrink-0">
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
            <div className="px-6 py-4 bg-white dark:bg-[#14171D] border-t border-[#E7E5E0] dark:border-[#242933] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-lg font-bold text-[#111318] dark:text-[#F4F5F7]">
                  {price === 0 ? 'Free' : `$${price}`}
                </span>
                {onPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onPreview(course);
                    }}
                    className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline ml-2 cursor-pointer"
                  >
                    Preview Lesson 1
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {!isEnrolled && (
                  <button
                    type="button"
                    onClick={() => enrollLocalCourse(courseSlug)}
                    className="btn-secondary text-sm"
                  >
                    Quick enroll
                  </button>
                )}
                <Link
                  href={`/courses/${courseSlug}`}
                  onClick={onClose}
                  className="btn-primary text-sm"
                >
                  <span>{isEnrolled ? 'Continue learning' : 'Open course studio'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
