'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { db, Exam, Question } from '@/lib/db';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Badge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import TeacherLayout from '@/components/layout/TeacherLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Pencil,
  Image as ImageIcon, 
  Save, 
  Check, 
  Loader2, 
  FileCheck,
  AlertCircle,
  X,
  Trash
} from 'lucide-react';

interface ExamDetailPageProps {
  params: Promise<{ examId: string }>;
}

export default function TeacherExamDetailPage({ params }: ExamDetailPageProps) {
  const { examId } = use(params);
  const router = useRouter();

  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingQuestion, setSavingQuestion] = useState(false);

  // Editing Mode states
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  // Question Form state (MCQ strictly)
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOption, setCorrectOption] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [marks, setMarks] = useState('5');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [explanation, setExplanation] = useState('');
  
  // Image upload state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadedImagePath, setUploadedImagePath] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [removeCurrentImage, setRemoveCurrentImage] = useState(false);

  const loadExamDetails = async () => {
    try {
      setLoading(true);
      const ex = await db.getExamById(examId);
      if (!ex) {
        alert('Exam not found.');
        router.push('/teacher/exams');
        return;
      }
      setExam(ex);
      setQuestions(ex.questions || []);
    } catch (err) {
      console.error('Error fetching exam details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExamDetails();
  }, [examId]);

  // Handle local image file selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['image/webp', 'image/png', 'image/jpeg', 'image/jpg'];
      if (!validTypes.includes(file.type)) {
        alert('File Error: Please upload WebP or optimized PNG/JPEG images only.');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        alert('File Error: Image size exceeds 2 MB. Please compress or optimize the image before upload.');
        return;
      }

      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setRemoveCurrentImage(false); // Overrides current removal since we are adding a new file
    }
  };

  // Trigger editing mode and scroll smoothly to the top form
  const handleStartEdit = (q: Question) => {
    setEditingQuestionId(q.id);
    setQText(q.question_text);
    setOptA(q.options[0] || '');
    setOptB(q.options[1] || '');
    setOptC(q.options[2] || '');
    setOptD(q.options[3] || '');
    
    // Map correct text answer back to A/B/C/D option selectors
    const correctIdx = q.options.indexOf(q.correct_answer);
    if (correctIdx === 0) setCorrectOption('A');
    else if (correctIdx === 1) setCorrectOption('B');
    else if (correctIdx === 2) setCorrectOption('C');
    else if (correctIdx === 3) setCorrectOption('D');
    
    setMarks(q.marks.toString());
    setDifficulty(q.difficulty);
    setExplanation(q.explanation || '');
    
    setUploadedImagePath(q.image_path || null);
    setImagePreview(q.image_path || null);
    setImageFile(null);
    setRemoveCurrentImage(false);

    // Scroll form into focus smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingQuestionId(null);
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectOption('A');
    setMarks('5');
    setDifficulty('medium');
    setExplanation('');
    setImageFile(null);
    setImagePreview(null);
    setUploadedImagePath(null);
    setRemoveCurrentImage(false);
  };

  const handleAddOrUpdateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exam) return;

    if (!qText.trim()) {
      alert('Question text is required.');
      return;
    }
    if (!optA.trim() || !optB.trim() || !optC.trim() || !optD.trim()) {
      alert('All 4 MCQ options are strictly required.');
      return;
    }

    try {
      setSavingQuestion(true);
      
      let finalImagePath = removeCurrentImage ? null : uploadedImagePath;

      // Handle actual image upload if a file was selected
      if (imageFile) {
        setUploadingImage(true);
        const { path, error } = await db.uploadQuestionImage(
          imageFile,
          exam.class_level,
          exam.topic
        );
        if (error) {
          alert(`Image Storage Warning: ${error}. Saving question without new image.`);
        } else {
          finalImagePath = path;
        }
        setUploadingImage(false);
      }

      const optionsArray = [optA.trim(), optB.trim(), optC.trim(), optD.trim()];
      
      let correctText = optA.trim();
      if (correctOption === 'B') correctText = optB.trim();
      else if (correctOption === 'C') correctText = optC.trim();
      else if (correctOption === 'D') correctText = optD.trim();

      const questionData = {
        exam_id: examId,
        question_text: qText.trim(),
        options: optionsArray,
        correct_answer: correctText,
        marks: parseInt(marks, 10),
        topic: exam.topic,
        chapter: exam.topic,
        difficulty,
        image_path: finalImagePath,
        explanation: explanation.trim()
      };

      if (editingQuestionId) {
        // Update Action
        await db.updateQuestion(editingQuestionId, questionData);
      } else {
        // Create Action
        await db.addQuestion(questionData);
      }
      
      // Reset form fields
      handleCancelEdit();

      // Reload list and total marks
      await loadExamDetails();
    } catch (err: any) {
      alert(err.message || 'Error saving question.');
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (qId: string) => {
    if (window.confirm('Delete this question permanently from the exam builder?')) {
      try {
        const success = await db.deleteQuestion(qId);
        if (success) {
          if (editingQuestionId === qId) {
            handleCancelEdit();
          }
          await loadExamDetails();
        } else {
          alert('Error deleting question.');
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <TeacherLayout>
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-10 w-10 border-4 border-slate-200 dark:border-slate-800 border-t-blue-500 rounded-full animate-spin" />
            <span className="text-xs font-semibold text-slate-400 select-none animate-pulse">Loading builder resources...</span>
          </div>
        </TeacherLayout>
      </ProtectedRoute>
    );
  }

  if (!exam) return null;

  return (
    <ProtectedRoute>
      <TeacherLayout>
        <div className="flex flex-col gap-6 text-left">
          
          {/* Back Trigger */}
          <div className="self-start">
            <Link 
              href="/teacher/exams"
              className="inline-flex items-center text-xs font-bold text-slate-400 hover:text-slate-900 dark:hover:text-slate-50 transition-colors gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to Exams Manager
            </Link>
          </div>

          {/* Exam Summary Header Card */}
          <Card className="p-6 border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 shadow-sm">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2 select-none">
                <Badge variant="primary">Class {exam.class_level}</Badge>
                {exam.stream && <Badge variant="info">{exam.stream === 'medical' ? 'Medical' : 'Non-Medical'}</Badge>}
                <Badge variant="secondary">{exam.status}</Badge>
              </div>
              <h1 className="font-black text-xl text-slate-900 dark:text-slate-50 tracking-tight leading-snug">
                {exam.title}
              </h1>
              <span className="text-xs font-semibold text-slate-400">
                Physics • Chapter: {exam.topic} • Total: {exam.total_marks} Marks • {exam.duration_minutes} Minutes
              </span>
            </div>
            
            {/* Status quick toggle */}
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={async () => {
                  const nextStatus = exam.status === 'published' ? 'draft' : 'published';
                  await db.updateExam(examId, { status: nextStatus });
                  loadExamDetails();
                }}
                className="font-bold text-xs h-9 cursor-pointer select-none"
              >
                {exam.status === 'published' ? 'Unpublish Draft' : 'Publish / Make Active'}
              </Button>
            </div>
          </Card>

          {/* Grid Layout: Builder Form vs Questions Feed */}
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: MCQ Creator / Editor Form */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <Card className="border border-slate-100 dark:border-slate-900 shadow-sm p-6 sm:p-8 flex flex-col gap-5 text-left bg-radial">
                
                <div className="flex flex-col gap-1 select-none border-b border-slate-100 dark:border-slate-900 pb-4">
                  <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                    {editingQuestionId ? 'Edit MCQ Question' : 'Add MCQ Question Builder'}
                  </h3>
                  <span className="text-[10px] text-slate-400">
                    Create or update strictly Multiple Choice Questions with 4 selectable options.
                  </span>
                </div>

                <form onSubmit={handleAddOrUpdateQuestion} className="flex flex-col gap-4">
                  <Input
                    label="MCQ Question Text Statement"
                    placeholder="e.g., What is the acceleration of a falling body?"
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                    required
                  />

                  {/* Options inputs */}
                  <div className="flex flex-col gap-2.5">
                    <span className="text-xs font-semibold text-slate-500 select-none">MCQ Answer Options:</span>
                    <div className="grid gap-2">
                      <Input
                        placeholder="Option A (Required)"
                        value={optA}
                        onChange={(e) => setOptA(e.target.value)}
                        required
                        className="text-xs"
                      />
                      <Input
                        placeholder="Option B (Required)"
                        value={optB}
                        onChange={(e) => setOptB(e.target.value)}
                        required
                        className="text-xs"
                      />
                      <Input
                        placeholder="Option C (Required)"
                        value={optC}
                        onChange={(e) => setOptC(e.target.value)}
                        required
                        className="text-xs"
                      />
                      <Input
                        placeholder="Option D (Required)"
                        value={optD}
                        onChange={(e) => setOptD(e.target.value)}
                        required
                        className="text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Correct match selector */}
                    <Select
                      label="Mark Correct Choice"
                      value={correctOption}
                      onChange={(e) => setCorrectOption(e.target.value as 'A' | 'B' | 'C' | 'D')}
                      options={[
                        { value: 'A', label: 'Option A' },
                        { value: 'B', label: 'Option B' },
                        { value: 'C', label: 'Option C' },
                        { value: 'D', label: 'Option D' }
                      ]}
                    />

                    {/* Question Marks */}
                    <Input
                      label="Assigned Marks"
                      type="number"
                      value={marks}
                      onChange={(e) => setMarks(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Difficulty */}
                    <Select
                      label="Difficulty Level"
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as any)}
                      options={[
                        { value: 'easy', label: 'Easy Standard' },
                        { value: 'medium', label: 'Medium Standard' },
                        { value: 'hard', label: 'Hard / Complex' }
                      ]}
                    />

                    {/* Image diagram file select */}
                    <div className="flex flex-col gap-1.5 text-left">
                      <span className="text-xs font-semibold text-slate-500 select-none">
                        Question Diagram
                      </span>
                      <label className="flex items-center gap-2 justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg p-2.5 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer transition-colors text-xs font-medium text-slate-500">
                        <ImageIcon className="h-4.5 w-4.5 text-slate-400" />
                        {imageFile ? imageFile.name.substring(0, 12) + '...' : 'Upload Image'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Diagram previews inside the editor (with delete image triggers) */}
                  {imagePreview && !removeCurrentImage && (
                    <div className="relative border border-slate-100 dark:border-slate-900 rounded-lg overflow-hidden h-28 bg-slate-50 flex flex-col items-center justify-center p-2 group">
                      <img src={imagePreview} alt="Diagram preview" className="max-h-[80%] max-w-full object-contain" />
                      
                      <button
                        type="button"
                        onClick={() => {
                          if (imageFile) {
                            // If it is a newly staged file, reset the staging
                            setImageFile(null);
                            setImagePreview(uploadedImagePath);
                          } else {
                            // If it is an existing DB file, flag it for removal on save
                            setRemoveCurrentImage(true);
                          }
                        }}
                        className="absolute top-1.5 right-1.5 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg cursor-pointer text-xs font-semibold shadow-md flex items-center gap-1 select-none"
                      >
                        <Trash className="h-3 w-3" />
                        Remove Diagram
                      </button>
                    </div>
                  )}

                  {/* Visual trigger to alert teacher the image will be deleted on save */}
                  {removeCurrentImage && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 text-xs font-semibold rounded-lg flex items-center justify-between select-none">
                      <span className="flex items-center gap-1.5"><AlertCircle className="h-4 w-4 shrink-0" /> Diagram flagged for deletion</span>
                      <button
                        type="button"
                        onClick={() => {
                          setRemoveCurrentImage(false);
                          setImagePreview(uploadedImagePath);
                        }}
                        className="underline text-[10px] hover:text-red-800"
                      >
                        Restore Diagram
                      </button>
                    </div>
                  )}

                  <Input
                    label="Step-by-Step Explanation"
                    placeholder="Provide a physics solution breakdown..."
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                  />

                  {/* Form Action Controls */}
                  <div className="flex gap-2 border-t border-slate-100 dark:border-slate-900 pt-4 mt-2">
                    {editingQuestionId && (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={handleCancelEdit}
                        className="flex-1 font-bold text-xs h-10 cursor-pointer"
                      >
                        <X className="h-4 w-4 mr-1.5" />
                        Cancel
                      </Button>
                    )}
                    <Button
                      type="submit"
                      loading={savingQuestion}
                      className="flex-1 font-bold text-xs h-10 cursor-pointer"
                    >
                      {editingQuestionId ? <Save className="h-4 w-4 mr-1.5" /> : <Plus className="h-4 w-4 mr-1.5" />}
                      {editingQuestionId ? 'Update MCQ' : 'Save MCQ'}
                    </Button>
                  </div>

                </form>
              </Card>
            </div>

            {/* Right Column: Existing Questions Feed */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <h2 className="font-extrabold text-base tracking-tight text-slate-800 dark:text-slate-200 flex items-center gap-2 select-none">
                <FileCheck className="h-5 w-5 text-blue-600 dark:text-blue-500" />
                MCQ Question Builder Feed ({questions.length})
              </h2>

              {questions.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {questions.map((q, idx) => (
                    <Card 
                      key={q.id} 
                      className={`border p-6 flex flex-col gap-3 text-left transition-all duration-300
                        ${editingQuestionId === q.id 
                          ? 'border-blue-500 dark:border-blue-700 bg-blue-500/2 dark:bg-blue-950/10 shadow-md scale-[1.01]' 
                          : 'border-slate-100 dark:border-slate-900'
                        }
                      `}
                    >
                      
                      <div className="flex justify-between items-start gap-4 select-none">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-xs text-slate-400">MCQ Question {idx + 1}</span>
                          <Badge variant={q.difficulty === 'easy' ? 'success' : q.difficulty === 'medium' ? 'primary' : 'danger'}>
                            {q.difficulty}
                          </Badge>
                          <span className="text-xs text-slate-500 font-semibold bg-slate-100 dark:bg-slate-900 border border-slate-200/20 px-2 py-0.5 rounded">
                            {q.marks} Marks
                          </span>
                        </div>
                        
                        <div className="flex gap-2">
                          {/* Edit button */}
                          <button
                            onClick={() => handleStartEdit(q)}
                            className="p-1.5 border border-slate-100 dark:border-slate-900 rounded hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-950 dark:hover:text-slate-100 transition-colors cursor-pointer"
                            title="Edit MCQ details"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          {/* Delete button */}
                          <button
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="p-1.5 border border-slate-100 dark:border-slate-900 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-red-400 hover:text-red-600 transition-colors cursor-pointer"
                            title="Delete Question permanently"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <p className="font-extrabold text-slate-800 dark:text-slate-200 text-sm leading-relaxed sm:text-base">
                        {q.question_text}
                      </p>

                      {/* Display diagram image reference if it exists */}
                      {q.image_path && (
                        <div className="p-2 border border-slate-100 dark:border-slate-900 rounded-lg bg-slate-50 flex items-center justify-center max-w-sm h-32 select-none relative group/feed">
                          <img 
                            src={q.image_path.startsWith('http') ? q.image_path : `https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=600&q=80`} 
                            alt="Question diagram vector" 
                            className="max-h-full max-w-full object-contain" 
                          />
                        </div>
                      )}

                      {/* MCQ Choices grid */}
                      <div className="grid sm:grid-cols-2 gap-2 text-xs font-semibold select-none border-t border-slate-50 dark:border-slate-900/50 pt-3">
                        {q.options.map((option, oIdx) => {
                          const isCorrect = option === q.correct_answer;
                          return (
                            <div 
                              key={oIdx}
                              className={`p-2.5 rounded-lg border flex items-center gap-2
                                ${isCorrect 
                                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 text-emerald-700 dark:text-emerald-400' 
                                  : 'border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-500'
                                }
                              `}
                            >
                              <span className={`h-4.5 w-4.5 rounded-full border text-[9px] font-bold flex items-center justify-center shrink-0
                                ${isCorrect 
                                  ? 'bg-emerald-500 border-emerald-500 text-white' 
                                  : 'border-slate-300 dark:border-slate-700 text-slate-400'
                                }
                              `}>
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <span className="truncate">{option}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Explanation summary if present */}
                      {q.explanation && (
                        <div className="p-3 border border-slate-50 dark:border-slate-900/60 bg-slate-50/50 dark:bg-slate-950/40 rounded-lg text-left text-[11px] text-slate-500 dark:text-slate-400 flex flex-col gap-1 select-none">
                          <span className="font-bold text-[9px] text-slate-700 dark:text-slate-300 uppercase tracking-wide">Builder Solution Breakdown:</span>
                          <p>{q.explanation}</p>
                        </div>
                      )}

                    </Card>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No Questions Configured"
                  description="Use the Question Builder in the left column to write your first multiple choice question, upload diagrams, and specify correct answers."
                />
              )}
            </div>

          </div>

        </div>
      </TeacherLayout>
    </ProtectedRoute>
  );
}
