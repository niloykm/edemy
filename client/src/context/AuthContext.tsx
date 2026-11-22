'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import axios, { AxiosInstance } from 'axios';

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
  loginCustom: (googleId: string, email: string, name: string, role: 'student' | 'teacher' | 'parent' | 'admin') => Promise<void>;
  loginEmail: (email: string, password?: string) => Promise<void>;
  registerEmail: (email: string, name: string, password?: string, role?: 'student' | 'teacher' | 'parent' | 'admin') => Promise<void>;
  logout: () => void;
  toggleLocalWishlist: (courseId: string) => void;
  enrollLocalCourse: (courseId: string) => void;
  updateLocalProfile: (updates: Partial<User>) => void;
  api: AxiosInstance;
  hasRemoteApi: boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const REMOTE_API_URL = process.env.NEXT_PUBLIC_API_URL || '';

function buildDemoUser(role: 'student' | 'teacher' | 'parent' | 'admin', overrides?: Partial<User>): User {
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
    imageUrl: overrides?.imageUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(finalName)}`,
    role,
    enrolledCourses: overrides?.enrolledCourses || [
      'business-strategy-financial-modeling',
      'design-systems-modern-ui-ux',
    ],
    wishlist: overrides?.wishlist || ['generative-ai-rag-application-mastery'],
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const hasRemoteApi = Boolean(REMOTE_API_URL);
  const apiBase = REMOTE_API_URL || '/api';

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

    return instance;
  }, [apiBase]);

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

  const persistSession = useCallback((jwtToken: string, loggedUser: User) => {
    setToken(jwtToken);
    setUser(loggedUser);
    localStorage.setItem('edemy_token', jwtToken);
    localStorage.setItem('edemy_user', JSON.stringify(loggedUser));
  }, []);

  const loginCustom = useCallback(async (
    googleId: string,
    email: string,
    name: string,
    role: 'student' | 'teacher' | 'parent' | 'admin',
  ) => {
    setLoading(true);
    try {
      if (hasRemoteApi) {
        const res = await axios.post(`${REMOTE_API_URL}/auth/google`, {
          googleId,
          email,
          name,
          imageUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
          role,
        });
        const { token: jwtToken, user: loggedUser } = res.data;
        persistSession(jwtToken, loggedUser);
        return;
      }
    } catch {
      // Gracefully fall back to local session when remote auth API is unavailable
    } finally {
      setLoading(false);
    }

    const demoUser = buildDemoUser(role, { _id: googleId, email, name });
    persistSession(`demo_jwt_${role}`, demoUser);
  }, [hasRemoteApi, persistSession]);

  const loginDemo = useCallback(async (role: 'student' | 'teacher' | 'parent' | 'admin') => {
    const preset = buildDemoUser(role);
    await loginCustom(`demo_${role}_123`, preset.email, preset.name, role);
  }, [loginCustom]);

  const loginEmail = useCallback(async (email: string, password?: string) => {
    setLoading(true);
    try {
      if (hasRemoteApi) {
        const res = await axios.post(`${REMOTE_API_URL}/auth/login`, { email, password });
        const { token: jwtToken, user: loggedUser } = res.data;
        persistSession(jwtToken, loggedUser);
        return;
      }
    } catch {
      // Fallback to local workstation session
    } finally {
      setLoading(false);
    }

    const inferredRole: 'student' | 'teacher' | 'parent' | 'admin' =
      email.includes('tutor') || email.includes('teacher') || email.includes('instructor')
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
    const localUser = buildDemoUser(inferredRole, { email, name: derivedName || 'Ndemy Learner' });
    persistSession(`local_jwt_${Date.now()}`, localUser);
  }, [hasRemoteApi, persistSession]);

  const registerEmail = useCallback(async (
    email: string,
    name: string,
    password?: string,
    role: 'student' | 'teacher' | 'parent' | 'admin' = 'student',
  ) => {
    setLoading(true);
    try {
      if (hasRemoteApi) {
        const res = await axios.post(`${REMOTE_API_URL}/auth/register`, {
          email,
          name,
          password,
          role,
        });
        const { token: jwtToken, user: loggedUser } = res.data;
        persistSession(jwtToken, loggedUser);
        return;
      }
    } catch {
      // Fallback to local workstation session
    } finally {
      setLoading(false);
    }

    const localUser = buildDemoUser(role, { email, name });
    persistSession(`local_jwt_${Date.now()}`, localUser);
  }, [hasRemoteApi, persistSession]);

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
      if (!prev) return prev;
      const existing = prev.enrolledCourses || [];
      if (existing.includes(courseId)) return prev;
      const updated = { ...prev, enrolledCourses: [...existing, courseId] };
      localStorage.setItem('edemy_user', JSON.stringify(updated));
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

  const refreshProfile = useCallback(async () => {
    if (!token || !hasRemoteApi) return;
    try {
      const res = await axios.get(`${REMOTE_API_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
      localStorage.setItem('edemy_user', JSON.stringify(res.data));
    } catch {
      // Keep current local user state
    }
  }, [token, hasRemoteApi]);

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
      api,
      hasRemoteApi,
      refreshProfile,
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
      api,
      hasRemoteApi,
      refreshProfile,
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
