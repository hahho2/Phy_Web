'use client';

import React from 'react';
import Link from 'next/link';
import ThemeToggle from '@/components/common/ThemeToggle';
import { 
  GraduationCap, 
  ArrowRight, 
  ShieldCheck, 
  BrainCircuit, 
  Gauge, 
  Layers 
} from 'lucide-react';

export default function MarketingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors duration-200">
      
      {/* Landing Header */}
      <header className="w-full border-b border-slate-100 dark:border-slate-900 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GraduationCap className="h-6 w-6 text-blue-600 dark:text-blue-500" />
            <span className="font-extrabold text-slate-900 dark:text-slate-50 tracking-tight text-lg select-none">
              PhysicsPortal
            </span>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link 
              href="/login"
              className="inline-flex items-center justify-center font-semibold text-xs text-white bg-blue-600 hover:bg-blue-700 hover:scale-102 px-4 py-2 rounded-lg transition-all duration-200 shadow-sm cursor-pointer"
            >
              Launch Portal
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col justify-center py-20 lg:py-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10 grid lg:grid-cols-12 gap-12 items-center">
          
          {/* Main Hero Callout */}
          <div className="lg:col-span-7 flex flex-col gap-6 text-left">
            <div className="inline-flex items-center gap-2 self-start px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30 uppercase tracking-wider select-none">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-ping" />
              High School Assessment Suite
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-slate-50 leading-tight tracking-tight">
              Smarter Physics <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-400">
                Exam Platform
              </span>
            </h1>

            <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg max-w-xl font-medium leading-relaxed">
              An enterprise-grade online testing and analysis platform designed strictly for school physics exams from Class 9 to 12. Complete with secure full-screen testing, live answer validation, and automatic strength analysis reports.
            </p>

            <div className="flex flex-wrap gap-4 mt-2">
              <Link
                href="/login"
                className="inline-flex items-center justify-center font-bold text-sm text-white bg-blue-600 hover:bg-blue-700 hover:shadow-md px-6 py-3 rounded-lg transition-all duration-200 cursor-pointer"
              >
                Access Student Portal
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center font-bold text-sm text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 px-6 py-3 rounded-lg transition-all duration-200 cursor-pointer"
              >
                Instructor Entry
              </Link>
            </div>
          </div>

          {/* Visual card mockup */}
          <div className="lg:col-span-5 relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-indigo-500/20 rounded-2xl blur-2xl" />
            <div className="relative border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/70 backdrop-blur-xl p-8 rounded-2xl shadow-xl flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4">
                <span className="font-bold text-sm text-slate-700 dark:text-slate-300">Class 12 Non-Medical Exam</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase border border-emerald-100 dark:border-emerald-900/30">Active</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg">Electrostatic Potentials</h3>
                <span className="text-xs text-slate-400">Duration: 30 minutes • Topic: Electrostatics • Marks: 30</span>
              </div>
              <div className="flex flex-col gap-3">
                <div className="p-3.5 rounded-lg border border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-950/50 flex flex-col gap-2">
                  <span className="text-xs font-semibold text-slate-400">Sample Question:</span>
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200">What is the electric field intensity inside a hollow charged spherical conductor?</p>
                </div>
              </div>
              <Link 
                href="/login" 
                className="w-full text-center py-2.5 rounded-lg bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 cursor-pointer shadow-xs"
              >
                Authenticate & Begin
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights Section */}
      <section className="w-full bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col gap-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
              Engineered for Academic Excellence
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 font-medium">
              Everything high schools and training institutes need to host robust, distraction-free online exams.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Box 1 */}
            <div className="p-6 border border-slate-100 dark:border-slate-900 rounded-xl bg-slate-50/30 dark:bg-slate-950/20 flex flex-col gap-4">
              <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg self-start border border-blue-100/50 dark:border-blue-900/30">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Anti-Cheating Guard</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Monitors active full-screen exits, tab-switching, and window blur events, logging real-time infractions and auto-submitting after 3 warnings.
              </p>
            </div>

            {/* Box 2 */}
            <div className="p-6 border border-slate-100 dark:border-slate-900 rounded-xl bg-slate-50/30 dark:bg-slate-950/20 flex flex-col gap-4">
              <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg self-start border border-indigo-100/50 dark:border-indigo-900/30">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Strength & Weakness Reports</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Calculates student topic mastery metrics on-submit using database triggers, charting growth vectors and pointing out weaknesses instantly.
              </p>
            </div>

            {/* Box 3 */}
            <div className="p-6 border border-slate-100 dark:border-slate-900 rounded-xl bg-slate-50/30 dark:bg-slate-950/20 flex flex-col gap-4">
              <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg self-start border border-emerald-100/50 dark:border-emerald-900/30">
                <Gauge className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Instant Result Calculation</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Automatically checks MCQ option choices using secure database triggers, setting scores, percentages, and marks without any teacher manual grading.
              </p>
            </div>

            {/* Box 4 */}
            <div className="p-6 border border-slate-100 dark:border-slate-900 rounded-xl bg-slate-50/30 dark:bg-slate-950/20 flex flex-col gap-4">
              <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-lg self-start border border-amber-100/50 dark:border-amber-900/30">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Class 9 to 12 Streams</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Supports targeted assignments for Class 9 and 10, alongside specialized Medical and Non-Medical stream syllabi for Class 11 and 12.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Marketing Footer */}
      <footer className="w-full bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-900 py-8 text-center text-xs text-slate-400">
        &copy; {new Date().getFullYear()} PhysicsPortal. Designed for Vercel and Supabase Free Tier optimization.
      </footer>
    </div>
  );
}
