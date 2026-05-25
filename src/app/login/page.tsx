'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { Card } from '@/components/common/Card';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import ThemeToggle from '@/components/common/ThemeToggle';
import { GraduationCap, Key, ArrowRight, UserCheck } from 'lucide-react';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState('');

  const seedAccounts = [
    { email: 'teacher@physics.com', label: 'Faculty / Teacher Account', role: 'teacher', desc: 'Dr. Vikram Sarabhai' },
    { email: 'student9@physics.com', label: 'Class 9 Student', role: 'student', desc: 'Motion & Energy Syllabus' },
    { email: 'student10@physics.com', label: 'Class 10 Student', role: 'student', desc: 'Electricity & Light Syllabus' },
    { email: 'student11m@physics.com', label: 'Class 11 Medical Student', role: 'student', desc: 'Laws of Motion (Medical Stream)' },
    { email: 'student12n@physics.com', label: 'Class 12 Non-Medical Student', role: 'student', desc: 'Electrostatics (Non-Med Stream)' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      alert('Please enter an email address.');
      return;
    }
    await login(email);
  };

  const handleQuickLogin = async (selectedEmail: string) => {
    setEmail(selectedEmail);
    await login(selectedEmail);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-4 transition-colors duration-200">
      
      {/* Absolute positioning header */}
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-5xl grid md:grid-cols-12 gap-8 items-center">
        
        {/* Left Side Form */}
        <div className="md:col-span-5 flex flex-col gap-6 w-full">
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <GraduationCap className="h-8 w-8 text-blue-600 dark:text-blue-500 animate-pulse" />
            <span className="font-extrabold text-2xl text-slate-900 dark:text-slate-50 tracking-tight select-none">
              PhysicsPortal
            </span>
          </div>

          <Card className="p-6 md:p-8 shadow-xl border border-slate-200/50 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/70 backdrop-blur-md">
            <div className="flex flex-col gap-1.5 mb-6">
              <h1 className="font-black text-xl text-slate-800 dark:text-slate-100 tracking-tight">
                Welcome back
              </h1>
              <p className="text-xs text-slate-400 font-medium">
                Log in to access exams, reports, and grades.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                label="Registered Email Address"
                placeholder="you@school.com"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />

              <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold flex items-center gap-1.5 p-2 bg-slate-50 dark:bg-slate-900/30 rounded border border-slate-200/20">
                <Key className="h-3 w-3 text-blue-500" />
                Password is automatically set as password123 for all seeds.
              </div>

              <Button
                type="submit"
                loading={loading}
                className="w-full font-bold text-sm h-11 cursor-pointer"
              >
                Sign In to Portal
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Side Seed Accounts Shortcuts */}
        <div className="md:col-span-7 flex flex-col gap-4 w-full">
          <div className="flex flex-col gap-1 text-center md:text-left">
            <h2 className="font-black text-lg text-slate-800 dark:text-slate-200 flex items-center justify-center md:justify-start gap-2">
              <UserCheck className="h-5 w-5 text-blue-600 dark:text-blue-500" />
              Review / Development Seed Accounts
            </h2>
            <p className="text-xs text-slate-400 font-medium">
              Click any profile below to instantly autofill and log in as a teacher or student.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {seedAccounts.map((acc, index) => {
              const isTeacher = acc.role === 'teacher';
              return (
                <button
                  key={index}
                  onClick={() => handleQuickLogin(acc.email)}
                  disabled={loading}
                  className={`text-left p-4 rounded-xl border bg-white dark:bg-slate-950 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col gap-2 group cursor-pointer
                    ${isTeacher 
                      ? 'border-amber-200 hover:border-amber-400 dark:border-amber-900/30 dark:hover:border-amber-700/50' 
                      : 'border-slate-200 hover:border-blue-400 dark:border-slate-800 dark:hover:border-blue-900/30'
                    }
                  `}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {acc.desc}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase border
                      ${isTeacher 
                        ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/20' 
                        : 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/20'
                      }
                    `}>
                      {acc.role}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {acc.label}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono mt-1 break-all select-all">
                      {acc.email}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Basic Clean Footer */}
      <footer className="absolute bottom-4 text-center text-[10px] text-slate-400 select-none">
        &copy; Physics platform assessment center. Built for school districts and coaching centers.
      </footer>
    </div>
  );
}
