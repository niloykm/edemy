'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { Heart, Star, ArrowRight, Play } from 'lucide-react';
import { Course } from '@/data/coursesData';
import { useAuth } from '@/context/AuthContext';
import CourseMonographCover from '@/components/CourseMonographCover';
import { getCourseCatalogCode } from '@/lib/courseMedia';
import { useSafeReducedMotion } from '@/lib/motion';

interface CourseCardProps {
  course: Course;
  onPreview?: (course: Course) => void;
  onInspectSyllabus?: (course: Course) => void;
  dense?: boolean;
}

export default function CourseCard({
  course,
  onPreview,
  onInspectSyllabus,
}: CourseCardProps) {
  const router = useRouter();
  const reducedMotion = useSafeReducedMotion();
  const { user, api, hasRemoteApi, backendStatus, refreshProfile, toggleLocalWishlist } = useAuth();

  const courseId = String(course.id || course._id);
  const courseSlug = course.slug || courseId;
  const catalogCode = getCourseCatalogCode(courseSlug, course.category);

  const isWishlisted = Boolean(
    user?.wishlist?.includes(courseId) || user?.wishlist?.includes(courseSlug)
  );
  const isEnrolled = Boolean(
    user?.enrolledCourses?.includes(courseId) || user?.enrolledCourses?.includes(course.slug)
  );

  const price = Number(course.price ?? course.coursePrice ?? 0);
  const rating = Number(course.rating || 4.8);
  const duration = course.duration || `${Math.round((course.durationMinutes || 720) / 60)}h`;
  const modulesCount = course.curriculum?.length || 4;
  const instructorName = course.instructor?.name || course.tutorNames || 'Ndemy Instructor';
  const title = course.title || course.courseTitle;

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      router.push('/auth/login');
      return;
    }
    toggleLocalWishlist(courseId);
    if (hasRemoteApi && backendStatus !== 'paused') {
      try {
        await api.post('/users/wishlist', { courseId });
        await refreshProfile();
      } catch {
        // Optimistic local state already updated
      }
    }
  };

  const handlePreviewClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onPreview) {
      onPreview(course);
    } else {
      router.push(`/courses/${courseSlug}`);
    }
  };

  return (
    <article className="course-card group bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-[8px] overflow-hidden flex flex-col">
      {/* Deterministic Monograph Cover */}
      <div className="p-3.5 pb-0">
        <Link href={`/courses/${courseSlug}`} className="block">
          <CourseMonographCover
            slug={courseSlug}
            title={title}
            category={course.category || (course.type === 'online' ? 'Live class' : 'Course')}
            catalogCode={catalogCode}
            level={course.level}
            duration={duration}
            aspectRatio="16/10"
            compact
          />
        </Link>
      </div>

      {/* Editorial Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs min-h-[44px] -my-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-[11px] sm:text-xs tabular-nums text-[var(--accent)] font-medium truncate">
                {catalogCode}
                {course.level ? ` · ${course.level}` : ''}
              </span>
              {isEnrolled && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[var(--signal)] flex-shrink-0">
                  <span aria-hidden="true" className="w-1.5 h-1.5 bg-[var(--signal)]" />
                  Enrolled
                </span>
              )}
            </div>

            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.94 }}
              onClick={handleToggleWishlist}
              aria-pressed={isWishlisted}
              aria-label="Wishlist course"
              className={`w-11 h-11 min-w-[44px] min-h-[44px] -mr-1.5 rounded-[6px] border flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 ${
                isWishlisted
                  ? 'bg-[var(--bg-surface-subtle)] border-[var(--accent)] text-[var(--accent)]'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--accent)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </motion.button>
          </div>

          <Link href={`/courses/${courseSlug}`} className="block">
            <h3 className="font-display font-medium text-lg text-[var(--text-primary)] leading-[1.25] tracking-[-0.02em] line-clamp-2 group-hover:text-[var(--accent)] transition-colors">
              {title}
            </h3>
          </Link>

          <p className="text-sm text-[var(--text-muted)] leading-[1.6] line-clamp-2">
            {course.subtitle || course.courseDescription}
          </p>

          <div className="text-xs text-[var(--text-muted)] truncate">With {instructorName}</div>
        </div>

        {/* Hairline Footer: Telemetry + Actions */}
        <div className="pt-3.5 border-t border-[var(--border-subtle)] space-y-2.5">
          <div className="flex items-center justify-between font-mono text-xs tabular-nums text-[var(--text-muted)]">
            <span>
              {modulesCount} modules · {duration}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)]">
              <Star className="w-3 h-3 fill-[var(--accent)] text-[var(--accent)]" />
              {rating.toFixed(1)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-base font-semibold tabular-nums text-[var(--text-primary)]">
              {price === 0 ? 'Free' : `$${price}`}
            </span>

            <div className="flex items-center gap-1">
              {onInspectSyllabus ? (
                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                  onClick={() => onInspectSyllabus(course)}
                  className="min-h-[44px] px-2.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  Syllabus
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                  onClick={handlePreviewClick}
                  className="min-h-[44px] px-2.5 inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  <span>Preview</span>
                </motion.button>
              )}

              <Link
                href={`/courses/${courseSlug}`}
                className="min-h-[44px] px-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:text-[var(--text-primary)] transition-colors"
              >
                <span>{isEnrolled ? 'Continue' : 'View course'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
