'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import ThemeToggle from '../common/ThemeToggle';
import { LogOut, BookOpen, GraduationCap, History, User } from 'lucide-react';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const { profile, logout } = useAuth();
  const pathname = usePathname();

  const navItems = [
    { label: 'Exams', href: '/student/dashboard', icon: BookOpen },
    { label: 'History & Grades', href: '/student/history', icon: History },
    { label: 'Profile Settings', href: '/student/profile', icon: User }
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col text-slate-800 dark:text-slate-200">
      {/* Student Portal Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-100 dark:border-slate-900 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GraduationCap className="h-6 w-6 text-blue-600 dark:text-blue-500" />
            <Link href="/student/dashboard" className="font-bold text-slate-900 dark:text-slate-50 tracking-tight text-lg">
              PhysicsPortal
            </Link>
            
            {/* Student metadata badge */}
            {profile?.class_level && (
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/20">
                Class {profile.class_level}
                {profile.stream && ` • ${profile.stream === 'medical' ? 'Medical' : 'Non-Medical'}`}
              </span>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer ${
                    isActive 
                      ? 'text-blue-600 dark:text-blue-400' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-50'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Controls */}
          <div className="flex items-center gap-4">
            <ThemeToggle />
            
            {/* User display */}
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-tight">
                {profile?.full_name}
              </span>
              <span className="text-[10px] text-slate-400">
                Student Account
              </span>
            </div>

            {/* Logout button */}
            <button
              onClick={logout}
              className="p-2 rounded-lg border border-slate-100 dark:border-slate-900 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile nav indicator bar */}
      <nav className="md:hidden border-b border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950/20 py-2.5 px-4 flex gap-4 overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                isActive 
                  ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border border-blue-100/20' 
                  : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Basic Clean Footer */}
      <footer className="w-full py-6 text-center border-t border-slate-100 dark:border-slate-900 text-xs text-slate-400 select-none">
        &copy; {new Date().getFullYear()} Physics Exam Platform. Distraction-Free High School Science Suite.
      </footer>
    </div>
  );
}
