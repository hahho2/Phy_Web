'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import ThemeToggle from '../common/ThemeToggle';
import { 
  LogOut, 
  Menu, 
  X, 
  BookOpen, 
  Users, 
  LayoutDashboard, 
  FileCheck, 
  BarChart3, 
  Settings,
  GraduationCap
} from 'lucide-react';

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { profile, logout } = useAuth();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { label: 'Overview Dashboard', href: '/teacher/dashboard', icon: LayoutDashboard },
    { label: 'Manage Physics Exams', href: '/teacher/exams', icon: BookOpen },
    { label: 'Student Directory', href: '/teacher/students', icon: Users },
    { label: 'Student Submissions', href: '/teacher/submissions', icon: FileCheck },
    { label: 'Weakness Analytics', href: '/teacher/reports', icon: BarChart3 },
    { label: 'System Settings', href: '/teacher/settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex text-slate-800 dark:text-slate-200">
      
      {/* 1. Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 shrink-0">
        {/* Brand */}
        <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-100 dark:border-slate-900">
          <GraduationCap className="h-6 w-6 text-blue-600 dark:text-blue-500" />
          <span className="font-bold text-slate-900 dark:text-slate-50 tracking-tight text-lg">
            InstructorSuite
          </span>
        </div>

        {/* Menu items */}
        <nav className="flex-1 px-4 py-6 flex flex-col gap-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-950 dark:hover:text-slate-50'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer profile log */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-900 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-2">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-tight">
                {profile?.full_name}
              </span>
              <span className="text-[10px] text-slate-400">
                Department Head
              </span>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors select-none cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* 2. Mobile Sidebar Overlay Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />
          
          {/* Menu Drawer */}
          <div className="relative flex flex-col w-72 max-w-xs border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 pt-5 pb-4 transition-transform duration-300">
            <div className="absolute top-3 right-3">
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="h-8 flex items-center gap-3 px-6 mb-6">
              <GraduationCap className="h-6 w-6 text-blue-600 dark:text-blue-500" />
              <span className="font-bold text-slate-900 dark:text-slate-50 tracking-tight text-lg">
                InstructorSuite
              </span>
            </div>

            <nav className="flex-1 px-4 flex flex-col gap-1 overflow-y-auto">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                      isActive 
                        ? 'bg-blue-600 text-white shadow-xs' 
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-950 dark:hover:text-slate-50'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-100 dark:border-slate-900 flex flex-col gap-3">
              <div className="px-2 flex flex-col">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-tight">
                  {profile?.full_name}
                </span>
                <span className="text-[10px] text-slate-400">{profile?.email}</span>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
              >
                <LogOut className="h-4.5 w-4.5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Main Workspace Container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            {/* Toggle mobile sidebar */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-100 dark:border-slate-900 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="hidden sm:inline-block font-semibold text-slate-800 dark:text-slate-200 text-sm">
              Physics Platform Administration Panel
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/20 uppercase tracking-wide">
              Faculty Access Only
            </div>
          </div>
        </header>

        {/* Workspace Scroll Content */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
