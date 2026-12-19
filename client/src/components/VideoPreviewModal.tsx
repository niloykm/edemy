'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play, Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Course, Lesson } from '@/data/coursesData';
import { useLenis } from '@/components/MotionProvider';
import { getCourseCatalogCode } from '@/lib/courseMedia';
import { EDITORIAL_EASE, useSafeReducedMotion } from '@/lib/motion';

interface VideoPreviewModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
}

function getYouTubeId(url: string) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export default function VideoPreviewModal({ course, isOpen, onClose }: VideoPreviewModalProps) {
  const { lenis } = useLenis();
  const reducedMotion = useSafeReducedMotion();
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const previewLessons = course?.lessons?.filter((l) => l.isFreePreview || l.type === 'video') || [];

  useEffect(() => {
    setVideoError(false);
    if (course && previewLessons.length > 0) {
      setActiveLesson(previewLessons[0]);
    } else {
      setActiveLesson(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course]);

  useEffect(() => {
    setVideoError(false);
  }, [activeLesson?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, lenis]);

  if (!isOpen || !course) return null;

  const currentVideoUrl = activeLesson?.videoUrl || course.previewVideoUrl;
  const ytId = currentVideoUrl ? getYouTubeId(currentVideoUrl) : null;
  const courseSlug = course.slug || String(course.id || course._id);
  const catalogCode = getCourseCatalogCode(courseSlug, course.category);
  const rawPoster = course.thumbnailUrl || course.courseThumbnail;
  const localPoster = rawPoster && rawPoster.startsWith('/') ? rawPoster : undefined;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        {/* Flat Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.16 }}
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 bg-[#111110]/70"
        />

        {/* Modal Dialog Shell */}
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${course.title || course.courseTitle}`}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 6 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
          className="relative w-full max-w-4xl bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden z-10 flex flex-col max-h-[90vh]"
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <span className="px-2 py-0.5 rounded-[4px] font-mono text-[11px] font-medium tabular-nums bg-[var(--bg-surface)] text-[var(--accent)] border border-[var(--border-subtle)] flex-shrink-0">
                {catalogCode}
              </span>
              <h3 className="font-display text-sm sm:text-base font-medium text-[var(--text-primary)] truncate">
                {course.title || course.courseTitle}
              </h3>
            </div>
            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              onClick={onClose}
              className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-subtle)] transition-colors cursor-pointer flex-shrink-0"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Player & Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-y-auto min-h-0">
            {/* Player Column */}
            <div className="lg:col-span-8 flex flex-col bg-[#111110]">
              <div className="relative aspect-video w-full bg-[#111110]">
                {ytId ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`}
                    title="Course Preview Video"
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : currentVideoUrl && !videoError ? (
                  <video
                    ref={videoRef}
                    key={currentVideoUrl}
                    src={currentVideoUrl}
                    controls
                    playsInline
                    poster={localPoster}
                    onError={() => setVideoError(true)}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#F3F0E8] bg-[#111110] space-y-3">
                    <div className="w-12 h-12 rounded-[6px] bg-[#1A1917] border border-[#2B2926] flex items-center justify-center">
                      <Play className="w-5 h-5 text-[#F06438] ml-0.5" />
                    </div>
                    <div className="space-y-1 max-w-sm">
                      <p className="font-display text-base font-medium text-[#F3F0E8]">
                        {activeLesson?.title || course.title}
                      </p>
                      <p className="text-xs text-[#A6A096]">
                        Open the full course studio to inspect study guides, workbooks, and lesson modules.
                      </p>
                    </div>
                    <Link
                      href={`/courses/${courseSlug}`}
                      onClick={onClose}
                      className="btn-primary min-h-[44px] text-xs px-4"
                    >
                      <span>Open full lesson</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Video Info Strip */}
              <div className="p-4 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] space-y-1.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      Current lecture
                    </span>
                    <h4 className="font-display text-sm sm:text-base font-medium text-[var(--text-primary)] mt-0.5">
                      {activeLesson?.title || 'Course Architecture & Syllabus Overview'}
                    </h4>
                  </div>
                  {activeLesson?.duration && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-2 py-1 rounded-[4px] font-mono tabular-nums flex-shrink-0">
                      <Clock className="w-3 h-3" />
                      {activeLesson.duration}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Syllabus Rail on Right */}
            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                  <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                    Sample modules
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                    {previewLessons.length} previewable
                  </span>
                </div>

                <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] max-h-60 overflow-y-auto">
                  {previewLessons.map((l, i) => {
                    const isSelected = activeLesson?.id === l.id;
                    return (
                      <motion.button
                        key={l.id || i}
                        type="button"
                        whileTap={reducedMotion ? undefined : { scale: 0.99 }}
                        onClick={() => setActiveLesson(l)}
                        className={`w-full min-h-[44px] text-left px-2.5 py-2 text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                            : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]'
                        }`}
                      >
                        <span className="truncate pr-2">{l.title}</span>
                        <span className="text-[11px] text-[var(--text-muted)] tabular-nums font-mono flex-shrink-0">
                          {l.duration || '10:00'}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] mt-4">
                <motion.div whileTap={reducedMotion ? undefined : { scale: 0.98 }}>
                  <Link
                    href={`/courses/${courseSlug}`}
                    onClick={onClose}
                    className="btn-primary w-full min-h-[44px] text-xs"
                  >
                    <span>Open full syllabus</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
