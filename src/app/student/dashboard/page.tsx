'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { db, Exam, Submission } from '@/lib/db';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import StudentLayout from '@/components/layout/StudentLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { 
  BookOpen, 
  Calendar, 
  Clock, 
  Trophy, 
  FileSpreadsheet, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';

export default function StudentDashboardPage() {
  const { profile } = useAuth();
  
  const [pendingExams, setPendingExams] = useState<Exam[]>([]);
  const [completedSubmissions, setCompletedSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    if (!profile) return;
    try {
      setLoading(true);
      // Fetch exams matching student class and stream
      const exams = await db.getExams(profile.class_level || undefined, profile.stream);
      // Fetch student submissions
      const subs = await db.getSubmissionsForStudent(profile.id);
      
      const completedExamIds = subs
        .filter(s => s.status === 'submitted' || s.status === 'auto_submitted')
        .map(s => s.exam_id);

      // Separate pending exams from completed ones
      const pending = exams.filter(e => !completedExamIds.includes(e.id));
      setPendingExams(pending);
      setCompletedSubmissions(subs);
    } catch (err) {
      console.error('Error loading dashboard datasets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [profile]);

  if (loading) {
    return (
      <ProtectedRoute>
        <StudentLayout>
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-10 w-10 border-4 border-slate-200 dark:border-slate-800 border-t-blue-500 rounded-full animate-spin" />
            <span className="text-xs font-semibold text-slate-400 select-none animate-pulse">Loading assessments...</span>
          </div>
        </StudentLayout>
      </ProtectedRoute>
    );
  }

  // Quick aggregates
  const totalCompleted = completedSubmissions.filter(s => s.status !== 'in_progress').length;
  const averageScore = totalCompleted > 0
    ? Math.round(completedSubmissions.reduce((acc, c) => acc + c.percentage, 0) / totalCompleted)
    : 0;

  return (
    <ProtectedRoute>
      <StudentLayout>
        <div className="flex flex-col gap-8">
          
          {/* Header Jumbotron */}
          <div className="p-6 md:p-8 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex flex-col gap-1 text-left">
              <h1 className="font-black text-2xl tracking-tight text-slate-900 dark:text-slate-50">
                Welcome back, {profile?.full_name}
              </h1>
              <p className="text-xs text-slate-400 font-semibold">
                You are registered in <span className="text-blue-500 font-bold">Class {profile?.class_level}</span>
                {profile?.stream && ` (${profile.stream === 'medical' ? 'Medical' : 'Non-Medical'} Stream)`}.
              </p>
            </div>

            {/* Quick Metrics Grid */}
            <div className="flex gap-4 self-stretch sm:self-auto select-none">
              <div className="p-4 border border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-950/50 rounded-xl flex-1 sm:flex-initial flex flex-col gap-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Completed</span>
                <span className="font-extrabold text-xl text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <FileSpreadsheet className="h-4.5 w-4.5 text-blue-500" />
                  {totalCompleted}
                </span>
              </div>
              <div className="p-4 border border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-950/50 rounded-xl flex-1 sm:flex-initial flex flex-col gap-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Average Grade</span>
                <span className="font-extrabold text-xl text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <TrendingUp className="h-4.5 w-4.5 text-emerald-500" />
                  {averageScore}%
                </span>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            
            {/* Left: Pending Exams */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              <h2 className="font-black text-lg tracking-tight text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-500" />
                Assigned Physics Exams
              </h2>

              {pendingExams.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {pendingExams.map((exam) => (
                    <Card 
                      key={exam.id}
                      hoverEffect
                      className="flex flex-col gap-4 border border-slate-100 dark:border-slate-900 hover:border-slate-200 dark:hover:border-slate-800 shadow-sm"
                    >
                      <div className="flex justify-between items-start">
                        <Badge variant="primary">{exam.topic}</Badge>
                        <span className="inline-flex items-center text-[10px] font-bold text-slate-400">
                          MCQ ONLY
                        </span>
                      </div>

                      <div className="flex flex-col gap-1">
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm tracking-tight leading-snug line-clamp-1">
                          {exam.title}
                        </h3>
                        <span className="text-[11px] text-slate-400">Subject: Physics</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg border border-slate-50 dark:border-slate-900/50 bg-slate-50/50 dark:bg-slate-950/20 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                          <Clock className="h-3.5 w-3.5 text-blue-500" />
                          {exam.duration_minutes} mins
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                          <Trophy className="h-3.5 w-3.5 text-amber-500" />
                          {exam.total_marks} Marks
                        </div>
                      </div>

                      <Link 
                        href={`/student/exam/${exam.id}`}
                        className="w-full inline-flex items-center justify-center font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 px-4 py-2.5 rounded-lg transition-all duration-200 shadow-xs cursor-pointer"
                      >
                        Start Exam
                        <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                      </Link>
                    </Card>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="All Caught Up!"
                  description="There are currently no active pending Physics exams assigned to your Class/Stream standard. Check back later."
                />
              )}
            </div>

            {/* Right: Completed Exams Quick Feed */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <h2 className="font-black text-lg tracking-tight text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-600 dark:text-amber-500" />
                Recent Results
              </h2>

              {completedSubmissions.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {completedSubmissions.map((sub) => {
                    const isPerfect = sub.percentage >= 90;
                    const isPass = sub.percentage >= 40;
                    return (
                      <Card 
                        key={sub.id}
                        className="p-4 border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 flex justify-between items-center gap-4 hover:shadow-md transition-shadow duration-200"
                      >
                        <div className="flex flex-col gap-1 text-left min-w-0">
                          <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 truncate tracking-tight">
                            {sub.exam_title || 'Physics Exam'}
                          </h4>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(sub.submitted_at || sub.started_at).toLocaleDateString()}
                          </span>
                        </div>
                        
                        {/* Score Indicator */}
                        <div className="flex flex-col items-end shrink-0">
                          <span className={`font-black text-sm select-none ${
                            isPerfect ? 'text-emerald-500' : isPass ? 'text-blue-500' : 'text-red-500'
                          }`}>
                            {sub.percentage}%
                          </span>
                          <Link 
                            href={`/student/result/${sub.id}`}
                            className="text-[10px] text-slate-400 hover:text-blue-500 underline flex items-center gap-0.5 cursor-pointer mt-0.5"
                          >
                            Review Summary
                          </Link>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div className="p-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/20 dark:bg-slate-950/20 text-xs text-slate-400 select-none">
                  No exams completed yet.
                </div>
              )}
            </div>

          </div>

        </div>
      </StudentLayout>
    </ProtectedRoute>
  );
}
