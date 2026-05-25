'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { db, Submission, TopicPerformance } from '@/lib/db';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { DataTable } from '@/components/common/DataTable';
import StudentLayout from '@/components/layout/StudentLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { formatDate } from '@/lib/utils';
import { 
  History, 
  TrendingUp, 
  AlertTriangle, 
  Award,
  ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export default function StudentHistoryPage() {
  const { profile } = useAuth();
  
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [topicPerformance, setTopicPerformance] = useState<TopicPerformance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!profile) return;
      try {
        setLoading(true);
        const subs = await db.getSubmissionsForStudent(profile.id);
        const perf = await db.getStudentTopicPerformance(profile.id);
        
        // Filter out in-progress submissions
        setSubmissions(subs.filter(s => s.status !== 'in_progress'));
        setTopicPerformance(perf);
      } catch (err) {
        console.error('Error fetching history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [profile]);

  if (loading) {
    return (
      <ProtectedRoute>
        <StudentLayout>
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-10 w-10 border-4 border-slate-200 dark:border-slate-800 border-t-blue-500 rounded-full animate-spin" />
            <span className="text-xs font-semibold text-slate-400 select-none animate-pulse">Loading grades and progression...</span>
          </div>
        </StudentLayout>
      </ProtectedRoute>
    );
  }

  // Visual Progression Chart Data
  const chartData = [...submissions]
    .reverse() // chronological order
    .map((s, idx) => ({
      name: `Ex ${idx + 1}`,
      percentage: s.percentage,
      title: s.exam_title || 'Exam'
    }));

  const columns = [
    {
      header: 'Exam Title',
      accessor: (row: Submission) => (
        <span className="font-extrabold text-slate-800 dark:text-slate-100 block max-w-xs truncate">
          {row.exam_title}
        </span>
      ),
      filterKey: 'exam_title' as keyof Submission
    },
    {
      header: 'Topic',
      accessor: (row: Submission) => <Badge variant="secondary">{row.topic || 'Physics'}</Badge>,
      filterKey: 'topic' as keyof Submission
    },
    {
      header: 'Submitted At',
      accessor: (row: Submission) => (
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {formatDate(row.submitted_at)}
        </span>
      )
    },
    {
      header: 'Infractions',
      accessor: (row: Submission) => (
        <span className={`inline-flex items-center gap-1 font-semibold text-xs ${
          row.warnings_count > 0 ? 'text-amber-500 font-bold' : 'text-slate-400'
        }`}>
          <AlertTriangle className={`h-3.5 w-3.5 ${row.warnings_count > 0 ? 'inline' : 'hidden'}`} />
          {row.warnings_count} {row.warnings_count === 1 ? 'warning' : 'warnings'}
        </span>
      )
    },
    {
      header: 'Grade Score',
      accessor: (row: Submission) => {
        const isPerfect = row.percentage >= 90;
        const isPass = row.percentage >= 40;
        return (
          <span className={`font-black text-sm select-none ${
            isPerfect ? 'text-emerald-500' : isPass ? 'text-blue-500' : 'text-red-500'
          }`}>
            {row.percentage}%
          </span>
        );
      }
    },
    {
      header: 'Analysis',
      accessor: (row: Submission) => (
        <Link 
          href={`/student/result/${row.id}`}
          className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-500 flex items-center gap-0.5 group cursor-pointer"
        >
          Detailed Review
          <ChevronRight className="h-3.5 w-3.5 transform group-hover:translate-x-0.5 transition-transform" />
        </Link>
      )
    }
  ];

  return (
    <ProtectedRoute>
      <StudentLayout>
        <div className="flex flex-col gap-8">
          
          {/* Main title */}
          <div className="flex flex-col gap-1 text-left">
            <h1 className="font-black text-2xl tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <History className="h-6 w-6 text-blue-600 dark:text-blue-500 animate-spin-slow" />
              History & Analytics
            </h1>
            <p className="text-xs text-slate-400 font-semibold">
              Track your scores, verify grading summaries, and see accuracy trends.
            </p>
          </div>

          {/* Analytics Graphs row */}
          {submissions.length > 0 && (
            <div className="grid md:grid-cols-12 gap-8">
              
              {/* Score progression chart */}
              <Card className="md:col-span-8 flex flex-col gap-4 border border-slate-100 dark:border-slate-900 shadow-xs">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2 select-none">
                  <TrendingUp className="h-4.5 w-4.5 text-blue-500" />
                  Physics Exam Grade Growth Curve
                </h3>

                <div className="h-64 w-full text-xs">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart 
                      data={chartData} 
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorPercentage" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.15} />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                      <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#020617', 
                          borderColor: '#1e293b', 
                          borderRadius: '8px', 
                          color: '#f8fafc' 
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="percentage" 
                        stroke="#2563eb" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorPercentage)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Topic performance scoreboard */}
              <Card className="md:col-span-4 flex flex-col gap-4 border border-slate-100 dark:border-slate-900 shadow-xs">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2 select-none">
                  <Award className="h-4.5 w-4.5 text-amber-500" />
                  Topic Mastery Scorecard
                </h3>

                {topicPerformance.length > 0 ? (
                  <div className="flex flex-col gap-4 overflow-y-auto max-h-64">
                    {topicPerformance.map((item, index) => (
                      <div key={index} className="flex flex-col gap-1 text-left select-none">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {item.topic}
                          </span>
                          <span className={`font-bold ${
                            item.accuracy_percentage >= 80 ? 'text-emerald-500' : item.accuracy_percentage >= 50 ? 'text-blue-500' : 'text-red-500'
                          }`}>
                            {item.accuracy_percentage}% Accuracy
                          </span>
                        </div>
                        {/* Progress Bar */}
                        <div className="w-full bg-slate-100 dark:bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-200/20">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              item.accuracy_percentage >= 80 ? 'bg-emerald-500' : item.accuracy_percentage >= 50 ? 'bg-blue-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${item.accuracy_percentage}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500">
                          Based on {item.total_questions} seeded exam questions answered
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-400 text-xs select-none">
                    No topic analytics recorded yet.
                  </div>
                )}
              </Card>

            </div>
          )}

          {/* Submissions Roster */}
          <div className="flex flex-col gap-4">
            <h2 className="font-extrabold text-lg text-slate-800 dark:text-slate-200 text-left">
              Grades Log & Exam Roster
            </h2>
            <DataTable
              columns={columns}
              data={submissions}
              searchPlaceholder="Search exams by title..."
              pageSize={5}
            />
          </div>

        </div>
      </StudentLayout>
    </ProtectedRoute>
  );
}
