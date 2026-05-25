'use client';

import React, { useEffect, useState } from 'react';
import { db, TopicPerformance, Submission } from '@/lib/db';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import TeacherLayout from '@/components/layout/TeacherLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { BarChart3, AlertCircle, Compass, HelpCircle, GraduationCap, ArrowDownCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';

interface TopicSummary {
  topic: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  accuracy: number;
}

export default function TeacherReportsPage() {
  const [topicSummaries, setTopicSummaries] = useState<TopicSummary[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      try {
        setLoading(true);
        const perf = await db.getAllPerformance();
        const subs = await db.getSubmissionsForTeacher('t1'); // baseline instructor id
        setSubmissions(subs);

        // Group performance arrays by topic name
        const groups: Record<string, { q: number; c: number; w: number }> = {};
        perf.forEach(p => {
          if (!groups[p.topic]) {
            groups[p.topic] = { q: 0, c: 0, w: 0 };
          }
          groups[p.topic].q += p.total_questions;
          groups[p.topic].c += p.correct_count;
          groups[p.topic].w += p.wrong_count;
        });

        const summaries: TopicSummary[] = Object.entries(groups).map(([topic, stats]) => ({
          topic,
          totalQuestions: stats.q,
          correctCount: stats.c,
          wrongCount: stats.w,
          accuracy: stats.q > 0 ? Math.round((stats.c / stats.q) * 100) : 0
        })).sort((a, b) => a.accuracy - b.accuracy); // lowest accuracy first to highlight weaknesses

        setTopicSummaries(summaries);
      } catch (err) {
        console.error('Error loading report stats:', err);
      } finally {
        setLoading(false);
      }
    };
    loadReports();
  }, []);

  if (loading) {
    return (
      <ProtectedRoute>
        <TeacherLayout>
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-10 w-10 border-4 border-slate-200 dark:border-slate-800 border-t-blue-500 rounded-full animate-spin" />
            <span className="text-xs font-semibold text-slate-400 select-none animate-pulse font-mono">Compiling weakness models...</span>
          </div>
        </TeacherLayout>
      </ProtectedRoute>
    );
  }

  // Highlight major topics under 60% class accuracy
  const weakTopics = topicSummaries.filter(t => t.accuracy < 60);

  // Student Risk analysis
  const riskySubmissions = submissions.filter(s => s.percentage < 45 || s.warnings_count >= 2);

  return (
    <ProtectedRoute>
      <TeacherLayout>
        <div className="flex flex-col gap-8 text-left">
          
          {/* Header titles */}
          <div className="flex flex-col gap-1 select-none">
            <h1 className="font-black text-2xl tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-blue-600 dark:text-blue-500" />
              Weakness Analytics & Reports
            </h1>
            <p className="text-xs text-slate-400 font-semibold">
              Trace conceptual student weaknesses, identify weak chapters, and audit students under grading risks.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            
            {/* Left: Recharts class accuracy by topic */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <Card className="border border-slate-100 dark:border-slate-900 shadow-sm p-6 flex flex-col gap-4">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 select-none">
                  Class-Wide MCQ Accuracy Percentage by Physics Topic
                </h3>

                <div className="h-72 w-full text-xs mt-2 select-none">
                  {topicSummaries.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={topicSummaries}
                        layout="vertical"
                        margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.15} />
                        <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={10} tickLine={false} />
                        <YAxis dataKey="topic" type="category" stroke="#64748b" fontSize={10} tickLine={false} width={100} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#020617', 
                            borderColor: '#1e293b', 
                            borderRadius: '8px', 
                            color: '#f8fafc' 
                          }}
                        />
                        <Bar 
                          dataKey="accuracy" 
                          fill="#3b82f6" 
                          radius={[0, 4, 4, 0]}
                          barSize={18}
                        >
                          {topicSummaries.map((entry, index) => {
                            // Red if weak (< 60), blue otherwise
                            const color = entry.accuracy < 60 ? '#ef4444' : '#3b82f6';
                            return <Cell key={`cell-${index}`} fill={color} />;
                          })}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-xs border border-dashed border-slate-200/50 rounded-lg">
                      No student stats completed yet to aggregate topic weaknesses.
                    </div>
                  )}
                </div>
              </Card>

              {/* Risky Roster logs */}
              <div className="flex flex-col gap-4">
                <h2 className="font-extrabold text-base text-slate-800 dark:text-slate-200">
                  Concept Intervention: At-Risk Attempts
                </h2>
                
                {riskySubmissions.length > 0 ? (
                  <div className="grid sm:grid-cols-2 gap-4 select-none">
                    {riskySubmissions.map((sub) => {
                      const scoreFlag = sub.percentage < 45;
                      const infractionFlag = sub.warnings_count >= 2;
                      return (
                        <Card 
                          key={sub.id}
                          className="p-4 border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 flex flex-col gap-2.5 text-left"
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex flex-col">
                              <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{sub.student_name}</span>
                              <span className="text-[9px] text-slate-400 font-mono mt-0.5">{sub.student_email}</span>
                            </div>
                            <span className={`font-black text-xs ${scoreFlag ? 'text-red-500' : 'text-slate-400'}`}>
                              {sub.percentage}% Score
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5 border-t border-slate-50 dark:border-slate-900/50 pt-2 text-[9px] font-bold uppercase select-none">
                            {scoreFlag && <Badge variant="danger">Low Score Alert</Badge>}
                            {infractionFlag && <Badge variant="warning">High Suspicious blur Alert</Badge>}
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/20 dark:bg-slate-950/20 text-xs text-slate-400 select-none">
                    No critical interventions flagged currently.
                  </div>
                )}
              </div>

            </div>

            {/* Right: Weakest Topics list */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2 select-none">
                <AlertCircle className="h-4.5 w-4.5 text-red-500 animate-bounce" />
                Intervention Required Topics
              </h3>

              {weakTopics.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {weakTopics.map((item, index) => (
                    <Card 
                      key={index} 
                      className="p-5 border border-red-100 dark:border-red-950/30 bg-red-500/2 dark:bg-red-950/10 flex flex-col gap-3 text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                          {item.topic}
                        </span>
                        <span className="font-black text-xs text-red-500">
                          {item.accuracy}% Accuracy
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-normal font-semibold">
                        This chapter has logged a class-wide MCQ accuracy average below 60%. Conceptual revision or a remedial practice worksheet is recommended.
                      </p>

                      <div className="flex items-center justify-between border-t border-slate-200/20 dark:border-slate-800/40 pt-3 text-[10px] text-slate-400 font-bold uppercase select-none">
                        <span className="flex items-center gap-1"><GraduationCap className="h-4 w-4" /> {item.correctCount} Matches</span>
                        <span className="flex items-center gap-1"><ArrowDownCircle className="h-4 w-4" /> {item.wrongCount} Misses</span>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-6 border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 text-center text-xs text-slate-400 select-none">
                  Excellent! Class-wide accuracy for all Physics topics is sitting at or above 60%. No critical interventions required.
                </Card>
              )}
            </div>

          </div>

        </div>
      </TeacherLayout>
    </ProtectedRoute>
  );
}
