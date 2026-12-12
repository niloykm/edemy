'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import axios, { AxiosInstance } from 'axios';
import {
  BackendStatus,
  classifyApiError,
  normalizeRemoteApiBase,
} from '@/lib/apiConfig';

export interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  imageUrl: string;
  role: 'student' | 'teacher' | 'parent' | 'admin';
  studentIds?: string[];
  parentId?: string;
  enrolledCourses?: string[];
  wishlist?: string[];
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  loginDemo: (role: 'student' | 'teacher' | 'parent' | 'admin') => Promise<void>;
  loginCustom: (
    googleId: string,
    email: string,
    name: string,
    role: 'student' | 'teacher' | 'parent' | 'admin',
  ) => Promise<void>;
  loginEmail: (email: string, password?: string) => Promise<void>;
  registerEmail: (
    email: string,
    name: string,
    password?: string,
    role?: 'student' | 'teacher' | 'parent' | 'admin',
  ) => Promise<void>;
  logout: () => void;
  toggleLocalWishlist: (courseId: string) => void;
  enrollLocalCourse: (courseId: string) => void;
  updateLocalProfile: (updates: Partial<User>) => void;
  getLocalProgress: (courseId: string) => string[];
  toggleLocalLessonProgress: (courseId: string, lessonId: string, completed?: boolean) => string[];
  api: AxiosInstance;
  hasRemoteApi: boolean;
  refreshProfile: () => Promise<void>;
  backendStatus: BackendStatus;
  backendMessage: string;
  isRetryingConnection: boolean;
  lastCheckedAt: string | null;
  connectionVersion: number;
  retryConnection: () => Promise<BackendStatus>;
  reportBackendDegraded: (status: BackendStatus, message?: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const REMOTE_API_BASE = normalizeRemoteApiBase(process.env.NEXT_PUBLIC_API_URL);
const LOCAL_PROGRESS_KEY = 'ndemy_local_progress_v1';

function buildDemoUser(
  role: 'student' | 'teacher' | 'parent' | 'admin',
  overrides?: Partial<User>,
): User {
  const defaults: Record<string, { name: string; email: string }> = {
    student: { name: 'Maya Patel', email: 'maya@student.ndemy.org' },
    teacher: { name: 'Prof. Claire Bennett', email: 'claire@instructor.ndemy.org' },
    parent: { name: 'David Okafor', email: 'david@family.ndemy.org' },
    admin: { name: 'Ndemy Administrator', email: 'admin@ndemy.org' },
  };
  const base = defaults[role] || defaults.student;
  const finalName = overrides?.name || base.name;

  return {
    _id: overrides?._id || `demo_${role}_123`,
    id: overrides?._id || `demo_${role}_123`,
    name: finalName,
    email: overrides?.email || base.email,
    imageUrl: overrides?.imageUrl || '',
    role,
    enrolledCourses: overrides?.enrolledCourses || [
      'business-strategy-financial-modeling',
      'design-systems-modern-ui-ux',
    ],
    wishlist: overrides?.wishlist || ['generative-ai-rag-application-mastery'],
  };
}

function readProgressStore(): Record<string, string[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(LOCAL_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeProgressStore(store: Record<string, string[]>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const hasRemoteApi = Boolean(REMOTE_API_BASE);
  const apiBase = REMOTE_API_BASE || '/api';

  const [backendStatus, setBackendStatus] = useState<BackendStatus>(
    hasRemoteApi ? 'checking' : 'demo',
  );
  const [backendMessage, setBackendMessage] = useState<string>(
    hasRemoteApi
      ? 'Checking live backend availability...'
      : 'Running with instant local course catalog. Connect a live backend anytime.',
  );
  const [isRetryingConnection, setIsRetryingConnection] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [connectionVersion, setConnectionVersion] = useState(0);

  const reportBackendDegraded = useCallback(
    (status: BackendStatus, message?: string) => {
      setBackendStatus(status);
      setBackendMessage(
        message ||
          (status === 'paused'
            ? 'Backend service appears paused or waking up — browsing instant local catalog & interactive preview.'
            : 'Backend service is temporarily unreachable — browsing instant local catalog.'),
      );
      setLastCheckedAt(new Date().toISOString());
    },
    [],
  );

  // Memoize axios instance so consumers with useEffect(..., [api]) never enter infinite re-fetch loops
  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: apiBase,
      timeout: 6000,
    });

    instance.interceptors.request.use((config) => {
      if (typeof window !== 'undefined') {
        const activeToken = localStorage.getItem('edemy_token');
        if (activeToken) {
          config.headers.Authorization = `Bearer ${activeToken}`;
        }
      }
      return config;
    });

    instance.interceptors.response.use(
      (response) => {
        if (hasRemoteApi) {
          setBackendStatus((prev) => (prev === 'paused' || prev === 'offline' || prev === 'checking' ? 'connected' : prev));
        }
        return response;
      },
      (error) => {
        const classified = classifyApiError(error);
        if (
          hasRemoteApi ||
          classified.httpStatus === 502 ||
          classified.httpStatus === 503 ||
          classified.httpStatus === 504 ||
          classified.status === 'paused'
        ) {
          setBackendStatus(classified.status);
          setBackendMessage(
            classified.status === 'paused'
              ? 'Backend service appears paused or waking up — browsing instant local catalog & interactive preview.'
              : 'Backend service is temporarily unreachable — browsing instant local catalog.',
          );
          setLastCheckedAt(new Date().toISOString());
        }
        return Promise.reject(error);
      },
    );

    return instance;
  }, [apiBase, hasRemoteApi]);

  const probeHealth = useCallback(async (isManualRetry = false): Promise<BackendStatus> => {
    if (isManualRetry) {
      setIsRetryingConnection(true);
    }

    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (!res.ok) {
        const degraded: BackendStatus = [502, 503, 504].includes(res.status)
          ? 'paused'
          : 'offline';
        setBackendStatus(degraded);
        setBackendMessage(
          'Backend service appears paused or waking up — browsing instant local catalog & interactive preview.',
        );
        setLastCheckedAt(new Date().toISOString());
        return degraded;
      }

      const data = await res.json();
      const nextStatus: BackendStatus = data?.status || (hasRemoteApi ? 'connected' : 'demo');
      setBackendStatus(nextStatus);
      setBackendMessage(
        data?.message ||
          (nextStatus === 'connected'
            ? 'Live backend connected.'
            : 'Running with instant local course catalog.'),
      );
      setLastCheckedAt(data?.checkedAt || new Date().toISOString());

      if (isManualRetry && nextStatus === 'connected') {
        setConnectionVersion((v) => v + 1);
      }
      return nextStatus;
    } catch {
      const fallbackStatus: BackendStatus = hasRemoteApi ? 'paused' : 'demo';
      setBackendStatus(fallbackStatus);
      setBackendMessage(
        hasRemoteApi
          ? 'Backend service appears paused or waking up — browsing instant local catalog & interactive preview.'
          : 'Running with instant local course catalog.',
      );
      setLastCheckedAt(new Date().toISOString());
      return fallbackStatus;
    } finally {
      if (isManualRetry) {
        setIsRetryingConnection(false);
      }
    }
  }, [hasRemoteApi]);

  const retryConnection = useCallback(() => probeHealth(true), [probeHealth]);

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('edemy_token');
      const savedUser = localStorage.getItem('edemy_user');
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch {
      localStorage.removeItem('edemy_token');
      localStorage.removeItem('edemy_user');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Non-blocking background health probe
    probeHealth(false);
  }, [probeHealth]);

  const persistSession = useCallback((jwtToken: string, loggedUser: User) => {
    setToken(jwtToken);
    setUser(loggedUser);
    localStorage.setItem('edemy_token', jwtToken);
    localStorage.setItem('edemy_user', JSON.stringify(loggedUser));
  }, []);

  const loginCustom = useCallback(
    async (
      googleId: string,
      email: string,
      name: string,
      role: 'student' | 'teacher' | 'parent' | 'admin',
    ) => {
      setLoading(true);
      try {
        if (hasRemoteApi && backendStatus !== 'paused') {
          const res = await axios.post(
            `${REMOTE_API_BASE}/auth/google`,
            {
              googleId,
              email,
              name,
              imageUrl: '',
              role,
            },
            { timeout: 5000 },
          );
          const { token: jwtToken, user: loggedUser } = res.data;
          persistSession(jwtToken, loggedUser);
          return;
        }
      } catch (err) {
        const classified = classifyApiError(err);
        reportBackendDegraded(classified.status);
      } finally {
        setLoading(false);
      }

      const demoUser = buildDemoUser(role, { _id: googleId, email, name });
      persistSession(`demo_jwt_${role}`, demoUser);
    },
    [hasRemoteApi, backendStatus, persistSession, reportBackendDegraded],
  );

  const loginDemo = useCallback(
    async (role: 'student' | 'teacher' | 'parent' | 'admin') => {
      const preset = buildDemoUser(role);
      await loginCustom(`demo_${role}_123`, preset.email, preset.name, role);
    },
    [loginCustom],
  );

  const loginEmail = useCallback(
    async (email: string, password?: string) => {
      setLoading(true);
      try {
        if (hasRemoteApi && backendStatus !== 'paused') {
          const res = await axios.post(
            `${REMOTE_API_BASE}/auth/login`,
            { email, password },
            { timeout: 5000 },
          );
          const { token: jwtToken, user: loggedUser } = res.data;
          persistSession(jwtToken, loggedUser);
          return;
        }
      } catch (err) {
        const classified = classifyApiError(err);
        reportBackendDegraded(classified.status);
      } finally {
        setLoading(false);
      }

      const inferredRole: 'student' | 'teacher' | 'parent' | 'admin' =
        email.includes('tutor') ||
        email.includes('teacher') ||
        email.includes('instructor')
          ? 'teacher'
          : email.includes('parent')
          ? 'parent'
          : email.includes('admin')
          ? 'admin'
          : 'student';
      const derivedName = email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
      const localUser = buildDemoUser(inferredRole, {
        email,
        name: derivedName || 'Ndemy Learner',
      });
      persistSession(`local_jwt_${Date.now()}`, localUser);
    },
    [hasRemoteApi, backendStatus, persistSession, reportBackendDegraded],
  );

  const registerEmail = useCallback(
    async (
      email: string,
      name: string,
      password?: string,
      role: 'student' | 'teacher' | 'parent' | 'admin' = 'student',
    ) => {
      setLoading(true);
      try {
        if (hasRemoteApi && backendStatus !== 'paused') {
          const res = await axios.post(
            `${REMOTE_API_BASE}/auth/register`,
            { email, name, password, role },
            { timeout: 5000 },
          );
          const { token: jwtToken, user: loggedUser } = res.data;
          persistSession(jwtToken, loggedUser);
          return;
        }
      } catch (err) {
        const classified = classifyApiError(err);
        reportBackendDegraded(classified.status);
      } finally {
        setLoading(false);
      }

      const localUser = buildDemoUser(role, { email, name });
      persistSession(`local_jwt_${Date.now()}`, localUser);
    },
    [hasRemoteApi, backendStatus, persistSession, reportBackendDegraded],
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('edemy_token');
    localStorage.removeItem('edemy_user');
  }, []);

  const toggleLocalWishlist = useCallback((courseId: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      const existing = prev.wishlist || [];
      const nextWishlist = existing.includes(courseId)
        ? existing.filter((id) => id !== courseId)
        : [...existing, courseId];
      const updated = { ...prev, wishlist: nextWishlist };
      localStorage.setItem('edemy_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const enrollLocalCourse = useCallback((courseId: string) => {
    setUser((prev) => {
      const base = prev || buildDemoUser('student');
      const existing = base.enrolledCourses || [];
      if (existing.includes(courseId)) return base;
      const updated = { ...base, enrolledCourses: [...existing, courseId] };
      localStorage.setItem('edemy_user', JSON.stringify(updated));
      if (!localStorage.getItem('edemy_token')) {
        localStorage.setItem('edemy_token', 'local_learner_session');
        setToken('local_learner_session');
      }
      return updated;
    });
  }, []);

  const updateLocalProfile = useCallback((updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      localStorage.setItem('edemy_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getLocalProgress = useCallback((courseId: string): string[] => {
    const store = readProgressStore();
    return Array.isArray(store[courseId]) ? store[courseId] : [];
  }, []);

  const toggleLocalLessonProgress = useCallback(
    (courseId: string, lessonId: string, completed?: boolean): string[] => {
      const store = readProgressStore();
      const existing = Array.isArray(store[courseId]) ? store[courseId] : [];
      const isCurrentlyDone = existing.includes(lessonId);
      const shouldComplete = completed !== undefined ? completed : !isCurrentlyDone;
      const next = shouldComplete
        ? Array.from(new Set([...existing, lessonId]))
        : existing.filter((id) => id !== lessonId);
      store[courseId] = next;
      writeProgressStore(store);
      return next;
    },
    [],
  );

  const refreshProfile = useCallback(async () => {
    if (!token || !hasRemoteApi || backendStatus === 'paused') return;
    try {
      const res = await axios.get(`${REMOTE_API_BASE}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 5000,
      });
      setUser(res.data);
      localStorage.setItem('edemy_user', JSON.stringify(res.data));
    } catch {
      // Keep current local user state
    }
  }, [token, hasRemoteApi, backendStatus]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      loginDemo,
      loginCustom,
      loginEmail,
      registerEmail,
      logout,
      toggleLocalWishlist,
      enrollLocalCourse,
      updateLocalProfile,
      getLocalProgress,
      toggleLocalLessonProgress,
      api,
      hasRemoteApi,
      refreshProfile,
      backendStatus,
      backendMessage,
      isRetryingConnection,
      lastCheckedAt,
      connectionVersion,
      retryConnection,
      reportBackendDegraded,
    }),
    [
      user,
      token,
      loading,
      loginDemo,
      loginCustom,
      loginEmail,
      registerEmail,
      logout,
      toggleLocalWishlist,
      enrollLocalCourse,
      updateLocalProfile,
      getLocalProgress,
      toggleLocalLessonProgress,
      api,
      hasRemoteApi,
      refreshProfile,
      backendStatus,
      backendMessage,
      isRetryingConnection,
      lastCheckedAt,
      connectionVersion,
      retryConnection,
      reportBackendDegraded,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
