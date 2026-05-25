'use client';

import React from 'react';
import { ClipboardList } from 'lucide-react';

// =========================================================================
// 1. EMPTY STATE COMPONENT
// =========================================================================
interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 py-16 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/20 dark:bg-slate-950/20 max-w-md mx-auto">
      <div className="p-3 bg-slate-100 dark:bg-slate-900 rounded-full text-slate-400 dark:text-slate-600 mb-4">
        <ClipboardList className="h-8 w-8" />
      </div>
      <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-1">{title}</h3>
      <p className="text-xs text-slate-400 dark:text-slate-500 mb-6 px-4">{description}</p>
      {action && action}
    </div>
  );
}

// =========================================================================
// 2. LOADING STATE COMPONENT
// =========================================================================
export function LoadingState() {
  return (
    <div className="w-full py-12 flex flex-col gap-4 animate-pulse">
      {/* Visual skeleton mimicry */}
      <div className="h-8 bg-slate-100 dark:bg-slate-900 rounded-lg w-1/4" />
      <div className="h-32 border border-slate-100 dark:border-slate-900 rounded-xl bg-slate-50/50 dark:bg-slate-950/50 p-6 flex flex-col gap-3 justify-center">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4" />
        <div className="h-3 bg-slate-100 dark:bg-slate-900 rounded-md w-1/2" />
        <div className="h-3 bg-slate-100 dark:bg-slate-900 rounded-md w-1/3" />
      </div>
      <div className="flex gap-4">
        <div className="h-24 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-900 rounded-xl flex-1" />
        <div className="h-24 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-900 rounded-xl flex-1" />
      </div>
    </div>
  );
}
