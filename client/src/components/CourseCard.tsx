'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, Star, ArrowRight, Play } from 'lucide-react';
import { Course } from '@/data/coursesData';
import { useAuth } from '@/context/AuthContext';
import { getCategoryFallbackCover } from '@/lib/courseMedia';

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
  const { user, api, hasRemoteApi, backendStatus, refreshProfile, toggleLocalWishlist } = useAuth();

  const courseId = String(course.id || course._id);
  const courseSlug = course.slug || courseId;
  const fallbackCover = getCategoryFallbackCover(course.category);
  const [imgSrc, setImgSrc] = useState(
    course.thumbnailUrl || course.courseThumbnail || fallbackCover,
  );

  useEffect(() => {
    setImgSrc(course.thumbnailUrl || course.courseThumbnail || fallbackCover);
  }, [course.thumbnailUrl, course.courseThumbnail, fallbackCover]);

  const isWishlisted = Boolean(
    user?.wishlist?.includes(courseId) || user?.wishlist?.includes(courseSlug),
  );
  const isEnrolled = Boolean(
    user?.enrolledCourses?.includes(courseId) || user?.enrolledCourses?.includes(course.slug),
  );

  const price = Number(course.price ?? course.coursePrice ?? 0);
  const rating = Number(course.rating || 4.8);
  const duration = course.duration || `${Math.round((course.durationMinutes || 720) / 60)}h`;
  const modulesCount = course.curriculum?.length || 4;
  const instructorName = course.instructor?.name || course.tutorNames || 'Ndemy Instructor';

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
    <article className="course-card group bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] rounded-xl overflow-hidden flex flex-col">
      {/* Clean 16:9 Thumbnail with restrained top-right wishlist control */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#F3F1EC] dark:bg-[#1D212B] border-b border-[#E7E5E0] dark:border-[#242933]">
        <Link href={`/courses/${courseSlug}`} className="block w-full h-full">
          <img
            src={imgSrc}
            alt={course.title || course.courseTitle}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            onError={() => {
              if (imgSrc !== fallbackCover) {
                setImgSrc(fallbackCover);
              }
            }}
          />
        </Link>

        <button
          type="button"
          onClick={handleToggleWishlist}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 dark:bg-[#14171D]/90 text-[#4B5563] dark:text-[#D1D5DB] hover:text-rose-500 border border-[#E7E5E0] dark:border-[#242933] flex items-center justify-center transition-colors shadow-sm cursor-pointer"
          aria-label="Wishlist course"
        >
          <Heart
            className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`}
          />
        </button>
      </div>

      {/* Airy Course Body */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-3">
          {/* Calm single-line track · level metadata */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#4B5563] dark:text-[#9CA3AF] font-medium truncate">
              {course.category || (course.type === 'online' ? 'Live class' : 'Course')}
              {course.level ? ` · ${course.level}` : ''}
            </span>
            {isEnrolled && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#059669] dark:text-[#10B981] flex-shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#059669] dark:bg-[#10B981]" />
                Enrolled
              </span>
            )}
          </div>

          {/* Course Title */}
          <Link href={`/courses/${courseSlug}`} className="block">
            <h3 className="font-display font-semibold text-base sm:text-[17px] text-[#111318] dark:text-[#F4F5F7] leading-snug line-clamp-2 group-hover:text-[#1D4ED8] dark:group-hover:text-[#60A5FA] transition-colors">
              {course.title || course.courseTitle}
            </h3>
          </Link>

          {/* Concise Outcome Summary */}
          <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-[1.6] line-clamp-2">
            {course.subtitle || course.courseDescription}
          </p>

          <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate">
            With {instructorName}
          </div>
        </div>

        {/* Footer: Essential Telemetry + Clear CTA */}
        <div className="pt-4 border-t border-[#E7E5E0] dark:border-[#242933] space-y-3.5">
          <div className="flex items-center justify-between text-xs text-[#4B5563] dark:text-[#9CA3AF] tabular-nums">
            <span className="font-mono">
              {modulesCount} modules · {duration}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-[#111318] dark:text-[#F4F5F7]">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {rating.toFixed(1)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-base font-bold text-[#111318] dark:text-[#F4F5F7] tabular-nums">
              {price === 0 ? 'Free' : `$${price}`}
            </span>

            <div className="flex items-center gap-3">
              {onInspectSyllabus ? (
                <button
                  type="button"
                  onClick={() => onInspectSyllabus(course)}
                  className="text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F5F7] transition-colors cursor-pointer"
                >
                  Syllabus
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePreviewClick}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F5F7] transition-colors cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  Preview
                </button>
              )}

              <Link
                href={`/courses/${courseSlug}`}
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:text-[#1E40AF] dark:hover:text-[#93C5FD] transition-colors"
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
