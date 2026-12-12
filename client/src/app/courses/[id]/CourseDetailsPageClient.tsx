'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';
import BackendStatusBanner from '@/components/BackendStatusBanner';
import ScrollProgressBar from '@/components/ScrollProgressBar';
import { getCourseOutcomes } from '@/components/CourseSyllabusDrawer';
import { useAuth } from '@/context/AuthContext';
import {
  Course,
  Lesson,
  getCourseByIdOrSlug,
  SEED_COURSES,
  isDownloadableLesson,
  getLessonDownloadInfo,
} from '@/data/coursesData';
import {
  Star,
  Clock,
  Users,
  CheckCircle2,
  Circle,
  Play,
  Pause,
  Lock,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Video,
  MapPin,
  FileText,
  CreditCard,
  Award,
  ArrowLeft,
  ExternalLink,
  Heart,
  CheckSquare,
  Square,
  Download,
  FileCode,
  FolderArchive,
  Globe,
  Headphones,
  Volume2,
  VolumeX,
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Copy,
  Check,
  Info,
  Layers,
  PanelRightClose,
  PanelRightOpen,
  Keyboard,
  NotebookPen,
} from 'lucide-react';

function getYouTubeId(url: string) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

function formatAudioTime(seconds: number): string {
  if (isNaN(seconds) || seconds <= 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

const NOTES_STORAGE_PREFIX = 'ndemy_lesson_notes_v1_';

export default function CourseDetailsPageClient({
  initialCourse,
  courseIdOrSlug,
}: {
  initialCourse: Course | null;
  courseIdOrSlug: string;
}) {
  const {
    api,
    user,
    hasRemoteApi,
    backendStatus,
    refreshProfile,
    toggleLocalWishlist,
    enrollLocalCourse,
    getLocalProgress,
    toggleLocalLessonProgress,
  } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const videoPlayerRef = useRef<HTMLVideoElement | null>(null);

  const course: Course = useMemo(() => {
    if (initialCourse) return initialCourse;
    const found = getCourseByIdOrSlug(courseIdOrSlug);
    return found || SEED_COURSES[0];
  }, [initialCourse, courseIdOrSlug]);

  const courseId = String(course.id || course._id);
  const courseSlug = course.slug || courseId;

  const [isPurchasing, setIsPurchasing] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [downloadToast, setDownloadToast] = useState<{ filename: string; success: boolean } | null>(
    null,
  );
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [studioTab, setStudioTab] = useState<'overview' | 'notes' | 'resources'>('overview');

  const allLessonsList = useMemo(() => {
    if (course.lessons && course.lessons.length > 0) return course.lessons;
    const flat: Lesson[] = [];
    course.curriculum?.forEach((m) => {
      if (m.lessons) flat.push(...m.lessons);
    });
    return flat;
  }, [course]);

  const defaultLesson = useMemo(() => {
    if (allLessonsList.length > 0) {
      const preview = allLessonsList.find((l) => l.isFreePreview);
      return preview || allLessonsList[0];
    }
    return null;
  }, [allLessonsList]);

  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(defaultLesson);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [updatingProgress, setUpdatingProgress] = useState<string | null>(null);

  // Lesson notes persisted in localStorage
  const [lessonNote, setLessonNote] = useState('');
  const [noteSavedAt, setNoteSavedAt] = useState<string | null>(null);

  // Audio Player State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioPlaybackRate, setAudioPlaybackRate] = useState(1);
  const [isAudioMuted, setIsAudioMuted] = useState(false);

  // Image Zoom & Lightbox
  const [imageZoom, setImageZoom] = useState(1);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [copiedResourceLink, setCopiedResourceLink] = useState(false);

  // Collapsible module states
  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    course.curriculum?.forEach((mod, idx) => {
      initial[mod.id || `mod-${idx}`] = true;
    });
    return initial;
  });

  const toggleModule = (modId: string) => {
    setOpenModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const isEnrolled = Boolean(
    user?.enrolledCourses?.includes(courseId) || user?.enrolledCourses?.includes(courseSlug),
  );
  const isWishlisted = Boolean(
    user?.wishlist?.includes(courseId) || user?.wishlist?.includes(courseSlug),
  );

  const loadProgress = useCallback(async () => {
    const localIds = getLocalProgress(courseSlug);
    if (localIds.length > 0) {
      setCompletedLessons(localIds);
    }

    if (isEnrolled && user && api && hasRemoteApi && backendStatus !== 'paused') {
      try {
        const pRes = await api.get(`/courses/${courseId}/progress`);
        if (Array.isArray(pRes.data?.completedLessons)) {
          setCompletedLessons(
            Array.from(new Set([...localIds, ...pRes.data.completedLessons])),
          );
        }
      } catch {
        // Keep local progress silently
      }
    }
  }, [isEnrolled, user, api, hasRemoteApi, backendStatus, courseId, courseSlug, getLocalProgress]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  // Load saved note whenever selected lesson changes
  useEffect(() => {
    if (!selectedLesson || typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem(`${NOTES_STORAGE_PREFIX}${courseSlug}_${selectedLesson.id}`);
      setLessonNote(saved || '');
      setNoteSavedAt(null);
    } catch {
      setLessonNote('');
    }
  }, [courseSlug, selectedLesson]);

  const handleSaveNote = (value: string) => {
    setLessonNote(value);
    if (!selectedLesson || typeof window === 'undefined') return;
    try {
      localStorage.setItem(`${NOTES_STORAGE_PREFIX}${courseSlug}_${selectedLesson.id}`, value);
      setNoteSavedAt('Saved locally');
    } catch {
      // Ignore storage quota issues
    }
  };

  useEffect(() => {
    if (!isImageModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsImageModalOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isImageModalOpen]);

  useEffect(() => {
    if (searchParams?.get('success') === 'true') {
      refreshProfile?.().then(() => {
        setStatusToast('Payment successful! You are now enrolled in this course.');
        router.replace(`/courses/${courseSlug}`);
      });
    } else if (searchParams?.get('canceled') === 'true') {
      setStatusToast('Checkout was canceled. You can resume enrollment anytime.');
      router.replace(`/courses/${courseSlug}`);
    }
  }, [searchParams, refreshProfile, router, courseSlug]);

  useEffect(() => {
    setIsAudioPlaying(false);
    setAudioCurrentTime(0);
    setImageZoom(1);
    setIsImageModalOpen(false);
    setCopiedResourceLink(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [selectedLesson?.id]);

  const selectNextLesson = useCallback(() => {
    if (!selectedLesson || allLessonsList.length === 0) return;
    const currentIdx = allLessonsList.findIndex((l) => l.id === selectedLesson.id);
    if (currentIdx !== -1 && currentIdx < allLessonsList.length - 1) {
      setSelectedLesson(allLessonsList[currentIdx + 1]);
    }
  }, [selectedLesson, allLessonsList]);

  const togglePlayCurrentMedia = useCallback(() => {
    const lType = selectedLesson?.type || selectedLesson?.lessonType || 'video';
    if (lType === 'audio') {
      if (!audioRef.current) return;
      if (isAudioPlaying) {
        audioRef.current.pause();
        setIsAudioPlaying(false);
      } else {
        audioRef.current
          .play()
          .then(() => setIsAudioPlaying(true))
          .catch(() => {});
      }
    } else if (lType === 'video' && videoPlayerRef.current) {
      if (videoPlayerRef.current.paused) {
        videoPlayerRef.current.play().catch(() => {});
      } else {
        videoPlayerRef.current.pause();
      }
    }
  }, [selectedLesson, isAudioPlaying]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlayCurrentMedia();
      } else if (e.shiftKey && (e.key === 'N' || e.key === 'n')) {
        e.preventDefault();
        selectNextLesson();
      } else if (e.key === 's' || e.key === 'S') {
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          setIsDrawerOpen((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlayCurrentMedia, selectNextLesson]);

  const handleEnroll = async () => {
    setIsPurchasing(true);
    try {
      if (user && hasRemoteApi && backendStatus !== 'paused') {
        const res = await api.post('/purchases', { courseId });
        if (res.data && res.data.url) {
          window.location.href = res.data.url;
          return;
        }
      }
      enrollLocalCourse(courseSlug);
      setStatusToast('Enrolled successfully! All course lessons and downloads are now unlocked.');
      setTimeout(() => setStatusToast(null), 4000);
    } catch {
      enrollLocalCourse(courseSlug);
      setStatusToast('Enrolled in instant preview mode! Full curriculum unlocked.');
      setTimeout(() => setStatusToast(null), 4000);
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleToggleWishlist = async () => {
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

  const handleShare = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleDownload = async (url: string, filename: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!url) return;
    setDownloadingFile(filename);

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Download request failed');
      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename || url.split('/').pop() || 'download';
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(blobUrl);
      document.body.removeChild(link);
      setDownloadToast({ filename, success: true });
    } catch {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || url.split('/').pop() || 'download';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloadToast({ filename, success: true });
    } finally {
      setDownloadingFile(null);
      setTimeout(() => setDownloadToast(null), 3000);
    }
  };

  const handleToggleProgress = async (lessonId: string, currentCompleted: boolean) => {
    setUpdatingProgress(lessonId);
    const nextCompletedList = toggleLocalLessonProgress(courseSlug, lessonId, !currentCompleted);
    setCompletedLessons(nextCompletedList);

    if (user && hasRemoteApi && backendStatus !== 'paused') {
      try {
        const res = await api.post(`/courses/${courseId}/progress`, {
          lessonId,
          completed: !currentCompleted,
        });
        if (Array.isArray(res.data?.completedLessons)) {
          setCompletedLessons(res.data.completedLessons);
        }
      } catch {
        // Keep optimistic local progress
      }
    }
    setUpdatingProgress(null);
  };

  const activeLessonType = selectedLesson?.type || selectedLesson?.lessonType || 'video';
  const activeVideoUrl =
    selectedLesson?.videoUrl || (activeLessonType === 'video' ? course.previewVideoUrl : undefined);
  const ytId = activeVideoUrl ? getYouTubeId(activeVideoUrl) : null;
  const canAccessLesson = isEnrolled || Boolean(selectedLesson?.isFreePreview);
  const downloadInfo = selectedLesson ? getLessonDownloadInfo(selectedLesson) : null;

  const formatLabel =
    activeLessonType === 'video'
      ? 'Video Lecture'
      : activeLessonType === 'audio'
      ? 'Audio Studio'
      : activeLessonType === 'image'
      ? 'System Blueprint'
      : activeLessonType === 'pdf'
      ? 'Technical PDF'
      : activeLessonType === 'doc'
      ? 'Engineering Spec'
      : activeLessonType === 'file'
      ? 'Code Archive'
      : activeLessonType === 'link'
      ? 'Web Resource'
      : 'Workspace';

  const price = Number(course.price ?? course.coursePrice ?? 99);
  const originalPrice = Number(course.originalPrice ?? 199);
  const discount =
    course.discount ||
    (originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0);
  const rating = Number(course.rating || 4.9);
  const reviewsCount = course.reviewsCount || 1420;
  const outcomes = useMemo(() => getCourseOutcomes(course), [course]);
  const downloadableResources = useMemo(
    () =>
      allLessonsList
        .map((lesson) => ({ lesson, info: getLessonDownloadInfo(lesson) }))
        .filter((entry): entry is { lesson: Lesson; info: NonNullable<ReturnType<typeof getLessonDownloadInfo>> } =>
          Boolean(entry.info),
        ),
    [allLessonsList],
  );
  const completionPct = allLessonsList.length
    ? Math.round((completedLessons.length / allLessonsList.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0D0F12] text-[#111318] dark:text-[#F4F5F7] transition-colors">
      <Navbar />
      <BackendStatusBanner />
      <ScrollProgressBar />

      {statusToast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#111318] border border-emerald-500/40 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2.5 text-xs"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{statusToast}</span>
          <button
            type="button"
            onClick={() => setStatusToast(null)}
            className="ml-2 text-neutral-400 hover:text-white cursor-pointer"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      {downloadToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#111318] border border-[#242933] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <div>
            <p className="font-semibold text-white">Download initiated</p>
            <p className="text-[11px] text-neutral-400 font-mono truncate max-w-xs">
              {downloadToast.filename}
            </p>
          </div>
        </div>
      )}

      {isImageModalOpen && selectedLesson && downloadInfo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Blueprint fullscreen viewer"
          onClick={() => setIsImageModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-4 right-4 flex items-center gap-2 z-10"
          >
            <button
              type="button"
              onClick={() => handleDownload(downloadInfo.url, downloadInfo.fileName)}
              className="btn-primary text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Blueprint ({downloadInfo.fileSize})</span>
            </button>
            <button
              type="button"
              onClick={() => setIsImageModalOpen(false)}
              className="btn-secondary text-xs"
            >
              Close
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-6xl max-h-[85vh] w-full flex items-center justify-center overflow-auto p-4"
          >
            <img
              src={selectedLesson.imageUrl || downloadInfo.url}
              alt={selectedLesson.title}
              className="max-w-full max-h-[80vh] object-contain rounded-lg border border-neutral-800"
            />
          </div>
        </div>
      )}

      <div className="pt-16">
        {/* Breadcrumb & Studio Utility Bar */}
        <div className="border-b border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between text-xs text-[#4B5563] dark:text-[#9CA3AF]">
            <div className="flex items-center gap-2 truncate pr-4">
              <Link
                href="/courses"
                className="hover:text-[#111318] dark:hover:text-[#F4F5F7] flex items-center gap-1.5 font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Courses
              </Link>
              <span>/</span>
              <span className="hidden sm:inline">{course.category}</span>
              <span className="hidden sm:inline">/</span>
              <span className="font-semibold text-[#111318] dark:text-[#F4F5F7] truncate">
                {course.title || course.courseTitle}
              </span>
            </div>

            <div className="flex items-center gap-2.5 flex-shrink-0">
              <div className="hidden lg:flex items-center gap-2 text-[11px] font-mono text-[#6B7280] bg-[#FAF9F6] dark:bg-[#0D0F12] px-2.5 py-1 rounded-lg border border-[#E7E5E0] dark:border-[#242933]">
                <Keyboard className="w-3 h-3" />
                <span>[Space] Play/Pause</span>
                <span>•</span>
                <span>[Shift+N] Next</span>
                <span>•</span>
                <span>[S] Syllabus</span>
              </div>

              <button
                type="button"
                onClick={() => setIsDrawerOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E7E5E0] dark:border-[#242933] hover:bg-[#FAF9F6] dark:hover:bg-[#1D212B] text-[#111318] dark:text-[#F4F5F7] font-medium transition-colors cursor-pointer"
                title="Toggle Syllabus Drawer (S)"
              >
                {isDrawerOpen ? (
                  <PanelRightClose className="w-3.5 h-3.5" />
                ) : (
                  <PanelRightOpen className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">{isDrawerOpen ? 'Hide syllabus' : 'Syllabus'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="px-2.5 py-1.5 rounded-lg border border-[#E7E5E0] dark:border-[#242933] hover:bg-[#FAF9F6] dark:hover:bg-[#1D212B] font-medium text-xs text-[#111318] dark:text-[#F4F5F7] cursor-pointer"
              >
                {copiedLink ? 'Copied' : 'Share'}
              </button>

              <button
                type="button"
                onClick={handleToggleWishlist}
                className="p-1.5 rounded-lg border border-[#E7E5E0] dark:border-[#242933] hover:bg-[#FAF9F6] dark:hover:bg-[#1D212B] cursor-pointer"
                aria-label="Wishlist"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-[#6B7280]'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Calm Editorial Course Header */}
        <section className="bg-white dark:bg-[#14171D] border-b border-[#E7E5E0] dark:border-[#242933] py-8 sm:py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-[68ch] space-y-4">
              <div className="flex items-center gap-2.5 flex-wrap text-xs">
                <span className="px-2.5 py-1 rounded-full font-medium bg-[#EFF6FF] dark:bg-[#1D4ED8]/20 text-[#1D4ED8] dark:text-[#93C5FD]">
                  {course.category}
                </span>
                <span className="px-2.5 py-1 rounded-full font-medium bg-[#F3F1EC] dark:bg-[#1D212B] text-[#4B5563] dark:text-[#D1D5DB]">
                  {course.level}
                </span>
                <span className="px-2.5 py-1 rounded-full font-medium bg-[#F3F1EC] dark:bg-[#1D212B] text-[#4B5563] dark:text-[#D1D5DB] inline-flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" /> Multi-Format Content
                </span>
                {isEnrolled && (
                  <span className="px-2.5 py-1 rounded-full font-medium bg-emerald-50 dark:bg-emerald-950/40 text-[#059669] dark:text-[#6EE7B7]">
                    Enrolled
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#111318] dark:text-[#F4F5F7]">
                {course.title || course.courseTitle}
              </h1>

              <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#9CA3AF] leading-[1.68]">
                {course.subtitle || course.courseDescription}
              </p>

              <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-[#4B5563] dark:text-[#9CA3AF] pt-1 tabular-nums">
                <div className="flex items-center gap-1.5 text-[#111318] dark:text-[#F4F5F7] font-semibold">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{rating.toFixed(1)}</span>
                  <span className="text-[#6B7280] font-normal">({reviewsCount} ratings)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#6B7280]" />
                  <span>{course.enrolledStudents?.length || 1420} enrolled</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono">
                  <Clock className="w-4 h-4 text-[#6B7280]" />
                  <span>{course.duration || '24h 30m'}</span>
                </div>
                <div>
                  <span className="text-[#6B7280]">Instructor: </span>
                  <span className="font-medium text-[#111318] dark:text-[#F4F5F7]">
                    {course.instructor?.name || course.tutorNames}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FOCUSED LESSON STUDIO + SYLLABUS DRAWER */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F4F5F7]">
              Interactive Learning Classroom
            </h2>
            <span className="text-xs font-mono tabular-nums text-[#6B7280]">
              {completedLessons.length} / {allLessonsList.length} lessons completed
            </span>
          </div>

          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {/* Primary Lesson Stage */}
            <div className={`w-full transition-all duration-200 ${isDrawerOpen ? 'lg:w-[64%]' : 'lg:w-full'}`}>
              <div className="bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] rounded-2xl overflow-hidden shadow-xs">
                {/* Format Header */}
                <div className="px-5 py-3 bg-[#FAF9F6] dark:bg-[#0D0F12] border-b border-[#E7E5E0] dark:border-[#242933] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#059669] dark:bg-[#10B981]" />
                    <h2 className="font-display font-semibold text-xs sm:text-sm text-[#111318] dark:text-[#F4F5F7]">
                      {formatLabel}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedLesson?.isFreePreview && !isEnrolled && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-[#059669] dark:text-[#6EE7B7]">
                        Free preview
                      </span>
                    )}
                    {downloadInfo && canAccessLesson && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F3F1EC] dark:bg-[#1D212B] text-[#4B5563] dark:text-[#D1D5DB]">
                        Download available
                      </span>
                    )}
                  </div>
                </div>

                {/* Main Content Viewport */}
                <div className="w-full bg-[#111318] relative min-h-[380px] sm:min-h-[440px] flex items-center justify-center">
                  {canAccessLesson ? (
                    activeLessonType === 'audio' ? (
                      <div className="bg-slate-900 w-full p-6 sm:p-8 flex flex-col justify-between space-y-6">
                        <audio
                          ref={audioRef}
                          src={
                            selectedLesson?.audioUrl ||
                            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
                          }
                          onTimeUpdate={() => {
                            if (audioRef.current) {
                              setAudioCurrentTime(audioRef.current.currentTime);
                            }
                          }}
                          onLoadedMetadata={() => {
                            if (audioRef.current) {
                              setAudioDuration(audioRef.current.duration);
                            }
                          }}
                          onEnded={() => setIsAudioPlaying(false)}
                          className="hidden"
                        />

                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-neutral-800 pb-5">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-neutral-800 border border-neutral-700 text-neutral-300 flex items-center justify-center">
                              <Headphones className="w-6 h-6" />
                            </div>
                            <div>
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                                Audio Deep-Dive &amp; Discussion (Media Stream)
                              </span>
                              <h3 className="text-sm font-semibold text-white mt-0.5">
                                {selectedLesson?.title}
                              </h3>
                              <p className="text-xs text-neutral-400 mt-0.5">
                                Speaker: {course.instructor?.name || 'Staff Instructors'} •{' '}
                                {course.institutionName}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-end gap-1 h-8 px-3 py-1.5 bg-neutral-950 rounded-lg border border-neutral-800">
                            {[14, 28, 20, 32, 16, 24, 20, 30].map((h, idx) => (
                              <div
                                key={idx}
                                className={`w-1 rounded-sm ${
                                  isAudioPlaying ? 'bg-neutral-300 animate-pulse' : 'bg-neutral-700'
                                }`}
                                style={{ height: isAudioPlaying ? `${h}px` : '6px' }}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <input
                            type="range"
                            aria-label="Audio playback position"
                            min={0}
                            max={audioDuration || 1335}
                            value={audioCurrentTime}
                            onChange={(e) => {
                              const newTime = Number(e.target.value);
                              setAudioCurrentTime(newTime);
                              if (audioRef.current) {
                                audioRef.current.currentTime = newTime;
                              }
                            }}
                            className="w-full accent-neutral-200 cursor-pointer h-1.5 bg-neutral-800 rounded appearance-none"
                          />
                          <div className="flex justify-between text-xs font-mono tabular-nums text-neutral-400">
                            <span>{formatAudioTime(audioCurrentTime)}</span>
                            <span>{formatAudioTime(audioDuration || 1335)}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (!audioRef.current) return;
                                if (isAudioPlaying) {
                                  audioRef.current.pause();
                                  setIsAudioPlaying(false);
                                } else {
                                  audioRef.current
                                    .play()
                                    .then(() => setIsAudioPlaying(true))
                                    .catch(() => {});
                                }
                              }}
                              className="px-4 py-2 rounded-lg bg-white text-neutral-950 text-xs font-semibold flex items-center gap-1.5 hover:bg-neutral-200 transition-colors cursor-pointer"
                              aria-label={isAudioPlaying ? 'Pause audio' : 'Play audio'}
                            >
                              {isAudioPlaying ? (
                                <Pause className="w-3.5 h-3.5 fill-current" />
                              ) : (
                                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                              )}
                              <span>{isAudioPlaying ? 'Pause' : 'Play audio'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (audioRef.current) {
                                  audioRef.current.currentTime = Math.max(
                                    0,
                                    audioRef.current.currentTime - 10,
                                  );
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-mono cursor-pointer"
                              title="Rewind 10s"
                            >
                              -10s
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (audioRef.current) {
                                  audioRef.current.currentTime = Math.min(
                                    audioDuration || 1335,
                                    audioRef.current.currentTime + 10,
                                  );
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-mono cursor-pointer"
                              title="Forward 10s"
                            >
                              +10s
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (!audioRef.current) return;
                                const rates = [1, 1.25, 1.5, 2];
                                const next =
                                  rates[(rates.indexOf(audioPlaybackRate) + 1) % rates.length];
                                audioRef.current.playbackRate = next;
                                setAudioPlaybackRate(next);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-mono text-xs cursor-pointer"
                            >
                              <span>Speed: {audioPlaybackRate}x</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (!audioRef.current) return;
                                audioRef.current.muted = !isAudioMuted;
                                setIsAudioMuted(!isAudioMuted);
                              }}
                              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
                              aria-label={isAudioMuted ? 'Unmute' : 'Mute'}
                            >
                              {isAudioMuted ? (
                                <VolumeX className="w-4 h-4 text-rose-400" />
                              ) : (
                                <Volume2 className="w-4 h-4 text-neutral-300" />
                              )}
                            </button>
                          </div>
                        </div>

                        {selectedLesson?.summary && (
                          <div className="bg-neutral-950/80 border border-neutral-800 rounded-lg p-3.5 text-xs text-neutral-300 space-y-1">
                            <p className="font-semibold text-neutral-400 text-[11px] uppercase tracking-wider flex items-center gap-1">
                              <Info className="w-3 h-3" /> Discussion notes
                            </p>
                            <p className="leading-relaxed text-neutral-400">{selectedLesson.summary}</p>
                          </div>
                        )}
                      </div>
                    ) : activeLessonType === 'image' ? (
                      <div className="w-full h-full flex flex-col bg-neutral-950 relative">
                        <div className="p-3.5 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between flex-wrap gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <ImageIcon className="w-4 h-4 text-neutral-400" />
                            <span className="font-semibold text-white">Blueprint Viewer</span>
                            {downloadInfo?.fileSize && (
                              <span className="text-[11px] font-mono text-neutral-400 bg-neutral-800 px-2 py-0.5 rounded">
                                {downloadInfo.fileSize}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setImageZoom((z) => Math.max(0.75, z - 0.25))}
                              className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
                              title="Zoom Out"
                            >
                              <ZoomOut className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setImageZoom(1)}
                              className="px-2 py-1 rounded bg-neutral-800 text-neutral-300 text-[11px] font-mono cursor-pointer"
                            >
                              {Math.round(imageZoom * 100)}%
                            </button>

                            <button
                              type="button"
                              onClick={() => setImageZoom((z) => Math.min(2.5, z + 0.25))}
                              className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
                              title="Zoom In"
                            >
                              <ZoomIn className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setIsImageModalOpen(true)}
                              className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
                              title="Fullscreen"
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                            </button>

                            {downloadInfo && (
                              <button
                                type="button"
                                onClick={(e) =>
                                  handleDownload(downloadInfo.url, downloadInfo.fileName, e)
                                }
                                disabled={downloadingFile === downloadInfo.fileName}
                                className="px-3 py-1.5 bg-white text-neutral-950 font-semibold text-xs rounded-lg hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>
                                  {downloadingFile === downloadInfo.fileName
                                    ? 'Downloading...'
                                    : 'Download Blueprint'}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="w-full min-h-[380px] p-6 flex items-center justify-center overflow-auto bg-neutral-950">
                          <div
                            style={{
                              transform: `scale(${imageZoom})`,
                              transformOrigin: 'center center',
                              transition: 'transform 0.15s ease-out',
                            }}
                            className="cursor-zoom-in max-w-full flex justify-center"
                            onClick={() => setIsImageModalOpen(true)}
                          >
                            <img
                              src={
                                selectedLesson?.imageUrl ||
                                downloadInfo?.url ||
                                '/downloads/raft-consensus-blueprint.svg'
                              }
                              alt={selectedLesson?.title}
                              className="max-h-[460px] object-contain rounded border border-neutral-800"
                            />
                          </div>
                        </div>

                        {selectedLesson?.imageCaption && (
                          <div className="p-3.5 bg-neutral-900 border-t border-neutral-800 text-xs text-neutral-400">
                            {selectedLesson.imageCaption}
                          </div>
                        )}
                      </div>
                    ) : activeLessonType === 'pdf' ? (
                      <div className="w-full flex flex-col bg-neutral-950">
                        <div className="p-3.5 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between flex-wrap gap-2 text-xs">
                          <div className="flex items-center gap-2.5">
                            <FileText className="w-4 h-4 text-neutral-400" />
                            <div>
                              <h4 className="font-semibold text-white">
                                Technical PDF Whitepaper &amp; Reference Guide
                              </h4>
                              <p className="text-[11px] text-neutral-400 font-mono">
                                {downloadInfo?.fileName} • {downloadInfo?.fileSize || '2.4 MB'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <a
                              href={selectedLesson?.pdfUrl || downloadInfo?.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-medium text-xs flex items-center gap-1"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Open Fullscreen</span>
                            </a>

                            {downloadInfo && (
                              <button
                                type="button"
                                onClick={(e) =>
                                  handleDownload(downloadInfo.url, downloadInfo.fileName, e)
                                }
                                disabled={downloadingFile === downloadInfo.fileName}
                                className="px-3 py-1.5 bg-white text-neutral-950 font-semibold text-xs rounded-lg hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>
                                  {downloadingFile === downloadInfo.fileName
                                    ? 'Downloading...'
                                    : 'Download PDF'}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="w-full h-[520px] bg-neutral-950 p-1">
                          <iframe
                            src={
                              selectedLesson?.pdfUrl ||
                              downloadInfo?.url ||
                              '/downloads/distributed-systems-staff-cheatsheet.pdf'
                            }
                            title={selectedLesson?.title || 'PDF Document'}
                            className="w-full h-full rounded border border-neutral-800 bg-neutral-900"
                          />
                        </div>
                      </div>
                    ) : activeLessonType === 'doc' || activeLessonType === 'file' ? (
                      <div className="w-full flex flex-col bg-neutral-950">
                        <div className="p-4 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between flex-wrap gap-2 text-xs">
                          <div className="flex items-center gap-2.5">
                            {activeLessonType === 'file' ? (
                              <FolderArchive className="w-5 h-5 text-neutral-400" />
                            ) : (
                              <FileCode className="w-5 h-5 text-neutral-400" />
                            )}
                            <div>
                              <h4 className="font-semibold text-white">{selectedLesson?.title}</h4>
                              <p className="text-[11px] text-neutral-400 font-mono">
                                {downloadInfo?.fileName} • {downloadInfo?.fileSize || '1.2 MB'}
                              </p>
                            </div>
                          </div>

                          {downloadInfo && (
                            <button
                              type="button"
                              onClick={(e) =>
                                handleDownload(downloadInfo.url, downloadInfo.fileName, e)
                              }
                              disabled={downloadingFile === downloadInfo.fileName}
                              className="px-3 py-1.5 bg-white text-neutral-950 font-semibold text-xs rounded-lg hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>
                                {downloadingFile === downloadInfo.fileName
                                  ? 'Downloading...'
                                  : 'Download File'}
                              </span>
                            </button>
                          )}
                        </div>

                        <div className="p-6 space-y-4 text-xs text-neutral-300">
                          <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-5 space-y-2">
                            <span className="font-semibold uppercase tracking-wider text-neutral-400 text-[10px]">
                              Technical Specification Synopsis
                            </span>
                            <p className="text-neutral-300 leading-[1.65] text-sm">
                              {selectedLesson?.summary ||
                                'Verified specification documents, templates, and implementation blueprints.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : activeLessonType === 'link' ? (
                      <div className="w-full p-8 bg-neutral-950 text-center flex flex-col items-center justify-center space-y-4">
                        <div className="w-12 h-12 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-300">
                          <Globe className="w-6 h-6" />
                        </div>
                        <div className="max-w-md space-y-1.5">
                          <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                            Interactive Online Lab &amp; Specification Resource
                          </p>
                          <h3 className="text-base font-semibold text-white">
                            {selectedLesson?.title}
                          </h3>
                          <p className="text-xs text-neutral-400 leading-relaxed">
                            {selectedLesson?.summary ||
                              'Interactive external hands-on lab environment.'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5 flex-wrap justify-center">
                          <a
                            href={selectedLesson?.webLink || 'https://github.com/niloykm/edemy'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary text-xs"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>
                              Launch Interactive Lab ({selectedLesson?.webLinkDomain || 'external'})
                            </span>
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              const url =
                                selectedLesson?.webLink || 'https://github.com/niloykm/edemy';
                              if (typeof navigator !== 'undefined' && navigator.clipboard) {
                                navigator.clipboard.writeText(url).catch(() => {});
                              }
                              setCopiedResourceLink(true);
                              setTimeout(() => setCopiedResourceLink(false), 1800);
                            }}
                            className="px-3.5 py-2 rounded-lg border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            {copiedResourceLink ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span>URL Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy URL</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ) : activeLessonType === 'online' ? (
                      <div className="w-full p-8 bg-neutral-950 text-center flex flex-col items-center justify-center space-y-3">
                        <div className="w-12 h-12 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-300">
                          <Video className="w-6 h-6" />
                        </div>
                        <h4 className="text-base font-semibold text-white">
                          {selectedLesson?.title}
                        </h4>
                        <p className="text-xs text-neutral-400">
                          Live online session via Google Meet.
                        </p>
                        {selectedLesson?.timeSchedule && (
                          <p className="text-xs font-mono text-neutral-300">
                            Scheduled: {new Date(selectedLesson.timeSchedule).toLocaleString()}
                          </p>
                        )}
                        <a
                          href={selectedLesson?.meetLink || 'https://meet.google.com'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary text-xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Join Live Google Meet
                        </a>
                      </div>
                    ) : activeLessonType === 'offline' ? (
                      <div className="w-full p-8 bg-neutral-950 text-center flex flex-col items-center justify-center space-y-3">
                        <div className="w-12 h-12 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-300">
                          <MapPin className="w-6 h-6" />
                        </div>
                        <h4 className="text-base font-semibold text-white">
                          {selectedLesson?.title}
                        </h4>
                        <p className="text-xs text-neutral-400">In-person workshop session.</p>
                        {selectedLesson?.locationDetails && (
                          <p className="text-xs font-mono text-neutral-300 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-lg">
                            Venue: {selectedLesson.locationDetails}
                          </p>
                        )}
                      </div>
                    ) : ytId ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${ytId}?autoplay=0&rel=0`}
                        title={selectedLesson?.title || 'Lecture Video'}
                        className="w-full h-full border-0 aspect-video"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : activeVideoUrl ? (
                      <video
                        ref={videoPlayerRef}
                        key={activeVideoUrl}
                        src={activeVideoUrl}
                        controls
                        playsInline
                        className="w-full h-full object-contain aspect-video"
                      />
                    ) : (
                      <div className="w-full h-full min-h-[360px] flex flex-col items-center justify-center text-neutral-400 space-y-2">
                        <Play className="w-8 h-8 text-neutral-600" />
                        <p className="text-xs text-neutral-500">Video lecture stream ready.</p>
                      </div>
                    )
                  ) : (
                    <div className="w-full min-h-[380px] flex flex-col items-center justify-center p-8 bg-neutral-950 text-center space-y-4">
                      <div className="w-11 h-11 rounded-xl bg-neutral-900 text-neutral-400 border border-neutral-800 flex items-center justify-center">
                        <Lock className="w-5 h-5 text-neutral-400" />
                      </div>
                      <h4 className="text-base font-semibold text-white">
                        This lesson requires course enrollment
                      </h4>
                      <p className="text-xs text-neutral-400 max-w-sm leading-relaxed">
                        Enroll to unlock all {course.lessonsCount || allLessonsList.length} lessons,
                        study guides, and verified completion certificates.
                      </p>
                      <button type="button" onClick={handleEnroll} className="btn-primary text-xs">
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Enroll to unlock (${price})</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Focused Lesson Footer */}
                <div className="p-5 bg-white dark:bg-[#14171D] border-t border-[#E7E5E0] dark:border-[#242933] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <span className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                      {isEnrolled
                        ? 'Active lesson'
                        : selectedLesson?.isFreePreview
                        ? 'Free preview'
                        : 'Lesson preview'}
                    </span>
                    <h3 className="font-display text-base font-semibold text-[#111318] dark:text-[#F4F5F7] truncate">
                      {selectedLesson?.title || course.title}
                    </h3>
                    <p className="text-xs text-[#6B7280] font-mono tabular-nums">
                      Duration: {selectedLesson?.duration || '15 mins'} • Format: {activeLessonType}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 self-start sm:self-auto flex-shrink-0">
                    {selectedLesson && (
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleProgress(
                            selectedLesson.id,
                            completedLessons.includes(selectedLesson.id),
                          )
                        }
                        disabled={updatingProgress === selectedLesson.id}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 ${
                          completedLessons.includes(selectedLesson.id)
                            ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800 text-[#059669] dark:text-[#6EE7B7]'
                            : 'btn-secondary'
                        }`}
                      >
                        {completedLessons.includes(selectedLesson.id) ? (
                          <>
                            <CheckSquare className="w-3.5 h-3.5" /> Completed
                          </>
                        ) : (
                          <>
                            <Square className="w-3.5 h-3.5" /> Mark complete
                          </>
                        )}
                      </button>
                    )}

                    <button type="button" onClick={selectNextLesson} className="btn-secondary text-xs px-3.5 py-2">
                      <span>Next lesson</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Studio Sub-Navigation: Overview, Lesson Notes, Resources */}
              <div className="mt-8 bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] rounded-2xl overflow-hidden">
                <div
                  role="tablist"
                  aria-label="Lesson workspace details"
                  className="px-5 py-3 bg-[#FAF9F6] dark:bg-[#0D0F12] border-b border-[#E7E5E0] dark:border-[#242933] flex items-center gap-2 flex-wrap"
                >
                  {[
                    { id: 'overview' as const, label: 'Overview & outcomes', icon: Award },
                    { id: 'notes' as const, label: 'Lesson notes', icon: NotebookPen },
                    { id: 'resources' as const, label: 'Resources & downloads', icon: FileText },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = studioTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setStudioTab(tab.id)}
                        className={`relative px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          active
                            ? 'text-[#111318] dark:text-[#F4F5F7] font-semibold'
                            : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F5F7]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="studio-detail-tab-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-lg bg-white dark:bg-[#1D212B] border border-[#E7E5E0] dark:border-[#323946] shadow-xs"
                          />
                        )}
                        <Icon className="w-3.5 h-3.5 relative z-10" />
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  {studioTab === 'overview' && (
                    <motion.div
                      key="studio-overview"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="p-6 sm:p-7 space-y-5"
                    >
                      <h3 className="font-display font-semibold text-base text-[#111318] dark:text-[#F4F5F7]">
                        What you will achieve in this course
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {outcomes.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2.5 text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-[1.65]"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#10B981] flex-shrink-0 mt-1" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {studioTab === 'notes' && (
                    <motion.div
                      key="studio-notes"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="p-6 sm:p-7 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <label
                            htmlFor="lesson-notes-textarea"
                            className="font-display font-semibold text-sm text-[#111318] dark:text-[#F4F5F7] block"
                          >
                            Personal notes for: {selectedLesson?.title || course.title}
                          </label>
                          <p className="text-xs text-[#6B7280] mt-0.5">
                            Saved automatically in your browser for offline &amp; paused-backend
                            study.
                          </p>
                        </div>
                        {noteSavedAt && (
                          <span className="text-xs font-medium text-[#059669] dark:text-[#10B981]">
                            {noteSavedAt}
                          </span>
                        )}
                      </div>

                      <textarea
                        id="lesson-notes-textarea"
                        rows={5}
                        value={lessonNote}
                        onChange={(e) => handleSaveNote(e.target.value)}
                        placeholder="Capture key takeaways, formulas, or questions from this lesson..."
                        className="input leading-relaxed"
                      />
                    </motion.div>
                  )}

                  {studioTab === 'resources' && (
                    <motion.div
                      key="studio-resources"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="p-6 sm:p-7 space-y-4"
                    >
                      <h3 className="font-display font-semibold text-base text-[#111318] dark:text-[#F4F5F7]">
                        Included study guides &amp; downloadable files
                      </h3>

                      {downloadableResources.length === 0 ? (
                        <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF]">
                          All materials for this course are streamed directly in the lesson player.
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {downloadableResources.map(({ lesson, info }) => (
                            <div
                              key={lesson.id}
                              className="p-3.5 rounded-xl border border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12] flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <div className="text-sm font-medium text-[#111318] dark:text-[#F4F5F7] truncate">
                                  {info.fileName}
                                </div>
                                <div className="text-xs text-[#6B7280] font-mono">
                                  {info.fileType} • {info.fileSize}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => handleDownload(info.url, info.fileName, e)}
                                className="btn-secondary text-xs px-3 py-1.5 flex-shrink-0"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Download</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Collapsible Syllabus Drawer */}
            {isDrawerOpen && (
              <div className="w-full lg:w-[36%] flex-shrink-0 space-y-5">
                <div className="bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] rounded-2xl overflow-hidden">
                  <div className="p-4 sm:p-5 bg-[#FAF9F6] dark:bg-[#0D0F12] border-b border-[#E7E5E0] dark:border-[#242933] space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-display text-sm font-semibold text-[#111318] dark:text-[#F4F5F7]">
                          Course curriculum
                        </h3>
                        <p className="text-xs text-[#6B7280] font-mono tabular-nums mt-0.5">
                          {course.curriculum?.length || 4} modules • {allLessonsList.length} lessons
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const allOpen = Object.values(openModules).every(Boolean);
                          const nextState: Record<string, boolean> = {};
                          course.curriculum?.forEach((mod, idx) => {
                            nextState[mod.id || `mod-${idx}`] = !allOpen;
                          });
                          setOpenModules(nextState);
                        }}
                        className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                      >
                        {Object.values(openModules).every(Boolean) ? 'Collapse all' : 'Expand all'}
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-[#6B7280] font-mono tabular-nums">
                        <span>Progress</span>
                        <span>{completionPct}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${completionPct}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-[#E7E5E0] dark:divide-[#242933] max-h-[680px] overflow-y-auto">
                    {course.curriculum?.map((mod, modIdx) => {
                      const modId = mod.id || `mod-${modIdx}`;
                      const isOpen = Boolean(openModules[modId]);
                      return (
                        <div key={modId} className="bg-white dark:bg-[#14171D]">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleModule(modId)}
                            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[#FAF9F6] dark:hover:bg-[#1D212B]/50 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0 pr-3">
                              <span className="text-xs font-semibold text-[#111318] dark:text-[#F4F5F7] block truncate">
                                {mod.title}
                              </span>
                              <span className="text-[11px] text-[#6B7280] font-mono tabular-nums">
                                {mod.lessons?.length || 4} lessons
                              </span>
                            </div>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 text-[#6B7280] flex-shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-[#6B7280] flex-shrink-0" />
                            )}
                          </button>

                          <div
                            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                              isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                            }`}
                          >
                            <div className="overflow-hidden">
                              <div className="border-t border-[#E7E5E0] dark:border-[#242933] divide-y divide-[#F3F1EC] dark:divide-[#1D212B] bg-[#FAF9F6]/60 dark:bg-[#0D0F12]/40">
                                {mod.lessons?.map((lesson, lessonIdx) => {
                                  const isSelected = selectedLesson?.id === lesson.id;
                                  const isFree = Boolean(lesson.isFreePreview);
                                  const isUnlocked = isEnrolled || isFree;
                                  const isCompleted = completedLessons.includes(lesson.id);
                                  const lType = lesson.type || lesson.lessonType || 'video';
                                  const itemDownloadInfo = getLessonDownloadInfo(lesson);
                                  const isDownloadable = isDownloadableLesson(lesson);

                                  return (
                                    <div
                                      key={lesson.id || lessonIdx}
                                      onClick={() => setSelectedLesson(lesson)}
                                      className={`px-4 py-3 flex items-center justify-between gap-2.5 text-xs transition-colors cursor-pointer ${
                                        isSelected
                                          ? 'bg-[#1D4ED8] text-white dark:bg-[#3B82F6] font-semibold'
                                          : isUnlocked
                                          ? 'hover:bg-[#F3F1EC] dark:hover:bg-[#1D212B] text-[#111318] dark:text-[#F4F5F7]'
                                          : 'hover:bg-[#F3F1EC]/60 dark:hover:bg-[#1D212B]/60 text-[#6B7280]'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="flex-shrink-0">
                                          {isCompleted ? (
                                            <CheckCircle2
                                              className={`w-4 h-4 ${
                                                isSelected ? 'text-white' : 'text-[#059669]'
                                              }`}
                                            />
                                          ) : !isUnlocked ? (
                                            <Lock className="w-3.5 h-3.5 opacity-70" />
                                          ) : (
                                            <Circle className="w-3.5 h-3.5 opacity-70" />
                                          )}
                                        </div>

                                        <div className="min-w-0">
                                          <p className="truncate text-xs leading-snug">
                                            {lesson.title || lesson.lessonTitle}
                                          </p>
                                          <span className="text-[10px] opacity-80 font-mono uppercase">
                                            {lType}
                                          </span>
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-2 flex-shrink-0">
                                        {isDownloadable && isUnlocked && itemDownloadInfo && (
                                          <button
                                            type="button"
                                            onClick={(e) =>
                                              handleDownload(
                                                itemDownloadInfo.url,
                                                itemDownloadInfo.fileName,
                                                e,
                                              )
                                            }
                                            title={`Download ${itemDownloadInfo.fileName}`}
                                            className={`p-1 rounded ${
                                              isSelected
                                                ? 'text-white hover:bg-white/20'
                                                : 'text-[#6B7280] hover:bg-[#E7E5E0] dark:hover:bg-[#242933]'
                                            }`}
                                            aria-label={`Download ${itemDownloadInfo.fileName}`}
                                          >
                                            <Download className="w-3.5 h-3.5" />
                                          </button>
                                        )}

                                        <span className="font-mono tabular-nums text-[11px] opacity-80">
                                          {lesson.duration || '14:20'}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Enrollment Card */}
                <div className="p-5 rounded-2xl border border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] space-y-4 text-xs">
                  <div className="flex items-baseline justify-between tabular-nums">
                    <div>
                      <span className="font-display text-2xl font-bold text-[#111318] dark:text-[#F4F5F7]">
                        {price === 0 ? 'Free' : `$${price}`}
                      </span>
                      {originalPrice > price && (
                        <span className="text-xs text-[#6B7280] line-through ml-2">
                          ${originalPrice}
                        </span>
                      )}
                    </div>
                    {discount > 0 && (
                      <span className="text-xs font-semibold text-[#059669] dark:text-[#10B981] bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full">
                        {discount}% off
                      </span>
                    )}
                  </div>

                  {isEnrolled ? (
                    <div className="space-y-2.5">
                      <div className="py-2.5 bg-emerald-50 dark:bg-emerald-950/35 text-[#059669] dark:text-[#6EE7B7] font-semibold text-xs rounded-lg border border-emerald-200 dark:border-emerald-800/60 text-center flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Active enrollment
                      </div>
                      <button
                        type="button"
                        onClick={() => router.push('/dashboard/student')}
                        className="btn-secondary w-full text-xs"
                      >
                        Student dashboard
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleEnroll}
                      disabled={isPurchasing}
                      className="btn-primary w-full text-sm"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>{isPurchasing ? 'Processing...' : 'Enroll in course'}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
