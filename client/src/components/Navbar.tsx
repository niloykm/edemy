'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getInitials } from '@/lib/courseMedia';
import { AnimatePresence, motion } from 'framer-motion';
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
} from 'lucide-react';

const NAV_LINKS = [
  { href: '/courses', label: 'Courses' },
  { href: '/live-classes', label: 'Live classes' },
  { href: '/workshops', label: 'Workshops' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.imageUrl]);

  useEffect(() => {
    const isDark =
      localStorage.getItem('theme') === 'dark' ||
      (!localStorage.getItem('theme') &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDark = !darkMode;
    setDarkMode(newDark);
    if (newDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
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

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#FAF9F6]/92 dark:bg-[#0D0F12]/92 backdrop-blur-md border-b border-[#E7E5E0] dark:border-[#242933]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & Navigation */}
          <div className="flex items-center gap-8 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
              <img
                src="/logo.png"
                alt="Ndemy"
                className="w-7 h-7 rounded-md object-contain"
              />
              <span className="font-display font-bold text-base tracking-tight text-[#111318] dark:text-[#F4F5F7]">
                Ndemy
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const isActive =
                  pathname === link.href ||
                  (link.href === '/courses' && pathname?.startsWith('/courses/'));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-[#111318] dark:text-[#F4F5F7] font-semibold'
                        : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F5F7]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-[#F3F1EC] dark:bg-[#1D212B]"
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <Link
              href="/courses"
              className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F5F7] rounded-lg hover:bg-[#F3F1EC] dark:hover:bg-[#1D212B] transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Catalog</span>
            </Link>

            <button
              type="button"
              onClick={toggleDarkMode}
              className="p-1.5 sm:p-2 rounded-lg text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#F3F1EC] dark:hover:bg-[#1D212B] active:scale-[0.97] transition-transform transition-colors cursor-pointer"
              aria-label="Toggle theme"
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-[#4B5563]" />
              )}
            </button>

            {user ? (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 p-1.5 rounded-lg border border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] hover:border-[#C7C3BA] dark:hover:border-[#3E4656] active:scale-[0.98] transition-transform transition-colors cursor-pointer"
                >
                  {user.imageUrl && !avatarFailed ? (
                    <img
                      src={user.imageUrl}
                      alt={user.name}
                      onError={() => setAvatarFailed(true)}
                      className="w-6 h-6 rounded-md object-cover"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-md bg-[#EFF6FF] dark:bg-[#1D4ED8]/25 text-[#1D4ED8] dark:text-[#93C5FD] flex items-center justify-center text-[11px] font-semibold">
                      {getInitials(user.name)}
                    </div>
                  )}
                  <span className="hidden sm:block text-sm font-medium text-[#111318] dark:text-[#F4F5F7] max-w-[120px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#6B7280] transition-transform duration-200 ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="absolute right-0 top-full mt-2 w-60 bg-white dark:bg-[#14171D] rounded-xl border border-[#E7E5E0] dark:border-[#242933] shadow-lg overflow-hidden z-50 origin-top-right text-sm"
                    >
                      <div className="px-4 py-3 border-b border-[#E7E5E0] dark:border-[#242933]">
                        <p className="font-semibold text-[#111318] dark:text-[#F4F5F7] truncate">
                          {user.name}
                        </p>
                        <p className="text-[#4B5563] dark:text-[#9CA3AF] truncate text-xs mt-0.5">
                          {user.email}
                        </p>
                        <span className="mt-1.5 inline-block px-2 py-0.5 text-xs font-medium capitalize bg-[#F3F1EC] dark:bg-[#1D212B] text-[#374151] dark:text-[#D1D5DB] rounded-full">
                          {user.role}
                        </span>
                      </div>

                      <div className="p-1.5 space-y-0.5">
                        <Link
                          href={getDashboardHref()}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F3F1EC] dark:hover:bg-[#1D212B] font-medium transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#6B7280]" /> Dashboard
                        </Link>
                        <Link
                          href="/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F3F1EC] dark:hover:bg-[#1D212B] font-medium transition-colors"
                        >
                          <User className="w-4 h-4 text-[#6B7280]" /> Profile &amp; Settings
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            logout();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-medium cursor-pointer transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  href="/auth/login"
                  className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F5F7] transition-colors whitespace-nowrap"
                >
                  Log in
                </Link>
                <Link
                  href="/auth/register"
                  className="btn-primary px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm"
                >
                  Get started
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              className="md:hidden p-2 rounded-lg text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#F3F1EC] dark:hover:bg-[#1D212B] transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* GPU-Composited Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="md:hidden border-t border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12]"
          >
            <div className="px-4 py-4 space-y-1.5 text-sm">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`block px-3.5 py-2.5 rounded-lg font-medium transition-colors ${
                      isActive
                        ? 'bg-[#F3F1EC] dark:bg-[#1D212B] text-[#111318] dark:text-[#F4F5F7] font-semibold'
                        : 'text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#F3F1EC] dark:hover:bg-[#1D212B]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/dashboard-preview"
                onClick={() => setMenuOpen(false)}
                className="block px-3.5 py-2.5 rounded-lg font-medium text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#F3F1EC] dark:hover:bg-[#1D212B] transition-colors"
              >
                Interactive sandbox
              </Link>
              <div className="pt-3 mt-3 border-t border-[#E7E5E0] dark:border-[#242933] flex items-center gap-2.5">
                {user ? (
                  <Link
                    href={getDashboardHref()}
                    onClick={() => setMenuOpen(false)}
                    className="btn-primary flex-1 text-sm"
                  >
                    Open dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/auth/login"
                      onClick={() => setMenuOpen(false)}
                      className="btn-secondary flex-1 text-sm"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/auth/register"
                      onClick={() => setMenuOpen(false)}
                      className="btn-primary flex-1 text-sm"
                    >
                      Create account
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
