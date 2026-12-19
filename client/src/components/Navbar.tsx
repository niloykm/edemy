'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLenis } from '@/components/MotionProvider';
import { getInitials } from '@/lib/courseMedia';
import {
  EDITORIAL_EASE,
  GLIDE_SPRING,
  SCROLL_SPRING,
  useSafeReducedMotion,
} from '@/lib/motion';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from 'motion/react';
import {
  LogOut,
  User,
  LayoutDashboard,
  Search,
  ChevronDown,
  Menu,
  X,
  Sun,
  Moon,
  ArrowUpRight,
} from 'lucide-react';

const NAV_LINKS = [
  { href: '/courses', label: 'Courses' },
  { href: '/live-classes', label: 'Live classes' },
  { href: '/workshops', label: 'Workshops' },
];

const MOBILE_LINKS = [
  ...NAV_LINKS,
  { href: '/dashboard-preview', label: 'Interactive sandbox' },
];

type ThemeMode = 'light' | 'dark';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lenis } = useLenis();
  const pathname = usePathname();
  const reducedMotion = useSafeReducedMotion();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [theme, setTheme] = useState<ThemeMode | null>(null);

  const profileRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const prevOverflowRef = useRef<string>('');

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, SCROLL_SPRING);

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'dark' : 'light');
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileOpen(false);
        if (menuOpen) {
          setMenuOpen(false);
          menuButtonRef.current?.focus();
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    prevOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    return () => {
      document.body.style.overflow = prevOverflowRef.current;
      lenis?.start();
    };
  }, [menuOpen, lenis]);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.imageUrl]);

  const toggleTheme = () => {
    const current =
      document.documentElement.getAttribute('data-theme') === 'dark'
        ? 'dark'
        : 'light';
    const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Ignore storage access errors in restricted browsing modes
    }
  };

  const getDashboardHref = () => {
    if (!user) return '/auth/login';
    const roleMap: Record<string, string> = {
      admin: '/dashboard/admin',
      teacher: '/dashboard/tutor',
      parent: '/dashboard/parent',
      student: '/dashboard/student',
    };
    return roleMap[user.role] || '/dashboard/student';
  };

  const isDark = theme === 'dark';

  return (
    <>
      <nav
        aria-label="Primary navigation"
        className="fixed top-0 left-0 right-0 z-50 h-16 bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
          <div className="flex items-center justify-between h-full gap-3">
            {/* Logo & Desktop Navigation */}
            <div className="flex items-center gap-7 lg:gap-9 min-w-0">
              <Link
                href="/"
                className="flex items-center gap-2.5 flex-shrink-0 min-h-[44px] pr-1"
              >
                <img
                  src="/logo.png"
                  alt="Ndemy"
                  width={26}
                  height={26}
                  className="w-[26px] h-[26px] rounded-[4px] object-contain"
                />
                <span className="font-display font-semibold text-lg tracking-[-0.02em] text-[var(--text-primary)]">
                  Ndemy
                </span>
              </Link>

              <div className="hidden md:flex items-center gap-1">
                {NAV_LINKS.map((link) => {
                  const isActive =
                    pathname === link.href ||
                    (link.href === '/courses' &&
                      pathname?.startsWith('/courses/'));
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={`relative inline-flex items-center min-h-[44px] px-3.5 text-sm transition-colors ${
                        isActive
                          ? 'text-[var(--text-primary)] font-semibold'
                          : 'text-[var(--text-muted)] font-medium hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="relative z-10 whitespace-nowrap">
                        {link.label}
                      </span>
                      {isActive && (
                        <motion.span
                          layoutId="navbar-active-pill"
                          transition={
                            reducedMotion ? { duration: 0 } : GLIDE_SPRING
                          }
                          className="absolute left-3.5 right-3.5 bottom-[7px] h-[2px] bg-[var(--accent)]"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              <Link
                href="/courses"
                className="hidden sm:inline-flex items-center gap-2 min-h-[44px] px-3 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-[6px] hover:bg-[var(--bg-surface-subtle)] transition-colors"
              >
                <Search className="w-4 h-4" />
                <span>Catalog</span>
              </Link>

              <motion.button
                type="button"
                onClick={toggleTheme}
                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                aria-label={
                  isDark ? 'Switch to light theme' : 'Switch to dark theme'
                }
                title={
                  isDark ? 'Switch to light theme' : 'Switch to dark theme'
                }
              >
                {theme === null ? (
                  <span aria-hidden="true" className="w-4 h-4" />
                ) : isDark ? (
                  <Sun className="w-4 h-4 text-[var(--accent)]" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </motion.button>

              {user ? (
                <div className="relative" ref={profileRef}>
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                    onClick={() => setProfileOpen(!profileOpen)}
                    aria-expanded={profileOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 min-h-[44px] px-2.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                  >
                    {user.imageUrl && !avatarFailed ? (
                      <img
                        src={user.imageUrl}
                        alt={user.name}
                        width={24}
                        height={24}
                        onError={() => setAvatarFailed(true)}
                        className="w-6 h-6 rounded-[4px] object-cover"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-[4px] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--accent)] flex items-center justify-center font-mono text-[11px] font-semibold">
                        {getInitials(user.name)}
                      </div>
                    )}
                    <span className="hidden sm:block text-sm font-medium text-[var(--text-primary)] max-w-[110px] truncate">
                      {user.name.split(' ')[0]}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform duration-200 ${
                        profileOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </motion.button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        role="menu"
                        initial={
                          reducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, y: 6, scale: 0.98 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={
                          reducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: 4, scale: 0.98 }
                        }
                        transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                        className="absolute right-0 top-full mt-2 w-60 bg-[var(--bg-surface)] rounded-[8px] border border-[var(--border-subtle)] overflow-hidden z-50 origin-top-right text-sm"
                      >
                        <div className="px-4 py-3 border-b border-[var(--border-subtle)]">
                          <p className="font-semibold text-[var(--text-primary)] truncate">
                            {user.name}
                          </p>
                          <p className="text-[var(--text-muted)] truncate text-xs mt-0.5">
                            {user.email}
                          </p>
                          <span className="mt-2 inline-block px-2 py-0.5 font-mono text-[11px] font-medium capitalize bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-[4px]">
                            {user.role}
                          </span>
                        </div>

                        <div className="p-1.5 space-y-0.5">
                          <Link
                            role="menuitem"
                            href={getDashboardHref()}
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2.5 min-h-[44px] px-3 py-2 rounded-[6px] text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] font-medium transition-colors"
                          >
                            <LayoutDashboard className="w-4 h-4 text-[var(--text-muted)]" />
                            <span>Dashboard</span>
                          </Link>
                          <Link
                            role="menuitem"
                            href="/profile"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2.5 min-h-[44px] px-3 py-2 rounded-[6px] text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] font-medium transition-colors"
                          >
                            <User className="w-4 h-4 text-[var(--text-muted)]" />
                            <span>Profile &amp; settings</span>
                          </Link>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setProfileOpen(false);
                              logout();
                            }}
                            className="w-full flex items-center gap-2.5 min-h-[44px] px-3 py-2 rounded-[6px] text-[var(--accent)] hover:bg-[var(--bg-surface-subtle)] font-medium cursor-pointer transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Sign out</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link
                    href="/auth/login"
                    className="inline-flex items-center min-h-[44px] px-3 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
                  >
                    Log in
                  </Link>
                  <motion.div
                    whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  >
                    <Link
                      href="/auth/register"
                      className="btn-primary min-h-[44px] px-4 py-2 text-sm"
                    >
                      Get started
                    </Link>
                  </motion.div>
                </div>
              )}

              <motion.button
                ref={menuButtonRef}
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-controls="mobile-nav-curtain"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="md:hidden w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors cursor-pointer"
              >
                {menuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Scroll-progress hairline along the bottom edge */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: reducedMotion ? scrollYProgress : smoothProgress }}
          className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[var(--accent)] origin-left pointer-events-none"
        />
      </nav>

      {/* Full-height clipPath Curtain Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav-curtain"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={
              reducedMotion
                ? { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
                : { clipPath: 'inset(0% 0% 100% 0%)' }
            }
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { clipPath: 'inset(0% 0% 100% 0%)' }
            }
            transition={
              reducedMotion
                ? { duration: 0.01 }
                : { duration: 0.34, ease: EDITORIAL_EASE }
            }
            className="fixed inset-x-0 top-16 bottom-0 z-40 md:hidden bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)] overflow-y-auto"
          >
            <div className="flex flex-col min-h-full px-5 py-6 justify-between">
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    Navigation index
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    01 — 04
                  </span>
                </div>

                <ul className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
                  {MOBILE_LINKS.map((link, idx) => {
                    const isActive =
                      pathname === link.href ||
                      (link.href === '/courses' &&
                        pathname?.startsWith('/courses/'));
                    return (
                      <li key={link.href}>
                        <motion.div
                          whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                        >
                          <Link
                            href={link.href}
                            onClick={() => setMenuOpen(false)}
                            aria-current={isActive ? 'page' : undefined}
                            className="flex items-center justify-between min-h-[56px] py-3.5 text-[var(--text-primary)] group"
                          >
                            <div className="flex items-baseline gap-4 min-w-0">
                              <span
                                className={`font-mono text-xs tabular-nums flex-shrink-0 ${
                                  isActive
                                    ? 'text-[var(--accent)] font-semibold'
                                    : 'text-[var(--text-muted)]'
                                }`}
                              >
                                0{idx + 1}
                              </span>
                              <span
                                className={`font-display text-2xl tracking-[-0.02em] ${
                                  isActive
                                    ? 'italic text-[var(--accent)]'
                                    : 'text-[var(--text-primary)]'
                                }`}
                              >
                                {link.label}
                              </span>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0" />
                          </Link>
                        </motion.div>
                      </li>
                    );
                  })}
                </ul>

                <div className="pt-1">
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                    onClick={toggleTheme}
                    className="w-full min-h-[48px] px-4 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between text-sm font-medium text-[var(--text-primary)] cursor-pointer"
                  >
                    <span>
                      Appearance: {isDark ? 'Obsidian Study' : 'Archival Vellum'}
                    </span>
                    {isDark ? (
                      <Sun className="w-4 h-4 text-[var(--accent)]" />
                    ) : (
                      <Moon className="w-4 h-4 text-[var(--text-muted)]" />
                    )}
                  </motion.button>
                </div>
              </div>

              <div className="pt-8 mt-6 border-t border-[var(--border-subtle)] space-y-3">
                {user ? (
                  <motion.div
                    whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  >
                    <Link
                      href={getDashboardHref()}
                      onClick={() => setMenuOpen(false)}
                      className="btn-primary w-full min-h-[48px] text-sm"
                    >
                      Open dashboard
                    </Link>
                  </motion.div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <motion.div
                      whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                    >
                      <Link
                        href="/auth/login"
                        onClick={() => setMenuOpen(false)}
                        className="btn-secondary w-full min-h-[48px] text-sm"
                      >
                        Log in
                      </Link>
                    </motion.div>
                    <motion.div
                      whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                    >
                      <Link
                        href="/auth/register"
                        onClick={() => setMenuOpen(false)}
                        className="btn-primary w-full min-h-[48px] text-sm"
                      >
                        Get started
                      </Link>
                    </motion.div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
