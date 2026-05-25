'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { db } from '@/lib/db';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import TeacherLayout from '@/components/layout/TeacherLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { User, Settings, Save, AlertCircle } from 'lucide-react';

export default function TeacherSettingsPage() {
  const { profile, refreshProfile } = useAuth();
  
  const [fullName, setFullName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    if (!fullName.trim()) {
      alert('Full Name is required.');
      return;
    }

    try {
      setSubmitting(true);
      setSuccess(false);

      await db.updateProfile(profile.id, {
        full_name: fullName.trim()
      });

      await refreshProfile();
      setSuccess(true);
      
      // Auto-hide success check
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Error saving details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProtectedRoute>
      <TeacherLayout>
        <div className="max-w-2xl mx-auto flex flex-col gap-6 text-left">
          
          {/* Page titles */}
          <div className="flex flex-col gap-1 select-none">
            <h1 className="font-black text-2xl tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <Settings className="h-6 w-6 text-blue-600 dark:text-blue-500 animate-spin-slow" />
              System Settings
            </h1>
            <p className="text-xs text-slate-400 font-semibold">
              Manage your teacher metadata and faculty account configurations.
            </p>
          </div>

          {/* Settings Grid */}
          <Card className="flex flex-col gap-6 border border-slate-100 dark:border-slate-900 shadow-sm p-6 sm:p-8">
            
            {/* Account Details Box */}
            <div className="flex items-center gap-4 p-4 border border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-950/40 rounded-xl">
              <div className="p-3 bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-full border border-blue-100/50 dark:border-blue-900/30 shrink-0">
                <User className="h-6 w-6" />
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                  {profile?.full_name}
                </span>
                <span className="text-xs text-slate-400 font-mono break-all truncate">
                  {profile?.email} (Teacher Account)
                </span>
              </div>
            </div>

            <form onSubmit={handleSave} className="flex flex-col gap-5">
              
              <Input
                label="Registered Faculty Name"
                placeholder="Dr. Vikram Sarabhai"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />

              <div className="flex gap-2.5 p-3 rounded-lg border border-blue-200/50 bg-blue-500/5 text-blue-600 text-xs">
                <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                <p className="leading-normal font-medium">
                  Your email is linked directly to your school organization registry. To change your registered email, please reach out to your IT Systems Administrator.
                </p>
              </div>

              {/* Save trigger */}
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-900 pt-4 mt-2">
                <span className={`text-xs font-bold text-emerald-500 transition-all select-none ${
                  success ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                }`}>
                  Profile saved successfully!
                </span>

                <Button
                  type="submit"
                  loading={submitting}
                  className="font-bold text-xs h-10 px-5 cursor-pointer"
                >
                  <Save className="h-4 w-4 mr-1.5" />
                  Save Settings
                </Button>
              </div>

            </form>
          </Card>

        </div>
      </TeacherLayout>
    </ProtectedRoute>
  );
}
