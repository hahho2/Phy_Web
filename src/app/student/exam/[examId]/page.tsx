'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { db, Exam, Question, Submission } from '@/lib/db';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { formatTime } from '@/lib/utils';
import { 
  ShieldAlert, 
  Clock, 
  AlertOctagon, 
  Save, 
  Loader2, 
  CheckCircle,
  HelpCircle
} from 'lucide-react';

interface ExamPageProps {
  params: Promise<{ examId: string }>;
}

export default function StudentExamPage({ params }: ExamPageProps) {
  const { examId } = use(params);
  const { profile } = useAuth();
  const router = useRouter();

  // Core Exam Datasets
  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);

  // Exam States
  const [hasStarted, setHasStarted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0); // seconds
  const [answers, setAnswers] = useState<Record<string, string>>({}); // { questionId: selectedOption }
  const [savingStates, setSavingStates] = useState<Record<string, 'idle' | 'saving' | 'saved'>>({});
  
  // Security States
  const [warningsCount, setWarningsCount] = useState(0);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load Exam and Setup
  useEffect(() => {
    const loadExam = async () => {
      try {
        setLoading(true);
        const ex = await db.getExamById(examId);
        if (!ex) {
          alert('Error: Exam not found.');
          router.push('/student/dashboard');
          return;
        }
        setExam(ex);
        setQuestions(ex.questions || []);
        setTimeLeft(ex.duration_minutes * 60);

        // Load cached answers from localStorage backup if they exist
        if (typeof window !== 'undefined') {
          const cached = localStorage.getItem(`phy_cache_ans_${examId}`);
          if (cached) {
            setAnswers(JSON.parse(cached));
          }
        }
      } catch (err) {
        console.error('Error fetching exam:', err);
      } finally {
        setLoading(false);
      }
    };
    loadExam();
  }, [examId, router]);

  // Exam Timer Countdown Loop
  useEffect(() => {
    if (!hasStarted || timeLeft <= 0 || isSubmitting) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          triggerAutoSubmit('Time has run out! Submitting exam.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [hasStarted, timeLeft, isSubmitting]);

  // Anti-Cheating Event Listeners (Tab Switches, Minimize, Blurs)
  useEffect(() => {
    if (!hasStarted || isSubmitting) return;

    // Acknowledge that client-side HTML5 APIs are sandboxed and cannot fully prevent dedicated hardware cheats, 
    // but they act as a strong deterrent for school environments.
    
    // 1. Monitor Tab Switching via Visibility API
    const handleVisibilityChange = async () => {
      if (document.hidden) {
        await logCheatingInfraction('tab_switch', 'Student switched browser tabs or minimized the window.');
      }
    };

    // 2. Monitor Browser Window Blur Focus Lost
    const handleWindowBlur = async () => {
      await logCheatingInfraction('window_blur', 'Student browser window lost focus.');
    };

    // 3. Monitor Fullscreen Exits
    const handleFullscreenChange = async () => {
      if (!document.fullscreenElement && hasStarted && !isSubmitting) {
        await logCheatingInfraction('fullscreen_exit', 'Student exited secure full-screen assessment window.');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [hasStarted, isSubmitting, warningsCount]);

  // Log Cheating warnings
  const logCheatingInfraction = async (type: 'tab_switch' | 'fullscreen_exit' | 'window_blur', message: string) => {
    if (!submission || !profile || isSubmitting) return;
    
    try {
      // Log in database
      const nextCount = await db.logWarning(
        submission.id,
        profile.id,
        examId,
        type,
        message
      );

      setWarningsCount(nextCount);
      setWarningMessage(message);
      setShowWarningModal(true);

      // Lock-out threshold exceeded: Auto-Submit instantly at 3 warnings
      if (nextCount >= 3) {
        setShowWarningModal(false);
        triggerAutoSubmit('Cheating threshold exceeded: 3 focus infractions logged. Auto-submitting.');
      }
    } catch (err) {
      console.error('Error logging warning infractions:', err);
    }
  };

  // Launch Secure Fullscreen Exam
  const startSecureExam = async () => {
    if (!profile) return;
    try {
      // Trigger HTML5 Fullscreen API (must be user-gesture based)
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }

      // Initialize the attempt submission row in DB
      const sub = await db.startSubmission(examId, profile.id);
      setSubmission(sub);
      setHasStarted(true);
      setWarningsCount(0);
    } catch (err) {
      alert('Security Exception: You must authorize secure full-screen mode to begin this Physics exam.');
      console.error(err);
    }
  };

  // Save student's MCQ option choice in background
  const handleSelectOption = async (questionId: string, option: string) => {
    if (!submission || !profile || isSubmitting) return;

    // Update state & cache backup
    const newAnswers = { ...answers, [questionId]: option };
    setAnswers(newAnswers);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`phy_cache_ans_${examId}`, JSON.stringify(newAnswers));
    }

    // Trigger backend save
    setSavingStates((prev) => ({ ...prev, [questionId]: 'saving' }));
    try {
      // Standard MCQ checks: we record chosen option and time spent
      await db.saveAnswer(
        submission.id,
        questionId,
        examId,
        profile.id,
        option,
        1 // incremental time log
      );
      setSavingStates((prev) => ({ ...prev, [questionId]: 'saved' }));
    } catch (err) {
      console.error('Error auto-saving answer:', err);
      setSavingStates((prev) => ({ ...prev, [questionId]: 'idle' }));
    }
  };

  // Manual submit action
  const handleManualSubmit = () => {
    const totalQuestions = questions.length;
    const answeredCount = Object.keys(answers).length;
    const confirmMsg = `Are you sure you want to hand in your exam? You have answered ${answeredCount} of ${totalQuestions} questions.`;
    
    if (window.confirm(confirmMsg)) {
      finalizeExam(false);
    }
  };

  // Automated submit trigger (timers or warning limits)
  const triggerAutoSubmit = (reason: string) => {
    alert(`SECURITY ACTION: ${reason}`);
    finalizeExam(true);
  };

  // Finalize Submission and Exit Fullscreen
  const finalizeExam = async (autoSubmitted = false) => {
    if (!submission || isSubmitting) return;
    
    try {
      setIsSubmitting(true);
      setLoading(true);

      // Disable Fullscreen
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }

      // Grade results instantly via DB triggers
      const finalized = await db.submitExam(submission.id, autoSubmitted);

      // Clean local cache backups
      if (typeof window !== 'undefined') {
        localStorage.removeItem(`phy_cache_ans_${examId}`);
      }

      // Forward to visual results page
      router.push(`/student/result/${submission.id}`);
    } catch (err) {
      console.error('Error submitting exam:', err);
      alert('Network warning: Attempting submission recovery.');
      setIsSubmitting(false);
      setLoading(false);
    }
  };

  if (loading && !hasStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
          <span className="text-xs font-semibold text-slate-400 select-none animate-pulse">
            Configuring secure testing room...
          </span>
        </div>
      </div>
    );
  }

  // Visual Gatekeeper screen
  if (!hasStarted) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 transition-colors">
          <Card className="max-w-md w-full p-8 border border-slate-200 dark:border-slate-800 flex flex-col gap-6 shadow-xl text-center">
            <div className="mx-auto p-3.5 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-500 rounded-full border border-blue-100 dark:border-blue-900/30 select-none">
              <ShieldAlert className="h-8 w-8 animate-pulse" />
            </div>

            <div className="flex flex-col gap-1.5">
              <h1 className="font-black text-xl tracking-tight text-slate-800 dark:text-slate-100">
                Secure Exam Portal
              </h1>
              <p className="text-xs text-slate-400 font-bold uppercase">
                {exam?.title}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-950/20 text-left flex flex-col gap-2.5 text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
              <p className="font-extrabold text-slate-800 dark:text-slate-200">Please read the secure instructions carefully:</p>
              <ul className="list-disc pl-5 flex flex-col gap-1.5">
                <li>This exam is strictly <span className="text-blue-500 font-bold">MCQ (Multiple Choice)</span>.</li>
                <li>The exam must be taken in <span className="font-bold text-slate-700 dark:text-slate-300">Fullscreen Mode</span>.</li>
                <li>Exiting Fullscreen, switching browser tabs, or losing window focus will log a **Suspicious Infraction** in the database.</li>
                <li>After <span className="text-red-500 font-bold">3 Infractions</span>, your exam will be automatically submitted immediately.</li>
                <li>Do not click back, refresh, or close this window once the exam starts.</li>
              </ul>
            </div>

            <div className="flex items-center justify-center gap-6 text-xs text-slate-400 border-t border-slate-100 dark:border-slate-900 pt-4 select-none">
              <span className="flex items-center gap-1"><Clock className="h-4 w-4 text-blue-500" /> {exam?.duration_minutes} Minutes</span>
              <span className="flex items-center gap-1"><HelpCircle className="h-4 w-4 text-amber-500" /> {questions.length} MCQs</span>
            </div>

            <Button
              onClick={startSecureExam}
              className="w-full font-bold text-sm h-11 cursor-pointer"
            >
              Enter Secure Exam Mode
            </Button>
          </Card>
        </div>
      </ProtectedRoute>
    );
  }

  // Active secure screen (Zero distractions layouts)
  const currentQuestion = questions[activeQuestionIdx];
  const answeredCount = Object.keys(answers).length;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors selection:bg-blue-500/20">
        
        {/* Secure distraction-free Header */}
        <header className="h-16 border-b border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 px-6 flex items-center justify-between sticky top-0 z-30 select-none">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-0.5 rounded bg-blue-500 text-white font-extrabold text-[10px] uppercase tracking-wide">
              Secure Assessment
            </span>
            <h1 className="font-black text-slate-800 dark:text-slate-100 text-sm tracking-tight hidden sm:inline-block max-w-sm truncate">
              {exam?.title}
            </h1>
          </div>

          {/* Secure timer display */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 p-2 px-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 font-mono text-sm font-bold text-blue-600 dark:text-blue-400">
              <Clock className="h-4.5 w-4.5 animate-pulse text-blue-500" />
              {formatTime(timeLeft)}
            </div>

            <div className="flex items-center gap-1.5 p-2 px-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 text-xs font-bold text-red-600 dark:text-red-400">
              <AlertOctagon className="h-4.5 w-4.5 animate-bounce" />
              Warnings: {warningsCount}/3
            </div>

            <Button
              variant="danger"
              size="sm"
              onClick={handleManualSubmit}
              className="font-bold text-xs h-9 cursor-pointer"
            >
              Hand In
            </Button>
          </div>
        </header>

        {/* Workspace body */}
        <div className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 grid md:grid-cols-12 gap-8 items-start">
          
          {/* Grid Left: Active MCQ Question Card */}
          <div className="md:col-span-8 flex flex-col gap-6">
            <Card className="border border-slate-100 dark:border-slate-900 shadow-md p-6 sm:p-8">
              
              {/* Question metadata header */}
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-900 pb-4 mb-6 select-none">
                <span className="font-extrabold text-sm text-slate-500 dark:text-slate-400">
                  Question {activeQuestionIdx + 1} of {questions.length}
                </span>
                
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase border border-slate-200/20">
                    {currentQuestion?.difficulty}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">
                    [{currentQuestion?.marks} Marks]
                  </span>
                  
                  {/* Dynamic auto-saving visual feedback */}
                  {savingStates[currentQuestion?.id] === 'saving' && (
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Loader2 className="h-3 w-3 animate-spin" /> Saving
                    </span>
                  )}
                  {savingStates[currentQuestion?.id] === 'saved' && (
                    <span className="text-[10px] text-emerald-500 flex items-center gap-1 font-bold">
                      <CheckCircle className="h-3 w-3" /> Auto-saved
                    </span>
                  )}
                </div>
              </div>

              {/* Question content */}
              <div className="flex flex-col gap-6 text-left">
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base sm:text-lg leading-relaxed select-none">
                  {currentQuestion?.question_text}
                </h3>

                {/* Option list choices */}
                <div className="flex flex-col gap-3 mt-2 select-none">
                  {currentQuestion?.options.map((option, idx) => {
                    const isSelected = answers[currentQuestion.id] === option;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectOption(currentQuestion.id, option)}
                        className={`text-left p-4 rounded-xl border text-sm font-semibold transition-all duration-200 flex items-center gap-3 cursor-pointer outline-none
                          ${isSelected 
                            ? 'bg-blue-50 dark:bg-blue-950/20 border-blue-600 dark:border-blue-500 text-blue-600 dark:text-blue-400 shadow-sm' 
                            : 'border-slate-100 dark:border-slate-900 hover:border-slate-200 dark:hover:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-950/20 text-slate-700 dark:text-slate-300'
                          }
                        `}
                      >
                        <div className={`h-5 w-5 rounded-full border flex items-center justify-center shrink-0 text-xs font-bold font-mono transition-colors
                          ${isSelected 
                            ? 'bg-blue-600 border-blue-600 text-white' 
                            : 'border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-600'
                          }
                        `}>
                          {String.fromCharCode(65 + idx)}
                        </div>
                        <span className="leading-snug">{option}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

            </Card>

            {/* Next/Prev Navigation Buttons */}
            <div className="flex justify-between items-center select-none">
              <Button
                variant="secondary"
                disabled={activeQuestionIdx === 0}
                onClick={() => setActiveQuestionIdx((prev) => prev - 1)}
                className="font-bold text-xs h-10 px-5 cursor-pointer"
              >
                Previous Question
              </Button>
              <Button
                disabled={activeQuestionIdx === questions.length - 1}
                onClick={() => setActiveQuestionIdx((prev) => prev + 1)}
                className="font-bold text-xs h-10 px-5 cursor-pointer"
              >
                Next Question
              </Button>
            </div>
          </div>

          {/* Grid Right: MCQ Questions Navigation Map */}
          <div className="md:col-span-4 flex flex-col gap-6 select-none">
            <Card className="border border-slate-100 dark:border-slate-900 shadow-sm p-4 sm:p-6 flex flex-col gap-4 text-left">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                Exam Navigation Grid
              </h3>
              <p className="text-[10px] text-slate-400 leading-normal">
                Click any cell index below to instantly navigate directly to that MCQ question card.
              </p>

              {/* Index Grid Mapping */}
              <div className="grid grid-cols-5 gap-2 mt-2">
                {questions.map((q, idx) => {
                  const isCurrent = idx === activeQuestionIdx;
                  const isAnswered = answers[q.id] !== undefined && answers[q.id] !== '';
                  return (
                    <button
                      key={q.id}
                      onClick={() => setActiveQuestionIdx(idx)}
                      className={`h-9 rounded-lg border text-xs font-bold flex items-center justify-center transition-all cursor-pointer outline-none
                        ${isCurrent 
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs' 
                          : isAnswered 
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/30' 
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
                        }
                      `}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Info Legends */}
              <div className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-900 pt-4 text-[10px] text-slate-400 font-semibold select-none">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded bg-blue-600" /> Active Question</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded bg-emerald-500/20 border border-emerald-500/30" /> Answered MCQ</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded bg-slate-200 dark:bg-slate-800" /> Unanswered MCQ</span>
              </div>
            </Card>
          </div>

        </div>

        {/* Infraction Security Warnings Dialog */}
        <Modal
          isOpen={showWarningModal}
          onClose={() => setShowWarningModal(false)}
          title="Security Infraction Alert"
          size="sm"
          footer={
            <Button 
              onClick={() => setShowWarningModal(false)}
              className="font-bold text-xs cursor-pointer"
            >
              I Understand & Acknowledge
            </Button>
          }
        >
          <div className="flex flex-col gap-4 text-center py-2 select-none">
            <div className="mx-auto p-3 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 rounded-full border border-red-100 dark:border-red-900/20 select-none">
              <ShieldAlert className="h-8 w-8 animate-bounce" />
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="font-extrabold text-sm text-red-600 dark:text-red-400 uppercase tracking-wide">
                Suspicious Focus Infraction logged
              </h4>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">
                Attempt {warningsCount} of 3 before Auto-Submit lock
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal p-3 rounded-lg border border-red-200/20 bg-red-500/5 font-medium">
              {warningMessage || 'Browser window blur or tab transition detected. Please return to the secure fullscreen layout immediately.'}
            </p>
          </div>
        </Modal>

      </div>
    </ProtectedRoute>
  );
}
