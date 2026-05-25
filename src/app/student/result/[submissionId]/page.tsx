'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { db, Submission, SubmissionAnswer } from '@/lib/db';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import StudentLayout from '@/components/layout/StudentLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { formatDate } from '@/lib/utils';
import { 
  Trophy, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  ArrowLeft,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';

interface ResultPageProps {
  params: Promise<{ submissionId: string }>;
}

export default function StudentResultPage({ params }: ResultPageProps) {
  const { submissionId } = use(params);
  const router = useRouter();
  
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [answers, setAnswers] = useState<SubmissionAnswer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        const data = await db.getSubmissionById(submissionId);
        if (!data) {
          alert('Error: Submission not found.');
          router.push('/student/dashboard');
          return;
        }
        setSubmission(data.submission);
        setAnswers(data.answers);
      } catch (err) {
        console.error('Error fetching results:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [submissionId, router]);

  if (loading) {
    return (
      <ProtectedRoute>
        <StudentLayout>
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-10 w-10 border-4 border-slate-200 dark:border-slate-800 border-t-blue-500 rounded-full animate-spin" />
            <span className="text-xs font-semibold text-slate-400 select-none animate-pulse">Calculating score parameters...</span>
          </div>
        </StudentLayout>
      </ProtectedRoute>
    );
  }

  if (!submission) return null;

  // Question tally metrics
  const correctCount = answers.filter(a => a.answer_status === 'correct').length;
  const wrongCount = answers.filter(a => a.answer_status === 'wrong').length;
  const unansweredCount = answers.filter(a => a.answer_status === 'not_answered').length;

  const isPerfect = submission.percentage >= 90;
  const isPass = submission.percentage >= 40;

  return (
    <ProtectedRoute>
      <StudentLayout>
        <div className="max-w-4xl mx-auto flex flex-col gap-8 text-left">
          
          {/* Back trigger */}
          <div className="self-start">
            <Link 
              href="/student/dashboard"
              className="inline-flex items-center text-xs font-bold text-slate-400 hover:text-slate-900 dark:hover:text-slate-50 transition-colors gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to Assigned Exams
            </Link>
          </div>

          {/* Submission scoring metrics jumbotron */}
          <Card className="p-6 sm:p-8 border border-slate-100 dark:border-slate-900 shadow-md flex flex-col gap-6 select-none bg-radial dark:from-slate-950 dark:to-slate-950">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 dark:border-slate-900 pb-5 gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-500 uppercase tracking-widest leading-none">Assessment Summary</span>
                <h1 className="font-black text-xl sm:text-2xl tracking-tight text-slate-900 dark:text-slate-50 mt-1">
                  {submission.exam_title}
                </h1>
                <span className="text-[11px] text-slate-400 font-semibold mt-0.5">
                  Completed on {formatDate(submission.submitted_at)} • Topic: {submission.topic}
                </span>
              </div>

              {/* Warnings indicators */}
              {submission.warnings_count > 0 && (
                <Badge variant="warning" className="flex items-center gap-1 font-bold">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {submission.warnings_count} Infractions logged
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
              {/* Score percentage dial */}
              <div className="p-4 border border-slate-50 dark:border-slate-900/60 bg-slate-50/50 dark:bg-slate-950/40 rounded-xl flex flex-col gap-0.5 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Final Grade</span>
                <span className={`font-black text-3xl select-none ${
                  isPerfect ? 'text-emerald-500' : isPass ? 'text-blue-500' : 'text-red-500'
                }`}>
                  {submission.percentage}%
                </span>
              </div>

              {/* Correct answers count */}
              <div className="p-4 border border-slate-50 dark:border-slate-900/60 bg-slate-50/50 dark:bg-slate-950/40 rounded-xl flex items-center justify-center gap-3">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900/20">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Correct</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200 text-lg">{correctCount} MCQs</span>
                </div>
              </div>

              {/* Wrong answers count */}
              <div className="p-4 border border-slate-50 dark:border-slate-900/60 bg-slate-50/50 dark:bg-slate-950/40 rounded-xl flex items-center justify-center gap-3">
                <div className="p-2 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 rounded-full border border-red-100 dark:border-red-900/20">
                  <XCircle className="h-5 w-5" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Incorrect</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200 text-lg">{wrongCount} MCQs</span>
                </div>
              </div>

              {/* Unanswered count */}
              <div className="p-4 border border-slate-50 dark:border-slate-900/60 bg-slate-50/50 dark:bg-slate-950/40 rounded-xl flex items-center justify-center gap-3">
                <div className="p-2 bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 rounded-full border border-slate-200/20">
                  <HelpCircle className="h-5 w-5" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Unanswered</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200 text-lg">{unansweredCount} MCQs</span>
                </div>
              </div>
            </div>

          </Card>

          {/* Detailed Question Review List */}
          <div className="flex flex-col gap-6">
            <h2 className="font-black text-lg tracking-tight text-slate-800 dark:text-slate-200 flex items-center gap-2 select-none">
              <FileSpreadsheet className="h-5 w-5 text-blue-600 dark:text-blue-500" />
              Detailed MCQ Answers & Explanations Review
            </h2>

            <div className="flex flex-col gap-6">
              {answers.map((ans, index) => {
                const isCorrect = ans.answer_status === 'correct';
                const isWrong = ans.answer_status === 'wrong';
                const isUnanswered = ans.answer_status === 'not_answered';

                return (
                  <Card 
                    key={ans.id}
                    className={`border p-6 flex flex-col gap-4 text-left
                      ${isCorrect 
                        ? 'border-emerald-100 dark:border-emerald-950/40 bg-emerald-500/2 dark:bg-emerald-950/10' 
                        : isWrong 
                        ? 'border-red-100 dark:border-red-950/40 bg-red-500/2 dark:bg-red-950/10' 
                        : 'border-slate-100 dark:border-slate-900 bg-slate-50/30'
                      }
                    `}
                  >
                    {/* Badge and Marks row */}
                    <div className="flex justify-between items-center select-none text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-500">MCQ Question {index + 1}</span>
                        {isCorrect && <Badge variant="success">Correct Match</Badge>}
                        {isWrong && <Badge variant="danger">Incorrect Choice</Badge>}
                        {isUnanswered && <Badge variant="secondary">Unanswered</Badge>}
                      </div>
                      <span className="font-semibold text-slate-500">
                        {ans.marks_obtained} / {isCorrect ? ans.marks_obtained : 'N/A'} Marks
                      </span>
                    </div>

                    {/* Question description */}
                    <p className="font-extrabold text-slate-800 dark:text-slate-100 text-sm leading-relaxed sm:text-base select-none">
                      {ans.question_text}
                    </p>

                    {/* Options status grid */}
                    <div className="grid sm:grid-cols-2 gap-2.5 mt-1 select-none text-xs">
                      {ans.options?.map((option, idx) => {
                        const isStudentChoice = ans.selected_answer === option;
                        const isCorrectChoice = ans.correct_answer === option;

                        return (
                          <div
                            key={idx}
                            className={`p-3 rounded-lg border flex items-center gap-3 font-semibold
                              ${isCorrectChoice
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 text-emerald-700 dark:text-emerald-400'
                                : isStudentChoice && isWrong
                                ? 'bg-red-50 dark:bg-red-950/30 border-red-500 text-red-700 dark:text-red-400'
                                : 'border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-500'
                              }
                            `}
                          >
                            <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center shrink-0 font-bold font-mono text-[9px]
                              ${isCorrectChoice
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : isStudentChoice && isWrong
                                ? 'bg-red-500 border-red-500 text-white'
                                : 'border-slate-300 dark:border-slate-700 text-slate-400'
                              }
                            `}>
                              {String.fromCharCode(65 + idx)}
                            </div>
                            <span className="truncate">{option}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Answer explanation details */}
                    {ans.explanation && (
                      <div className="mt-2 p-4 rounded-xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 text-xs text-slate-500 dark:text-slate-400 flex flex-col gap-1.5 leading-relaxed">
                        <span className="font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[9px] select-none">
                          Scientific Explanation & Breakdown:
                        </span>
                        <p>{ans.explanation}</p>
                      </div>
                    )}

                  </Card>
                );
              })}
            </div>
          </div>

        </div>
      </StudentLayout>
    </ProtectedRoute>
  );
}
