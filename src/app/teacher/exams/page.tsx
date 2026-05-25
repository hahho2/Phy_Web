'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { db, Exam } from '@/lib/db';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { DataTable } from '@/components/common/DataTable';
import TeacherLayout from '@/components/layout/TeacherLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { formatDate } from '@/lib/utils';
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  Settings, 
  Eye, 
  FileText 
} from 'lucide-react';

export default function TeacherExamsPage() {
  const { profile } = useAuth();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  const loadExams = async () => {
    try {
      setLoading(true);
      const data = await db.getExams();
      setExams(data);
    } catch (err) {
      console.error('Error fetching exams:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExams();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to permanently delete this exam? All student submissions, warning logs, and question builder items will be lost.')) {
      try {
        const success = await db.deleteExam(id);
        if (success) {
          await loadExams();
        } else {
          alert('Error deleting exam.');
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const columns = [
    {
      header: 'Exam Title',
      accessor: (row: Exam) => (
        <span className="font-extrabold text-slate-800 dark:text-slate-100 block max-w-xs truncate">
          {row.title}
        </span>
      ),
      filterKey: 'title' as keyof Exam
    },
    {
      header: 'Standard Class',
      accessor: (row: Exam) => (
        <span className="text-xs font-semibold">
          Class {row.class_level}
          {row.stream && ` (${row.stream === 'medical' ? 'Medical' : 'Non-Medical'})`}
        </span>
      )
    },
    {
      header: 'Topic / Chapter',
      accessor: (row: Exam) => <Badge variant="info">{row.topic}</Badge>,
      filterKey: 'topic' as keyof Exam
    },
    {
      header: 'Marks',
      accessor: (row: Exam) => (
        <span className="text-xs font-bold font-mono">
          {row.total_marks} Marks
        </span>
      )
    },
    {
      header: 'Duration',
      accessor: (row: Exam) => (
        <span className="text-xs text-slate-500">
          {row.duration_minutes} mins
        </span>
      )
    },
    {
      header: 'Status',
      accessor: (row: Exam) => {
        const variants = {
          draft: 'secondary' as const,
          published: 'success' as const,
          archived: 'danger' as const
        };
        return <Badge variant={variants[row.status]}>{row.status}</Badge>;
      }
    },
    {
      header: 'Created On',
      accessor: (row: Exam) => (
        <span className="text-xs text-slate-400">
          {formatDate(row.created_at).split(',')[0]}
        </span>
      )
    },
    {
      header: 'Actions',
      accessor: (row: Exam) => (
        <div className="flex gap-2">
          <Link href={`/teacher/exams/${row.id}`} title="Manage Questions">
            <Button variant="secondary" size="sm" className="p-2 cursor-pointer h-8">
              <Settings className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <button
            onClick={() => handleDelete(row.id)}
            className="p-2 border border-slate-100 dark:border-slate-900 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 hover:text-red-600 transition-colors cursor-pointer"
            title="Delete Exam"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )
    }
  ];

  return (
    <ProtectedRoute>
      <TeacherLayout>
        <div className="flex flex-col gap-6">
          
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left select-none">
            <div className="flex flex-col gap-1">
              <h1 className="font-black text-2xl tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-500" />
                Manage Physics Exams
              </h1>
              <p className="text-xs text-slate-400 font-semibold">
                Create new assessments, assign questions, upload image templates, and edit states.
              </p>
            </div>
            
            <Link href="/teacher/exams/create">
              <Button className="font-bold text-xs h-10 px-5 cursor-pointer">
                <Plus className="h-4 w-4 mr-1.5" />
                Create Physics Exam
              </Button>
            </Link>
          </div>

          {/* Exams Data Table */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="h-10 w-10 border-4 border-slate-200 dark:border-slate-800 border-t-blue-500 rounded-full animate-spin" />
              <span className="text-xs font-semibold text-slate-400 select-none animate-pulse">Loading database records...</span>
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={exams}
              searchPlaceholder="Search exams by title or topic..."
              pageSize={5}
            />
          )}

        </div>
      </TeacherLayout>
    </ProtectedRoute>
  );
}
