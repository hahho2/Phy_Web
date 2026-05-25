'use client';

import React from 'react';
import { useAuth } from '@/lib/context/AuthContext';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { loading, profile } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200">
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex items-center justify-center">
            <div className="h-12 w-12 rounded-full border-4 border-slate-200 dark:border-slate-800 animate-spin border-t-blue-600 dark:border-t-blue-500" />
          </div>
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 tracking-wider uppercase animate-pulse">
            Verifying Credentials
          </span>
        </div>
      </div>
    );
  }

  // Interceptor in AuthContext handles redirection, so we safe-render children here
  return profile ? <>{children}</> : null;
}
