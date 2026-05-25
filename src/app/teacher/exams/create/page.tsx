'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/lib/context/AuthContext';
import { db } from '@/lib/db';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import TeacherLayout from '@/components/layout/TeacherLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { BookOpen, ArrowLeft, Save, PlusCircle } from 'lucide-react';
import Link from 'next/link';

// Zod schema for exam validation
const examSchema = z.object({
  title: z.string().min(3, 'Exam Title must be at least 3 characters long.'),
  class_level: z.string(),
  stream: z.string(),
  topic: z.string().min(2, 'Topic/Chapter name is required.'),
  duration_minutes: z.string().refine(val => !isNaN(Number(val)) && Number(val) > 0, {
    message: 'Duration must be a positive integer in minutes.'
  }),
  status: z.enum(['draft', 'published', 'archived']),
  show_result: z.enum(['true', 'false'])
});

type ExamFormValues = z.infer<typeof examSchema>;

export default function TeacherCreateExamPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<ExamFormValues>({
    resolver: zodResolver(examSchema),
    defaultValues: {
      title: '',
      class_level: '9',
      stream: 'none',
      topic: '',
      duration_minutes: '30',
      status: 'draft',
      show_result: 'true'
    }
  });

  const selectedClass = watch('class_level');
  const isSeniorSecondary = selectedClass === '11' || selectedClass === '12';

  // Automatically reset stream if junior standard is chosen
  useEffect(() => {
    if (!isSeniorSecondary) {
      setValue('stream', 'none');
    } else {
      setValue('stream', 'medical');
    }
  }, [selectedClass, isSeniorSecondary, setValue]);

  const classOptions = [
    { value: '9', label: 'Class 9 (Science Foundation)' },
    { value: '10', label: 'Class 10 (Science Foundation)' },
    { value: '11', label: 'Class 11 (Senior Secondary)' },
    { value: '12', label: 'Class 12 (Senior Secondary)' }
  ];

  const streamOptions = [
    { value: 'none', label: 'No Specialization Stream (Class 9/10)' },
    { value: 'medical', label: 'Medical Stream' },
    { value: 'non_medical', label: 'Non-Medical Stream' }
  ];

  const statusOptions = [
    { value: 'draft', label: 'Draft Mode' },
    { value: 'published', label: 'Published / Active' },
    { value: 'archived', label: 'Archived / Closed' }
  ];

  const resultOptions = [
    { value: 'true', label: 'Show Score Immediately on Submit' },
    { value: 'false', label: 'Hide Score Until Further Instructions' }
  ];

  const onSubmit = async (values: ExamFormValues) => {
    if (!profile) return;
    
    if (isSeniorSecondary && values.stream === 'none') {
      alert('Class 11 and 12 exams must be targeted to a specialization stream (Medical or Non-Medical).');
      return;
    }

    try {
      setSubmitting(true);
      
      const examData = {
        teacher_id: profile.id,
        title: values.title,
        subject: 'Physics',
        class_level: parseInt(values.class_level, 10),
        stream: isSeniorSecondary ? (values.stream as 'medical' | 'non_medical') : null,
        topic: values.topic,
        duration_minutes: parseInt(values.duration_minutes, 10),
        status: values.status,
        show_result: values.show_result === 'true'
      };

      await db.createExam(examData);
      router.push('/teacher/exams');
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error inserting new Physics exam.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProtectedRoute>
      <TeacherLayout>
        <div className="max-w-2xl mx-auto flex flex-col gap-6 text-left">
          
          {/* Back trigger */}
          <div className="self-start">
            <Link 
              href="/teacher/exams"
              className="inline-flex items-center text-xs font-bold text-slate-400 hover:text-slate-900 dark:hover:text-slate-50 transition-colors gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to Exams Manager
            </Link>
          </div>

          {/* Page titles */}
          <div className="flex flex-col gap-1 select-none">
            <h1 className="font-black text-2xl tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <PlusCircle className="h-6 w-6 text-blue-600 dark:text-blue-500" />
              Create Physics Exam
            </h1>
            <p className="text-xs text-slate-400 font-semibold">
              Fill in the parameters below to draft or publish a new Physics assessment exam.
            </p>
          </div>

          {/* Form wrapper */}
          <Card className="border border-slate-100 dark:border-slate-900 shadow-sm p-6 sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
              
              <Input
                label="Exam Assessment Title"
                placeholder="e.g., Kinematics Mid-Term Test"
                error={errors.title?.message}
                {...register('title')}
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <Select
                  label="Target Class Standard"
                  options={classOptions}
                  error={errors.class_level?.message}
                  {...register('class_level')}
                />

                <Select
                  label="Academic Stream Target"
                  options={isSeniorSecondary ? streamOptions.filter(o => o.value !== 'none') : streamOptions.filter(o => o.value === 'none')}
                  error={errors.stream?.message}
                  disabled={!isSeniorSecondary}
                  {...register('stream')}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="Topic / Physics Concept"
                  placeholder="e.g., Kinematics"
                  error={errors.topic?.message}
                  {...register('topic')}
                />

                <Input
                  label="Duration (in Minutes)"
                  placeholder="30"
                  type="number"
                  error={errors.duration_minutes?.message}
                  {...register('duration_minutes')}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Select
                  label="Result Release Configuration"
                  options={resultOptions}
                  error={errors.show_result?.message}
                  {...register('show_result')}
                />

                <Select
                  label="Publish Status Configuration"
                  options={statusOptions}
                  error={errors.status?.message}
                  {...register('status')}
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-900 pt-4 mt-2">
                <Link href="/teacher/exams">
                  <Button variant="secondary" type="button" className="font-bold text-xs h-10 px-5 cursor-pointer">
                    Cancel Build
                  </Button>
                </Link>
                <Button
                  type="submit"
                  loading={submitting}
                  className="font-bold text-xs h-10 px-5 cursor-pointer"
                >
                  <Save className="h-4 w-4 mr-1.5" />
                  Save Assessment
                </Button>
              </div>

            </form>
          </Card>

        </div>
      </TeacherLayout>
    </ProtectedRoute>
  );
}
