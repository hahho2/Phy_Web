'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { db, Submission } from '@/lib/db';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { DataTable } from '@/components/common/DataTable';
import TeacherLayout from '@/components/layout/TeacherLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { formatDate } from '@/lib/utils';
import { FileCheck, AlertTriangle, Eye, ShieldAlert } from 'lucide-react';

export default function TeacherSubmissionsPage() {
  const { profile } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubmissions = async () => {
      if (!profile) return;
      try {
        setLoading(true);
        const data = await db.getSubmissionsForTeacher(profile.id);
        setSubmissions(data);
      } catch (err) {
        console.error('Error fetching submissions:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSubmissions();
  }, [profile]);

  const columns = [
    {
      header: 'Student Name',
      accessor: (row: Submission) => (
        <div className="flex flex-col text-left">
          <span className="font-extrabold text-slate-800 dark:text-slate-200">
            {row.student_name}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">
            {row.student_email}
          </span>
        </div>
      ),
      filterKey: 'student_name' as keyof Submission
    },
    {
      header: 'Exam Title',
      accessor: (row: Submission) => (
        <span className="font-semibold text-slate-700 dark:text-slate-300 block max-w-xs truncate">
          {row.exam_title}
        </span>
      ),
      filterKey: 'exam_title' as keyof Submission
    },
    {
      header: 'Submitted At',
      accessor: (row: Submission) => (
        <span className="text-xs text-slate-500">
          {formatDate(row.submitted_at)}
        </span>
      )
    },
    {
      header: 'Mode',
      accessor: (row: Submission) => (
        <Badge variant={row.auto_submitted ? 'danger' : 'success'}>
          {row.auto_submitted ? 'Auto-Submitted' : 'Handed In'}
        </Badge>
      )
    },
    {
      header: 'Security Auditing',
      accessor: (row: Submission) => {
        const flag = row.warnings_count > 0;
        return (
          <span className={`inline-flex items-center gap-1 font-semibold text-xs ${
            flag ? 'text-amber-500 font-bold' : 'text-slate-400'
          }`}>
            {flag && <ShieldAlert className="h-3.5 w-3.5" />}
            {row.warnings_count} {row.warnings_count === 1 ? 'infraction' : 'infractions'}
          </span>
        );
      }
    },
    {
      header: 'Score Percentage',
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
      header: 'Submission Review',
      accessor: (row: Submission) => (
        <Link href={`/student/result/${row.id}`} title="Verify answers and explanations">
          <Button variant="secondary" size="sm" className="font-bold text-xs h-8 cursor-pointer select-none">
            <Eye className="h-3.5 w-3.5 mr-1" />
            Audit Test
          </Button>
        </Link>
      )
    }
  ];

  return (
    <ProtectedRoute>
      <TeacherLayout>
        <div className="flex flex-col gap-6 text-left">
          
          {/* Header Row */}
          <div className="flex flex-col gap-1 select-none">
            <h1 className="font-black text-2xl tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <FileCheck className="h-6 w-6 text-blue-600 dark:text-blue-500" />
              Student Submissions Logs
            </h1>
            <p className="text-xs text-slate-400 font-semibold">
              Verify student scores, audit fullscreen exit cheat infraction counts, and inspect answers.
            </p>
          </div>

          {/* Table representation */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="h-10 w-10 border-4 border-slate-200 dark:border-slate-800 border-t-blue-500 rounded-full animate-spin" />
              <span className="text-xs font-semibold text-slate-400 select-none animate-pulse">Querying database grades...</span>
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={submissions}
              searchPlaceholder="Search submissions by student or exam..."
              pageSize={10}
            />
          )}

        </div>
      </TeacherLayout>
    </ProtectedRoute>
  );
}
