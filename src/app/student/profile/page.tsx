'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { db } from '@/lib/db';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Select } from '@/components/common/Select';
import StudentLayout from '@/components/layout/StudentLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { User, Settings, Save, AlertCircle } from 'lucide-react';

export default function StudentProfilePage() {
  const { profile, refreshProfile } = useAuth();
  
  const [classLevel, setClassLevel] = useState<string>('9');
  const [stream, setStream] = useState<string>('none');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setClassLevel(profile.class_level?.toString() || '9');
      setStream(profile.stream || 'none');
    }
  }, [profile]);

  const classOptions = [
    { value: '9', label: 'Class 9' },
    { value: '10', label: 'Class 10' },
    { value: '11', label: 'Class 11' },
    { value: '12', label: 'Class 12' }
  ];

  const streamOptions = [
    { value: 'none', label: 'No Specialization Stream' },
    { value: 'medical', label: 'Medical' },
    { value: 'non_medical', label: 'Non-Medical' }
  ];

  const isSeniorSecondary = classLevel === '11' || classLevel === '12';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    if (isSeniorSecondary && stream === 'none') {
      alert('Class 11 and Class 12 students must select an academic stream (Medical or Non-Medical).');
      return;
    }

    try {
      setSubmitting(true);
      setSuccess(false);

      const chosenClass = parseInt(classLevel, 10);
      const chosenStream = isSeniorSecondary ? (stream as 'medical' | 'non_medical') : null;

      await db.updateProfile(profile.id, {
        class_level: chosenClass,
        stream: chosenStream
      });

      await refreshProfile();
      setSuccess(true);
      
      // Auto-hide success check
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Error updating settings.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProtectedRoute>
      <StudentLayout>
        <div className="max-w-2xl mx-auto flex flex-col gap-6">
          
          {/* Section title */}
          <div className="flex flex-col gap-1 text-left">
            <h1 className="font-black text-2xl tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <Settings className="h-6 w-6 text-blue-600 dark:text-blue-500 animate-spin-slow" />
              Settings & Profile
            </h1>
            <p className="text-xs text-slate-400 font-semibold">
              Manage your personal student standards and academic tracks.
            </p>
          </div>

          {/* Settings Grid */}
          <Card className="flex flex-col gap-6 border border-slate-100 dark:border-slate-900 shadow-xs">
            
            {/* Display profile metadata */}
            <div className="flex items-center gap-4 p-4 border border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-950/40 rounded-xl">
              <div className="p-3 bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-full border border-blue-100/50 dark:border-blue-900/30 shrink-0">
                <User className="h-6 w-6" />
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                  {profile?.full_name}
                </span>
                <span className="text-xs text-slate-400 font-mono break-all truncate">
                  {profile?.email}
                </span>
              </div>
            </div>

            <form onSubmit={handleSave} className="flex flex-col gap-5">
              <Select
                label="Current School Class Level Standard"
                value={classLevel}
                onChange={(e) => {
                  const val = e.target.value;
                  setClassLevel(val);
                  if (val === '9' || val === '10') {
                    setStream('none');
                  }
                }}
                options={classOptions}
              />

              {isSeniorSecondary && (
                <Select
                  label="Academic Stream Track"
                  value={stream}
                  onChange={(e) => setStream(e.target.value)}
                  options={streamOptions.filter(o => o.value !== 'none')}
                  helperText="Class 11 & 12 are separated into Medical and Non-Medical segments."
                />
              )}

              {/* Warning message */}
              <div className="flex gap-2.5 p-3 rounded-lg border border-amber-200/50 bg-amber-500/5 text-amber-600 text-xs">
                <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                <p className="leading-normal font-medium">
                  Changing your class or stream standard will instantly modify your assigned physics exams to target the new selection. Previous results will be preserved.
                </p>
              </div>

              {/* Save trigger */}
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-900 pt-4 mt-2">
                <span className={`text-xs font-bold text-emerald-500 transition-all select-none ${
                  success ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                }`}>
                  Settings saved successfully!
                </span>

                <Button
                  type="submit"
                  loading={submitting}
                  className="font-bold text-xs h-10 px-5 cursor-pointer"
                >
                  <Save className="h-4 w-4 mr-1.5" />
                  Save Preferences
                </Button>
              </div>

            </form>
          </Card>

        </div>
      </StudentLayout>
    </ProtectedRoute>
  );
}
