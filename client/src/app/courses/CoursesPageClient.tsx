'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import BackendStatusBanner from '@/components/BackendStatusBanner';
import CourseCard from '@/components/CourseCard';
import VideoPreviewModal from '@/components/VideoPreviewModal';
import CourseSyllabusDrawer from '@/components/CourseSyllabusDrawer';
import { Course, SEED_COURSES, ALL_COURSES } from '@/data/coursesData';
import { mapRemoteCourse } from '@/data/coursesService';
import { BackendStatus } from '@/lib/apiConfig';
import { useAuth } from '@/context/AuthContext';
import {
  EDITORIAL_EASE,
  GLIDE_SPRING,
  useSafeReducedMotion,
} from '@/lib/motion';
import {
  Search,
  Filter,
  ChevronDown,
  BookOpen,
  SlidersHorizontal,
  X,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

const CATEGORIES = [
  'All',
  'Business & Finance',
  'Design & Creative',
  'Personal Growth',
  'Marketing & Growth',
  'Science & Humanities',
  'Languages',
  'Artificial Intelligence',
  'Web Development',
  'Database Design',
  'Cloud Computing',
  'Data Science',
  'Cybersecurity',
  'Mobile Development',
  'UI/UX Design',
];

const LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];

const PRICE_RANGES = [
  { label: 'All Prices', min: 0, max: 9999 },
  { label: 'Free ($0)', min: 0, max: 0 },
  { label: 'Under $50', min: 1, max: 50 },
  { label: '$50 – $100', min: 50, max: 100 },
  { label: '$100+', min: 100, max: 9999 },
];

const RATING_OPTIONS = [
  { label: 'All Ratings', min: 0 },
  { label: '4.9 & Up', min: 4.9 },
  { label: '4.8 & Up', min: 4.8 },
  { label: '4.5 & Up', min: 4.5 },
];

const DURATION_OPTIONS = [
  { label: 'All Durations', minMinutes: 0, maxMinutes: 999999 },
  { label: 'Short (< 10h)', minMinutes: 0, maxMinutes: 600 },
  { label: 'Medium (10–20h)', minMinutes: 600, maxMinutes: 1200 },
  { label: 'Long (20h+)', minMinutes: 1200, maxMinutes: 999999 },
];

const PAGE_SIZE_OPTIONS = [12, 24, 48];

export default function CoursesPageClient({
  initialCourses,
  initialBackendStatus,
  initialBackendMessage,
  forceType,
}: {
  initialCourses: Course[];
  initialBackendStatus?: BackendStatus;
  initialBackendMessage?: string;
  forceType?: 'online' | 'offline' | 'all';
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reducedMotion = useSafeReducedMotion();
  const { api, hasRemoteApi, connectionVersion, reportBackendDegraded } = useAuth();
  const typeParam = forceType || searchParams.get('type') || 'all';

  const rawCourses = useMemo(() => {
    if (initialCourses && initialCourses.length > 0) return initialCourses;
    return typeParam === 'all' ? ALL_COURSES : SEED_COURSES;
  }, [initialCourses, typeParam]);

  const initialCategoryParam = searchParams.get('category') || 'All';
  const validInitialCategory = CATEGORIES.includes(initialCategoryParam)
    ? initialCategoryParam
    : 'All';

  const [courses, setCourses] = useState<Course[]>(rawCourses);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(validInitialCategory);
  const [level, setLevel] = useState('All Levels');
  const [priceRange, setPriceRange] = useState(PRICE_RANGES[0]);
  const [ratingFilter] = useState(RATING_OPTIONS[0]);
  const [durationFilter, setDurationFilter] = useState(DURATION_OPTIONS[0]);
  const [sort, setSort] = useState('popular');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [previewCourse, setPreviewCourse] = useState<Course | null>(null);
  const [syllabusCourse, setSyllabusCourse] = useState<Course | null>(null);

  useEffect(() => {
    if (initialBackendStatus === 'paused' || initialBackendStatus === 'offline') {
      reportBackendDegraded(initialBackendStatus, initialBackendMessage);
    }
  }, [initialBackendStatus, initialBackendMessage, reportBackendDegraded]);

  useEffect(() => {
    if (!hasRemoteApi || connectionVersion === 0) return;
    let cancelled = false;
    const query = typeParam && typeParam !== 'all' ? `?type=${typeParam}` : '';
    api
      .get(`/courses${query}`)
      .then((res) => {
        if (!cancelled && Array.isArray(res.data) && res.data.length > 0) {
          setCourses(
            res.data.map((c: any) =>
              mapRemoteCourse(
                c,
                typeParam === 'online' || typeParam === 'offline' ? typeParam : 'all'
              )
            )
          );
        }
      })
      .catch(() => {
        // Keep current courses cleanly
      });
    return () => {
      cancelled = true;
    };
  }, [api, hasRemoteApi, connectionVersion, typeParam]);

  useEffect(() => {
    const catParam = searchParams.get('category');
    if (catParam && CATEGORIES.includes(catParam)) {
      setCategory(catParam);
      setPage(1);
    }
    const qParam = searchParams.get('search');
    if (qParam !== null) {
      setSearch(qParam);
      setPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0]);

  const counts = useMemo(() => {
    let pool = [...courses];
    if (typeParam === 'online') {
      pool = pool.filter(
        (c) => c.type === 'online' || c.lessons?.some((l: any) => l.lessonType === 'online')
      );
    } else if (typeParam === 'offline') {
      pool = pool.filter(
        (c) => c.type === 'offline' || c.lessons?.some((l: any) => l.lessonType === 'offline')
      );
    }

    const catCounts: Record<string, number> = { All: pool.length };
    CATEGORIES.slice(1).forEach((cat) => {
      catCounts[cat] = pool.filter((c) => c.category === cat).length;
    });

    const levelCounts: Record<string, number> = { 'All Levels': pool.length };
    LEVELS.slice(1).forEach((lvl) => {
      levelCounts[lvl] = pool.filter((c) => c.level === lvl).length;
    });

    const priceCounts: Record<string, number> = {};
    PRICE_RANGES.forEach((pr) => {
      priceCounts[pr.label] = pool.filter((c) => {
        const p = Number(c.price ?? c.coursePrice ?? 0);
        return p >= pr.min && p <= pr.max;
      }).length;
    });

    const durationCounts: Record<string, number> = {};
    DURATION_OPTIONS.forEach((d) => {
      durationCounts[d.label] = pool.filter((c) => {
        const mins = Number(c.durationMinutes || 900);
        return mins >= d.minMinutes && mins <= d.maxMinutes;
      }).length;
    });

    return { catCounts, levelCounts, priceCounts, durationCounts };
  }, [courses, typeParam]);

  const filtered = useMemo(() => {
    let result = [...courses];

    if (typeParam === 'online') {
      result = result.filter(
        (c) => c.type === 'online' || c.lessons?.some((l: any) => l.lessonType === 'online')
      );
    } else if (typeParam === 'offline') {
      result = result.filter(
        (c) => c.type === 'offline' || c.lessons?.some((l: any) => l.lessonType === 'offline')
      );
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((c) => {
        const t = (c.title || c.courseTitle || '').toLowerCase();
        const s = (c.subtitle || c.courseDescription || '').toLowerCase();
        const cat = (c.category || '').toLowerCase();
        const inst = (c.instructor?.name || c.tutorNames || '').toLowerCase();
        const org = (c.institutionName || '').toLowerCase();
        return (
          t.includes(q) || s.includes(q) || cat.includes(q) || inst.includes(q) || org.includes(q)
        );
      });
    }

    if (category !== 'All') {
      result = result.filter((c) => c.category === category);
    }

    if (level !== 'All Levels') {
      result = result.filter((c) => c.level === level);
    }

    result = result.filter((c) => {
      const p = Number(c.price ?? c.coursePrice ?? 0);
      return p >= priceRange.min && p <= priceRange.max;
    });

    result = result.filter((c) => {
      const r = Number(c.rating || 4.9);
      return r >= ratingFilter.min;
    });

    result = result.filter((c) => {
      const mins = Number(c.durationMinutes || 900);
      return mins >= durationFilter.minMinutes && mins <= durationFilter.maxMinutes;
    });

    if (sort === 'popular') {
      result.sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0));
    } else if (sort === 'newest') {
      result.sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    } else if (sort === 'rating') {
      result.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    } else if (sort === 'price-low') {
      result.sort(
        (a, b) => Number(a.price ?? a.coursePrice ?? 0) - Number(b.price ?? b.coursePrice ?? 0)
      );
    } else if (sort === 'price-high') {
      result.sort(
        (a, b) => Number(b.price ?? b.coursePrice ?? 0) - Number(a.price ?? a.coursePrice ?? 0)
      );
    }

    return result;
  }, [courses, typeParam, search, category, level, priceRange, ratingFilter, durationFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const clearFilters = useCallback(() => {
    setCategory('All');
    setLevel('All Levels');
    setPriceRange(PRICE_RANGES[0]);
    setDurationFilter(DURATION_OPTIONS[0]);
    setSearch('');
    setPage(1);
  }, []);

  const hasActiveFilters =
    category !== 'All' ||
    level !== 'All Levels' ||
    priceRange.label !== 'All Prices' ||
    durationFilter.label !== 'All Durations' ||
    search.trim() !== '';

  const renderFilterOption = (
    label: string,
    count: number,
    isSelected: boolean,
    onSelect: () => void
  ) => (
    <motion.button
      key={label}
      type="button"
      whileTap={reducedMotion ? undefined : { scale: 0.99 }}
      onClick={onSelect}
      className={`w-full min-h-[44px] text-left px-3 py-2 rounded-[4px] text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer border ${
        isSelected
          ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)] font-semibold'
          : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]'
      }`}
    >
      <span className="truncate pr-2">{label}</span>
      <span className="font-mono text-[11px] tabular-nums opacity-85">{count}</span>
    </motion.button>
  );

  const FilterRail = () => (
    <div className="space-y-6 text-xs">
      <div>
        <h3 className="font-mono text-xs text-[var(--text-primary)] font-medium mb-2">
          Discipline
        </h3>
        <div className="space-y-0.5 max-h-72 overflow-y-auto pr-1">
          {CATEGORIES.map((c) =>
            renderFilterOption(c, counts.catCounts[c] ?? 0, category === c, () => {
              setCategory(c);
              setPage(1);
            })
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-[var(--border-subtle)]">
        <h3 className="font-mono text-xs text-[var(--text-primary)] font-medium mb-2">
          Skill level
        </h3>
        <div className="space-y-0.5">
          {LEVELS.map((l) =>
            renderFilterOption(l, counts.levelCounts[l] ?? 0, level === l, () => {
              setLevel(l);
              setPage(1);
            })
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-[var(--border-subtle)]">
        <h3 className="font-mono text-xs text-[var(--text-primary)] font-medium mb-2">
          Duration
        </h3>
        <div className="space-y-0.5">
          {DURATION_OPTIONS.map((d) =>
            renderFilterOption(
              d.label,
              counts.durationCounts[d.label] ?? 0,
              durationFilter.label === d.label,
              () => {
                setDurationFilter(d);
                setPage(1);
              }
            )
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-[var(--border-subtle)]">
        <h3 className="font-mono text-xs text-[var(--text-primary)] font-medium mb-2">
          Tuition
        </h3>
        <div className="space-y-0.5">
          {PRICE_RANGES.map((p) =>
            renderFilterOption(
              p.label,
              counts.priceCounts[p.label] ?? 0,
              priceRange.label === p.label,
              () => {
                setPriceRange(p);
                setPage(1);
              }
            )
          )}
        </div>
      </div>

      {hasActiveFilters && (
        <motion.button
          type="button"
          whileTap={reducedMotion ? undefined : { scale: 0.98 }}
          onClick={clearFilters}
          className="btn-secondary w-full min-h-[44px] text-xs mt-2"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset filters</span>
        </motion.button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar />
      <BackendStatusBanner />

      <div className="pt-16">
        <section className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] py-10 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  <span className="text-[var(--accent)] font-medium">
                    {typeParam === 'online'
                      ? 'Real-time cohorts'
                      : typeParam === 'offline'
                        ? 'In-person hubs'
                        : 'Full catalog index'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{filtered.length} monographs</span>
                </div>
                <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)] tracking-[-0.025em] leading-[1.1]">
                  {typeParam === 'online'
                    ? 'Live Classes & Cohorts'
                    : typeParam === 'offline'
                      ? 'In-Person Workshops & Labs'
                      : 'Ndemy Course Index'}
                </h1>
              </div>

              <div
                role="tablist"
                aria-label="Course format filter"
                className="inline-flex items-center gap-1 p-1 bg-[var(--bg-canvas)] rounded-[6px] border border-[var(--border-subtle)] self-start md:self-auto"
              >
                {[
                  { href: '/courses', label: 'All Courses', key: 'all' },
                  { href: '/live-classes', label: 'Live Classes', key: 'online' },
                  { href: '/workshops', label: 'Workshops', key: 'offline' },
                ].map((tab) => {
                  const isActive =
                    (forceType ? forceType === tab.key : typeParam === tab.key) ||
                    (!forceType && tab.key === 'all' && typeParam === 'all');
                  return (
                    <motion.button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                      onClick={() => router.push(tab.href)}
                      className={`relative min-h-[44px] px-3.5 rounded-[4px] text-xs whitespace-nowrap transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[var(--text-primary)] font-semibold'
                          : 'text-[var(--text-muted)] font-medium hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="catalog-view-tab-pill"
                          transition={reducedMotion ? { duration: 0 } : GLIDE_SPRING}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-[4px] bg-[var(--bg-surface)] border-b-2 border-b-[var(--accent)] pointer-events-none"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch pt-5 border-t border-[var(--border-subtle)]">
              <div className="relative flex-1 flex items-center">
                <Search
                  aria-hidden="true"
                  className="absolute left-3.5 w-4 h-4 text-[var(--text-muted)] pointer-events-none"
                />
                <input
                  type="text"
                  placeholder="Search by title, subject, or instructor..."
                  aria-label="Search catalog courses"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="w-full min-h-[44px] pl-10 pr-12 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-[6px] text-sm focus:outline-none focus:border-[var(--accent)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearch('');
                      setPage(1);
                    }}
                    className="absolute right-0 w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="relative min-w-[196px]">
                <select
                  aria-label="Sort courses"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full min-h-[44px] appearance-none bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-[6px] px-4 pr-9 text-sm font-medium text-[var(--text-primary)] cursor-pointer focus:outline-none focus:border-[var(--accent)]"
                >
                  <option value="popular">Sort: Popular</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="rating">Sort: Highest Rated</option>
                  <option value="price-low">Sort: Price (Low to High)</option>
                  <option value="price-high">Sort: Price (High to Low)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
              </div>

              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden min-h-[44px] flex items-center justify-center gap-2 px-4 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-[6px] text-sm font-medium text-[var(--text-primary)] cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filters {hasActiveFilters && '(Active)'}</span>
              </motion.button>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex gap-8 items-start">
            <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-24">
              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                  <span className="font-mono text-xs font-medium text-[var(--text-primary)] flex items-center gap-2">
                    <Filter className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>Filters</span>
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <FilterRail />
              </div>
            </aside>

            <AnimatePresence>
              {sidebarOpen && (
                <div className="lg:hidden fixed inset-0 z-50 flex">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                    className="fixed inset-0 bg-[#111110]/55"
                  />
                  <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Course filters"
                    initial={reducedMotion ? { opacity: 1 } : { x: '100%' }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={reducedMotion ? { opacity: 0 } : { x: '100%' }}
                    transition={{
                      duration: reducedMotion ? 0.01 : 0.24,
                      ease: EDITORIAL_EASE,
                    }}
                    className="relative ml-auto w-full max-w-xs bg-[var(--bg-surface)] h-full p-5 overflow-y-auto flex flex-col z-10 border-l border-[var(--border-subtle)]"
                  >
                    <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)] mb-5">
                      <span className="font-mono text-xs font-medium text-[var(--text-primary)] flex items-center gap-2">
                        <Filter className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>Filters</span>
                      </span>
                      <motion.button
                        type="button"
                        whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                        aria-label="Close filters"
                        onClick={() => setSidebarOpen(false)}
                        className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </motion.button>
                    </div>

                    <div className="flex-1">
                      <FilterRail />
                    </div>

                    <div className="pt-4 border-t border-[var(--border-subtle)] mt-6">
                      <motion.button
                        type="button"
                        whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                        onClick={() => setSidebarOpen(false)}
                        className="btn-primary w-full min-h-[44px] text-sm"
                      >
                        View {filtered.length} courses
                      </motion.button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between font-mono text-xs tabular-nums text-[var(--text-muted)] mb-6">
                <span>
                  {filtered.length === 0 ? (
                    '0 results'
                  ) : (
                    <>
                      Showing{' '}
                      <strong className="text-[var(--text-primary)] font-semibold">
                        {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)}
                      </strong>{' '}
                      of{' '}
                      <strong className="text-[var(--text-primary)] font-semibold">
                        {filtered.length}
                      </strong>{' '}
                      monographs
                    </>
                  )}
                </span>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-[44px] px-2 text-xs text-[var(--accent)] hover:underline font-medium flex items-center gap-1 cursor-pointer font-sans"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset filters
                  </button>
                )}
              </div>

              {filtered.length === 0 ? (
                <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-14 text-center flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 rounded-[6px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)]">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg font-medium text-[var(--text-primary)]">
                      No courses found under this filter
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] max-w-sm">
                      Try relaxing your filter parameters or resetting the search query.
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                    onClick={clearFilters}
                    className="btn-secondary min-h-[44px] text-sm"
                  >
                    Reset filters
                  </motion.button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {paginated.map((course) => (
                      <CourseCard
                        key={course.id || course._id}
                        course={course}
                        onPreview={(selected) => setPreviewCourse(selected)}
                        onInspectSyllabus={(selected) => setSyllabusCourse(selected)}
                      />
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-[var(--border-subtle)] mt-10 text-xs">
                      <div className="flex items-center gap-2 text-[var(--text-muted)] font-mono">
                        <span>Rows per page:</span>
                        <select
                          aria-label="Rows per page"
                          value={pageSize}
                          onChange={(e) => {
                            setPageSize(Number(e.target.value));
                            setPage(1);
                          }}
                          className="min-h-[44px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[6px] px-3 font-mono tabular-nums text-xs text-[var(--text-primary)]"
                        >
                          {PAGE_SIZE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={safePage === 1}
                          onClick={() => {
                            setPage(safePage - 1);
                            window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
                          }}
                          className="pagination-btn"
                          aria-label="Previous Page"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>

                        {[...Array(totalPages)].map((_, i) => {
                          const p = i + 1;
                          return (
                            <button
                              key={p}
                              type="button"
                              onClick={() => {
                                setPage(p);
                                window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
                              }}
                              className={`pagination-btn ${safePage === p ? 'active' : ''}`}
                            >
                              {p}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          disabled={safePage === totalPages}
                          onClick={() => {
                            setPage(safePage + 1);
                            window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
                          }}
                          className="pagination-btn"
                          aria-label="Next Page"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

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
