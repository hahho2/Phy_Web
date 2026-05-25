'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { db, Exam, Submission, Profile } from '@/lib/db';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import TeacherLayout from '@/components/layout/TeacherLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { formatDate } from '@/lib/utils';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  FileCheck, 
  AlertTriangle,
  TrendingUp,
  Plus,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export default function TeacherDashboardPage() {
  const { profile } = useAuth();
  
  const [exams, setExams] = useState<Exam[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [students, setStudents] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeacherData = async () => {
      if (!profile) return;
      try {
        setLoading(true);
        // Fetch all exams (teachers see all)
        const ex = await db.getExams();
        // Fetch all submissions for exams created by this teacher
        const subs = await db.getSubmissionsForTeacher(profile.id);
        // Fetch student roster
        const stds = await db.getAllStudents();

        setExams(ex);
        setSubmissions(subs);
        setStudents(stds);
      } catch (err) {
        console.error('Error fetching teacher dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeacherData();
  }, [profile]);

  if (loading) {
    return (
      <ProtectedRoute>
        <TeacherLayout>
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-10 w-10 border-4 border-slate-200 dark:border-slate-800 border-t-blue-500 rounded-full animate-spin" />
            <span className="text-xs font-semibold text-slate-400 select-none animate-pulse font-mono">Analyzing workspace statistics...</span>
          </div>
        </TeacherLayout>
      </ProtectedRoute>
    );
  }

  // Visual highlights
  const totalExams = exams.length;
  const totalSubmissions = submissions.length;
  const totalStudents = students.length;
  const totalWarnings = submissions.reduce((acc, current) => acc + current.warnings_count, 0);

  // Group average percentage scores per exam
  const examAverages = exams.map(e => {
    const examSubs = submissions.filter(s => s.exam_id === e.id);
    const avg = examSubs.length > 0 
      ? Math.round(examSubs.reduce((acc, c) => acc + c.percentage, 0) / examSubs.length)
      : 0;
    return {
      title: e.title.length > 12 ? e.title.substr(0, 12) + '...' : e.title,
      average: avg
    };
  }).filter(e => e.average > 0);

  const recentSubmissions = submissions.slice(0, 4);

  return (
    <ProtectedRoute>
      <TeacherLayout>
        <div className="flex flex-col gap-8">
          
          {/* Header Title */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left">
            <div className="flex flex-col gap-1">
              <h1 className="font-black text-2xl tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <LayoutDashboard className="h-6 w-6 text-blue-600 dark:text-blue-500 animate-spin-slow" />
                Instructor Dashboard Overview
              </h1>
              <p className="text-xs text-slate-400 font-semibold">
                Manage syllabus exams, monitor student cheating logs, and trace performance vectors.
              </p>
            </div>
            
            <Link 
              href="/teacher/exams/create"
              className="inline-flex items-center justify-center font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-all duration-200 shadow-sm cursor-pointer select-none"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Build Physics Exam
            </Link>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 select-none">
            
            {/* Active Exams Card */}
            <Card className="p-5 border border-slate-100 dark:border-slate-900 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1 text-left">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Physics Exams</span>
                <span className="font-extrabold text-2xl text-slate-800 dark:text-slate-200">{totalExams}</span>
              </div>
              <div className="p-3 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-full border border-blue-100 dark:border-blue-900/20">
                <BookOpen className="h-5 w-5" />
              </div>
            </Card>

            {/* Enrolled Students Card */}
            <Card className="p-5 border border-slate-100 dark:border-slate-900 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1 text-left">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Physics Students</span>
                <span className="font-extrabold text-2xl text-slate-800 dark:text-slate-200">{totalStudents}</span>
              </div>
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-full border border-indigo-100 dark:border-indigo-900/20">
                <Users className="h-5 w-5" />
              </div>
            </Card>

            {/* Submissions received */}
            <Card className="p-5 border border-slate-100 dark:border-slate-900 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1 text-left">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Submissions</span>
                <span className="font-extrabold text-2xl text-slate-800 dark:text-slate-200">{totalSubmissions}</span>
              </div>
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900/20">
                <FileCheck className="h-5 w-5" />
              </div>
            </Card>

            {/* Cheating Alerts warnings logged */}
            <Card className="p-5 border border-slate-100 dark:border-slate-900 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1 text-left">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Infractions Log</span>
                <span className="font-extrabold text-2xl text-slate-800 dark:text-slate-200">{totalWarnings}</span>
              </div>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 rounded-full border border-amber-100 dark:border-amber-900/20">
                <AlertTriangle className="h-5 w-5 animate-pulse" />
              </div>
            </Card>

          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            
            {/* Left: Progression Average Chart */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              <Card className="border border-slate-100 dark:border-slate-900 shadow-sm flex flex-col gap-4 text-left">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2 select-none">
                  <TrendingUp className="h-4.5 w-4.5 text-blue-500" />
                  Average Class Score Performance by Exam
                </h3>

                <div className="h-64 w-full text-xs mt-2 select-none">
                  {examAverages.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={examAverages}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.15} />
                        <XAxis dataKey="title" stroke="#64748b" fontSize={10} tickLine={false} />
                        <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} tickLine={false} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#020617', 
                            borderColor: '#1e293b', 
                            borderRadius: '8px', 
                            color: '#f8fafc' 
                          }}
                        />
                        <Bar 
                          dataKey="average" 
                          fill="#2563eb" 
                          radius={[4, 4, 0, 0]}
                          barSize={32}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-xs select-none border border-dashed border-slate-200/50 rounded-lg">
                      No student submission scores logged yet to compute class performance averages.
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {/* Right: Recent Submissions logs */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <div className="flex justify-between items-center text-xs select-none">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  Recent Submissions
                </h3>
                <Link 
                  href="/teacher/submissions" 
                  className="text-slate-400 hover:text-blue-500 underline flex items-center gap-0.5 cursor-pointer font-semibold"
                >
                  View All
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {recentSubmissions.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {recentSubmissions.map((sub) => (
                    <Card 
                      key={sub.id}
                      className="p-4 border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 flex flex-col gap-2 hover:shadow-md transition-shadow duration-200 text-left"
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-extrabold text-xs text-slate-800 dark:text-slate-200 truncate max-w-[160px]">
                          {sub.student_name}
                        </span>
                        <span className="font-black text-xs text-blue-500 select-none">
                          {sub.percentage}%
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold border-t border-slate-50 dark:border-slate-900/50 pt-2 select-none">
                        <span>{sub.exam_title}</span>
                        <span>{formatDate(sub.submitted_at).split(',')[0]}</span>
                      </div>

                      {sub.warnings_count > 0 && (
                        <div className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-500 uppercase mt-0.5 select-none animate-pulse">
                          <AlertTriangle className="h-3 w-3" />
                          {sub.warnings_count} focus infractions logged
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/20 dark:bg-slate-950/20 text-xs text-slate-400 select-none">
                  No submissions completed yet.
                </div>
              )}
            </div>

          </div>

        </div>
      </TeacherLayout>
    </ProtectedRoute>
  );
}
