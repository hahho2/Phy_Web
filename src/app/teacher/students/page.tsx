'use client';

import React, { useEffect, useState } from 'react';
import { db, Profile, Submission } from '@/lib/db';
import { Badge } from '@/components/common/Badge';
import { DataTable } from '@/components/common/DataTable';
import TeacherLayout from '@/components/layout/TeacherLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { Users, User, Mail, GraduationCap } from 'lucide-react';

interface ExtendedStudent extends Profile {
  totalCompleted: number;
  avgScore: number;
}

export default function TeacherStudentsPage() {
  const [students, setStudents] = useState<ExtendedStudent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStudents = async () => {
      try {
        setLoading(true);
        const roster = await db.getAllStudents();
        const performance = await db.getAllPerformance();
        
        const extended: ExtendedStudent[] = await Promise.all(
          roster.map(async (st) => {
            const subs = await db.getSubmissionsForStudent(st.id);
            const completed = subs.filter(s => s.status !== 'in_progress');
            const avg = completed.length > 0
              ? Math.round(completed.reduce((acc, c) => acc + c.percentage, 0) / completed.length)
              : 0;

            return {
              ...st,
              totalCompleted: completed.length,
              avgScore: avg
            };
          })
        );

        setStudents(extended);
      } catch (err) {
        console.error('Error fetching student lists:', err);
      } finally {
        setLoading(false);
      }
    };
    loadStudents();
  }, []);

  const columns = [
    {
      header: 'Student Name',
      accessor: (row: ExtendedStudent) => (
        <div className="flex items-center gap-3 text-left">
          <div className="p-2 bg-slate-100 dark:bg-slate-900 rounded-full text-slate-500 shrink-0 select-none">
            <User className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-slate-800 dark:text-slate-200">
              {row.full_name}
            </span>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              ID: {row.id.split('_')[0] || 'std'}
            </span>
          </div>
        </div>
      ),
      filterKey: 'full_name' as keyof ExtendedStudent
    },
    {
      header: 'Email Address',
      accessor: (row: ExtendedStudent) => (
        <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
          <Mail className="h-3.5 w-3.5 text-slate-400" />
          {row.email}
        </span>
      ),
      filterKey: 'email' as keyof ExtendedStudent
    },
    {
      header: 'Standard Class',
      accessor: (row: ExtendedStudent) => (
        <Badge variant="primary" className="font-extrabold">
          Class {row.class_level || 'N/A'}
        </Badge>
      )
    },
    {
      header: 'Syllabus Stream',
      accessor: (row: ExtendedStudent) => (
        <Badge variant={row.stream === 'medical' ? 'info' : row.stream === 'non_medical' ? 'info' : 'secondary'}>
          {row.stream ? (row.stream === 'medical' ? 'Medical' : 'Non-Medical') : 'General Science'}
        </Badge>
      )
    },
    {
      header: 'Completed Exams',
      accessor: (row: ExtendedStudent) => (
        <span className="text-xs font-bold font-mono">
          {row.totalCompleted} Completed
        </span>
      )
    },
    {
      header: 'Average Performance',
      accessor: (row: ExtendedStudent) => {
        const isPerfect = row.avgScore >= 90;
        const isPass = row.avgScore >= 40;
        return (
          <span className={`font-black text-sm select-none ${
            row.totalCompleted === 0 
              ? 'text-slate-400' 
              : isPerfect 
              ? 'text-emerald-500' 
              : isPass 
              ? 'text-blue-500' 
              : 'text-red-500'
          }`}>
            {row.totalCompleted === 0 ? '-' : `${row.avgScore}%`}
          </span>
        );
      }
    },
    {
      header: 'Status',
      accessor: (row: ExtendedStudent) => (
        <Badge variant={row.status === 'active' ? 'success' : 'danger'}>
          {row.status}
        </Badge>
      )
    }
  ];

  return (
    <ProtectedRoute>
      <TeacherLayout>
        <div className="flex flex-col gap-6 text-left">
          
          {/* Header titles */}
          <div className="flex flex-col gap-1 select-none">
            <h1 className="font-black text-2xl tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <Users className="h-6 w-6 text-blue-600 dark:text-blue-500" />
              Student Directory
            </h1>
            <p className="text-xs text-slate-400 font-semibold">
              Browse enrolled students, monitor their class level, and audit average academic scores.
            </p>
          </div>

          {/* Directory table */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="h-10 w-10 border-4 border-slate-200 dark:border-slate-800 border-t-blue-500 rounded-full animate-spin" />
              <span className="text-xs font-semibold text-slate-400 select-none animate-pulse">Querying database rosters...</span>
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={students}
              searchPlaceholder="Search students by name or email..."
              pageSize={10}
            />
          )}

        </div>
      </TeacherLayout>
    </ProtectedRoute>
  );
}
