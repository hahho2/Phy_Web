'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { db, Profile } from '../db';
import { isMockMode } from '../supabase';

interface AuthContextType {
  user: any | null;
  profile: Profile | null;
  loading: boolean;
  login: (email: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const loadSession = async () => {
    try {
      setLoading(true);
      const activeProfile = await db.getCurrentUser();
      if (activeProfile) {
        setUser({ id: activeProfile.id, email: activeProfile.email });
        setProfile(activeProfile);
      } else {
        setUser(null);
        setProfile(null);
      }
    } catch (err) {
      console.error('Error loading auth session:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
    
    // In live mode, we can subscribe to auth changes
    if (!isMockMode) {
      const { supabase } = require('../supabase');
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event: string, session: any) => {
        if (session) {
          setUser(session.user);
          const prof = await db.getProfile(session.user.id);
          setProfile(prof);
        } else {
          setUser(null);
          setProfile(null);
        }
      });
      return () => subscription.unsubscribe();
    }
  }, []);

  const login = async (email: string): Promise<boolean> => {
    try {
      setLoading(true);
      const { user: loggedUser, profile: loggedProfile, error } = await db.login(email);
      if (error || !loggedProfile) {
        alert(error || 'User not found');
        return false;
      }
      
      setUser(loggedUser);
      setProfile(loggedProfile);
      
      // Perform routing based on role and onboarding status
      if (loggedProfile.role === 'teacher') {
        router.push('/teacher/dashboard');
      } else {
        // Student onboarding checks
        if (!loggedProfile.class_level) {
          router.push('/student/select-class');
        } else {
          router.push('/student/dashboard');
        }
      }
      return true;
    } catch (err: any) {
      alert(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    await db.logout();
    setUser(null);
    setProfile(null);
    setLoading(false);
    router.push('/login');
  };

  const refreshProfile = async () => {
    if (user?.id) {
      const p = await db.getProfile(user.id);
      setProfile(p);
    }
  };

  // Route security interceptor
  useEffect(() => {
    if (loading) return;

    const isPublicRoute = pathname === '/' || pathname === '/login';
    const isStudentRoute = pathname.startsWith('/student');
    const isTeacherRoute = pathname.startsWith('/teacher');

    if (!profile && (isStudentRoute || isTeacherRoute)) {
      router.push('/login');
    } else if (profile) {
      if (isPublicRoute) {
        // Already logged in, redirect to matching dashboard
        if (profile.role === 'teacher') {
          router.push('/teacher/dashboard');
        } else {
          if (!profile.class_level) {
            router.push('/student/select-class');
          } else {
            router.push('/student/dashboard');
          }
        }
      } else if (isStudentRoute && profile.role !== 'student') {
        router.push('/teacher/dashboard');
      } else if (isTeacherRoute && profile.role !== 'teacher') {
        router.push('/student/dashboard');
      }
    }
  }, [profile, loading, pathname]);

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
