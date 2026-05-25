'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { db } from '@/lib/db';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Select } from '@/components/common/Select';
import ThemeToggle from '@/components/common/ThemeToggle';
import { GraduationCap, Sparkles, BookOpen } from 'lucide-react';
import ProtectedRoute from '@/components/common/ProtectedRoute';

export default function StudentSelectClassPage() {
  const { profile, refreshProfile } = useAuth();
  const router = useRouter();

  const [classLevel, setClassLevel] = useState<string>('9');
  const [stream, setStream] = useState<string>('none');
  const [submitting, setSubmitting] = useState(false);

  // If student already has a class, redirect them to the dashboard immediately
  useEffect(() => {
    if (profile && profile.role === 'student' && profile.class_level) {
      router.push('/student/dashboard');
    }
  }, [profile, router]);

  const classOptions = [
    { value: '9', label: 'Class 9 (Science Foundation)' },
    { value: '10', label: 'Class 10 (Science Foundation)' },
    { value: '11', label: 'Class 11 (Senior Secondary)' },
    { value: '12', label: 'Class 12 (Senior Secondary)' }
  ];

  const streamOptions = [
    { value: 'none', label: 'No Specialization Stream' },
    { value: 'medical', label: 'Medical (Physics, Chemistry, Biology)' },
    { value: 'non_medical', label: 'Non-Medical (Physics, Chemistry, Mathematics)' }
  ];

  const isSeniorSecondary = classLevel === '11' || classLevel === '12';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    // Validation: Seniors must select a stream
    if (isSeniorSecondary && stream === 'none') {
      alert('Class 11 and Class 12 students must select an academic stream (Medical or Non-Medical) to proceed.');
      return;
    }

    try {
      setSubmitting(true);
      const chosenClass = parseInt(classLevel, 10);
      const chosenStream = isSeniorSecondary ? (stream as 'medical' | 'non_medical') : null;

      await db.updateProfile(profile.id, {
        class_level: chosenClass,
        stream: chosenStream
      });
      
      await refreshProfile();
      router.push('/student/dashboard');
    } catch (err: any) {
      alert(err.message || 'Error updating academic preferences.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-4 transition-colors duration-200">
        
        {/* Absolute header elements */}
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md flex flex-col gap-6">
          <div className="flex items-center gap-3 justify-center">
            <GraduationCap className="h-8 w-8 text-blue-600 dark:text-blue-500" />
            <span className="font-extrabold text-xl text-slate-900 dark:text-slate-50 tracking-tight select-none">
              PhysicsPortal
            </span>
          </div>

          <Card className="p-6 sm:p-8 shadow-xl border border-slate-200/50 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 backdrop-blur-md">
            
            {/* Header info */}
            <div className="flex flex-col gap-2 text-center mb-6">
              <div className="mx-auto p-2 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-full border border-blue-100 dark:border-blue-900/20 select-none">
                <Sparkles className="h-5 w-5 animate-pulse" />
              </div>
              <h1 className="font-black text-xl text-slate-800 dark:text-slate-100 tracking-tight">
                Academic Setup
              </h1>
              <p className="text-xs text-slate-400 font-medium px-2">
                Configure your current standard to customize physics syllabus exams and analytics dashboard.
              </p>
            </div>

            {/* Selector Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              
              <Select
                label="Select Current School Class Standard"
                value={classLevel}
                onChange={(e) => {
                  const val = e.target.value;
                  setClassLevel(val);
                  // Reset stream if downgraded to junior secondary
                  if (val === '9' || val === '10') {
                    setStream('none');
                  }
                }}
                options={classOptions}
              />

              {isSeniorSecondary && (
                <div className="flex flex-col gap-2 animate-fadeIn">
                  <Select
                    label="Choose Specialization Stream Track"
                    value={stream}
                    onChange={(e) => setStream(e.target.value)}
                    options={streamOptions.filter(o => o.value !== 'none')}
                    helperText="Class 11 & 12 exams are stream-specific."
                  />
                </div>
              )}

              <Button
                type="submit"
                loading={submitting}
                className="w-full font-bold text-sm h-11 mt-2 cursor-pointer"
              >
                Complete Onboarding
                <BookOpen className="h-4 w-4 ml-1.5" />
              </Button>
            </form>
          </Card>
        </div>

      </div>
    </ProtectedRoute>
  );
}
