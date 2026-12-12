'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import BackendStatusBanner from '@/components/BackendStatusBanner';
import ScrollProgressBar from '@/components/ScrollProgressBar';
import CourseCard from '@/components/CourseCard';
import VideoPreviewModal from '@/components/VideoPreviewModal';
import CourseSyllabusDrawer from '@/components/CourseSyllabusDrawer';
import { Course, SEED_COURSES, ALL_COURSES } from '@/data/coursesData';
import { mapRemoteCourse } from '@/data/coursesService';
import { BackendStatus } from '@/lib/apiConfig';
import { useAuth } from '@/context/AuthContext';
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
import { AnimatePresence, motion } from 'framer-motion';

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
              mapRemoteCourse(c, typeParam === 'online' || typeParam === 'offline' ? typeParam : 'all'),
            ),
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
        (c) => c.type === 'online' || c.lessons?.some((l: any) => l.lessonType === 'online'),
      );
    } else if (typeParam === 'offline') {
      pool = pool.filter(
        (c) => c.type === 'offline' || c.lessons?.some((l: any) => l.lessonType === 'offline'),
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
        (c) => c.type === 'online' || c.lessons?.some((l: any) => l.lessonType === 'online'),
      );
    } else if (typeParam === 'offline') {
      result = result.filter(
        (c) => c.type === 'offline' || c.lessons?.some((l: any) => l.lessonType === 'offline'),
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
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
      );
    } else if (sort === 'rating') {
      result.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    } else if (sort === 'price-low') {
      result.sort(
        (a, b) => Number(a.price ?? a.coursePrice ?? 0) - Number(b.price ?? b.coursePrice ?? 0),
      );
    } else if (sort === 'price-high') {
      result.sort(
        (a, b) => Number(b.price ?? b.coursePrice ?? 0) - Number(a.price ?? a.coursePrice ?? 0),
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

  const FilterRail = () => (
    <div className="space-y-6 text-xs">
      <div>
        <h3 className="font-semibold text-[#111318] dark:text-[#F4F5F7] text-xs mb-2.5">
          Category &amp; track
        </h3>
        <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
          {CATEGORIES.map((c) => {
            const count = counts.catCounts[c] ?? 0;
            const isSelected = category === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCategory(c);
                  setPage(1);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#1D4ED8] text-white dark:bg-[#3B82F6] font-semibold'
                    : 'text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#FAF9F6] dark:hover:bg-[#1D212B]'
                }`}
              >
                <span className="truncate pr-2">{c}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-80">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-[#E7E5E0] dark:border-[#242933]">
        <h3 className="font-semibold text-[#111318] dark:text-[#F4F5F7] text-xs mb-2.5">
          Skill level
        </h3>
        <div className="space-y-1">
          {LEVELS.map((l) => {
            const count = counts.levelCounts[l] ?? 0;
            const isSelected = level === l;
            return (
              <button
                key={l}
                type="button"
                onClick={() => {
                  setLevel(l);
                  setPage(1);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#1D4ED8] text-white dark:bg-[#3B82F6] font-semibold'
                    : 'text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#FAF9F6] dark:hover:bg-[#1D212B]'
                }`}
              >
                <span>{l}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-80">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-[#E7E5E0] dark:border-[#242933]">
        <h3 className="font-semibold text-[#111318] dark:text-[#F4F5F7] text-xs mb-2.5">
          Duration
        </h3>
        <div className="space-y-1">
          {DURATION_OPTIONS.map((d) => {
            const count = counts.durationCounts[d.label] ?? 0;
            const isSelected = durationFilter.label === d.label;
            return (
              <button
                key={d.label}
                type="button"
                onClick={() => {
                  setDurationFilter(d);
                  setPage(1);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#1D4ED8] text-white dark:bg-[#3B82F6] font-semibold'
                    : 'text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#FAF9F6] dark:hover:bg-[#1D212B]'
                }`}
              >
                <span>{d.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-80">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-[#E7E5E0] dark:border-[#242933]">
        <h3 className="font-semibold text-[#111318] dark:text-[#F4F5F7] text-xs mb-2.5">
          Pricing
        </h3>
        <div className="space-y-1">
          {PRICE_RANGES.map((p) => {
            const count = counts.priceCounts[p.label] ?? 0;
            const isSelected = priceRange.label === p.label;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setPriceRange(p);
                  setPage(1);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#1D4ED8] text-white dark:bg-[#3B82F6] font-semibold'
                    : 'text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#FAF9F6] dark:hover:bg-[#1D212B]'
                }`}
              >
                <span>{p.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-80">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="btn-secondary w-full text-xs mt-2"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset filters</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0D0F12] text-[#111318] dark:text-[#F4F5F7] transition-colors">
      <Navbar />
      <BackendStatusBanner />
      <ScrollProgressBar />

      <div className="pt-16">
        <section className="bg-white dark:bg-[#14171D] border-b border-[#E7E5E0] dark:border-[#242933] py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                  <span className="font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                    {typeParam === 'online'
                      ? 'Real-time cohorts'
                      : typeParam === 'offline'
                      ? 'In-person hubs'
                      : 'Complete course library'}
                  </span>
                  <span>•</span>
                  <span className="font-mono tabular-nums">{filtered.length} courses</span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111318] dark:text-[#F4F5F7] tracking-tight">
                  {typeParam === 'online'
                    ? 'Live Classes & Cohorts'
                    : typeParam === 'offline'
                    ? 'In-Person Workshops & Labs'
                    : 'Ndemy Course Catalog'}
                </h1>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#FAF9F6] dark:bg-[#0D0F12] rounded-xl border border-[#E7E5E0] dark:border-[#242933] self-start md:self-auto text-xs">
                {[
                  { href: '/courses', label: 'All Courses', key: 'all' },
                  { href: '/live-classes', label: 'Live Classes', key: 'online' },
                  { href: '/workshops', label: 'Workshops', key: 'offline' },
                ].map((tab) => {
                  const isActive =
                    (forceType ? forceType === tab.key : typeParam === tab.key) ||
                    (!forceType && tab.key === 'all' && typeParam === 'all');
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => router.push(tab.href)}
                      className={`relative px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[#111318] dark:text-[#F4F5F7] font-semibold'
                          : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F5F7]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="catalog-view-tab-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-white dark:bg-[#1D212B] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch pt-4 border-t border-[#E7E5E0] dark:border-[#242933]">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
                <input
                  type="text"
                  placeholder="Search by title, subject, or instructor..."
                  aria-label="Search catalog courses"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="w-full pl-10 pr-9 py-2.5 bg-[#FAF9F6] dark:bg-[#0D0F12] border border-[#E7E5E0] dark:border-[#242933] rounded-xl text-sm focus:outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6] text-[#111318] dark:text-[#F4F5F7] placeholder-[#6B7280] transition-colors"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearch('');
                      setPage(1);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111318] dark:hover:text-[#F4F5F7] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="relative min-w-[190px]">
                <select
                  aria-label="Sort courses"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full appearance-none bg-[#FAF9F6] dark:bg-[#0D0F12] border border-[#E7E5E0] dark:border-[#242933] rounded-xl px-4 py-2.5 pr-9 text-sm font-medium text-[#111318] dark:text-[#F4F5F7] cursor-pointer focus:outline-none focus:border-[#1D4ED8]"
                >
                  <option value="popular">Sort: Popular</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="rating">Sort: Highest Rated</option>
                  <option value="price-low">Sort: Price (Low to High)</option>
                  <option value="price-high">Sort: Price (High to Low)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280] pointer-events-none" />
              </div>

              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden flex items-center justify-center gap-2 px-4 py-2.5 bg-[#FAF9F6] dark:bg-[#0D0F12] border border-[#E7E5E0] dark:border-[#242933] rounded-xl text-sm font-medium text-[#111318] dark:text-[#F4F5F7] cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filters {hasActiveFilters && '(Active)'}</span>
              </button>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex gap-8 items-start">
            <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-24">
              <div className="bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E0] dark:border-[#242933]">
                  <span className="font-semibold text-sm text-[#111318] dark:text-[#F4F5F7] flex items-center gap-2">
                    <Filter className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                    <span>Filters</span>
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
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
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 bg-[#111318]/50"
                  />
                  <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                    className="relative ml-auto w-full max-w-xs bg-white dark:bg-[#14171D] h-full p-6 overflow-y-auto flex flex-col z-10 border-l border-[#E7E5E0] dark:border-[#242933]"
                  >
                    <div className="flex items-center justify-between pb-4 border-b border-[#E7E5E0] dark:border-[#242933] mb-5">
                      <span className="font-semibold text-sm text-[#111318] dark:text-[#F4F5F7] flex items-center gap-2">
                        <Filter className="w-4 h-4" />
                        <span>Filters</span>
                      </span>
                      <button
                        type="button"
                        aria-label="Close filters"
                        onClick={() => setSidebarOpen(false)}
                        className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111318] dark:hover:text-[#F4F5F7]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex-1">
                      <FilterRail />
                    </div>

                    <div className="pt-4 border-t border-[#E7E5E0] dark:border-[#242933] mt-6">
                      <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="btn-primary w-full text-sm"
                      >
                        View {filtered.length} courses
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs text-[#6B7280] mb-6">
                <span className="tabular-nums">
                  {filtered.length === 0 ? (
                    '0 results'
                  ) : (
                    <>
                      Showing{' '}
                      <strong className="text-[#111318] dark:text-[#F4F5F7] font-semibold">
                        {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)}
                      </strong>{' '}
                      of{' '}
                      <strong className="text-[#111318] dark:text-[#F4F5F7] font-semibold">
                        {filtered.length}
                      </strong>{' '}
                      courses
                    </>
                  )}
                </span>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs text-[#1D4ED8] dark:text-[#60A5FA] hover:underline font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset filters
                  </button>
                )}
              </div>

              {filtered.length === 0 ? (
                <div className="bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] rounded-2xl p-14 text-center flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FAF9F6] dark:bg-[#0D0F12] border border-[#E7E5E0] dark:border-[#242933] flex items-center justify-center text-[#6B7280]">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-semibold text-[#111318] dark:text-[#F4F5F7]">
                      No courses found under this filter
                    </h3>
                    <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] max-w-sm">
                      Try relaxing your filter parameters or resetting the search query.
                    </p>
                  </div>
                  <button type="button" onClick={clearFilters} className="btn-secondary text-sm">
                    Reset filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-7">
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
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-[#E7E5E0] dark:border-[#242933] mt-10 text-xs">
                      <div className="flex items-center gap-2 text-[#6B7280]">
                        <span>Rows per page:</span>
                        <select
                          aria-label="Rows per page"
                          value={pageSize}
                          onChange={(e) => {
                            setPageSize(Number(e.target.value));
                            setPage(1);
                          }}
                          className="bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] rounded-lg px-2.5 py-1.5 font-mono tabular-nums text-xs text-[#111318] dark:text-[#F4F5F7]"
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
                            window.scrollTo({ top: 0, behavior: 'smooth' });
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
                                window.scrollTo({ top: 0, behavior: 'smooth' });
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
                            window.scrollTo({ top: 0, behavior: 'smooth' });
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
