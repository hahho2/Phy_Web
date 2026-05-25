-- Online Physics Exam Platform Database Schema (MCQ-Only Edition)
-- Optimized for Supabase PostgreSQL Free Tier

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================================
-- 1. TABLES DEFINITIONS
-- =========================================================================

-- Profiles table: links directly to auth.users
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT null,
  email text NOT null,
  role text NOT null CHECK (role IN ('teacher', 'student')),
  class_level int CHECK (class_level IN (9, 10, 11, 12)),
  stream text CHECK (stream IN ('medical', 'non_medical')),
  status text DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at timestamptz DEFAULT now()
);

-- Exams table
CREATE TABLE public.exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT null REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT null,
  subject text DEFAULT 'Physics' NOT null,
  class_level int NOT null CHECK (class_level IN (9, 10, 11, 12)),
  stream text CHECK (stream IN ('medical', 'non_medical')),
  topic text NOT null,
  duration_minutes int NOT null CHECK (duration_minutes > 0),
  total_marks int DEFAULT 0 NOT null,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  show_result boolean DEFAULT true NOT null,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Questions table: strictly MCQ only
CREATE TABLE public.questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT null REFERENCES public.exams(id) ON DELETE CASCADE,
  question_text text NOT null,
  options jsonb NOT null, -- Enforced JSONB array of options: ["Option A", "Option B", ...]
  correct_answer text NOT null, -- Must exactly match one of the options
  marks int NOT null CHECK (marks > 0),
  topic text,
  chapter text,
  difficulty text DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  image_path text DEFAULT null,
  explanation text DEFAULT null,
  created_at timestamptz DEFAULT now()
);

-- Submissions table: student's exam attempt
CREATE TABLE public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT null REFERENCES public.exams(id) ON DELETE CASCADE,
  student_id uuid NOT null REFERENCES public.profiles(id) ON DELETE CASCADE,
  started_at timestamptz DEFAULT now() NOT null,
  submitted_at timestamptz DEFAULT null,
  score numeric DEFAULT 0 NOT null,
  percentage numeric DEFAULT 0 NOT null,
  warnings_count int DEFAULT 0 NOT null,
  auto_submitted boolean DEFAULT false NOT null,
  status text DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'auto_submitted')),
  created_at timestamptz DEFAULT now()
);

-- Submission Answers table: permanent tracking of each answer
CREATE TABLE public.submission_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT null REFERENCES public.submissions(id) ON DELETE CASCADE,
  exam_id uuid NOT null REFERENCES public.exams(id) ON DELETE CASCADE,
  student_id uuid NOT null REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id uuid NOT null REFERENCES public.questions(id) ON DELETE CASCADE,
  selected_answer text DEFAULT null, -- Student's chosen option
  correct_answer text DEFAULT null, -- Correct option captured at submission
  answer_status text CHECK (answer_status IN ('correct', 'wrong', 'not_answered')),
  marks_obtained numeric DEFAULT 0 NOT null,
  time_spent_seconds int DEFAULT 0 NOT null,
  created_at timestamptz DEFAULT now()
);

-- Exam Warnings table
CREATE TABLE public.exam_warnings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT null REFERENCES public.submissions(id) ON DELETE CASCADE,
  student_id uuid NOT null REFERENCES public.profiles(id) ON DELETE CASCADE,
  exam_id uuid NOT null REFERENCES public.exams(id) ON DELETE CASCADE,
  warning_type text NOT null CHECK (warning_type IN ('tab_switch', 'fullscreen_exit', 'window_blur')),
  warning_message text NOT null,
  created_at timestamptz DEFAULT now()
);

-- Student Topic Performance table: aggregate stats for weaknesses
CREATE TABLE public.student_topic_performance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT null REFERENCES public.profiles(id) ON DELETE CASCADE,
  class_level int NOT null CHECK (class_level IN (9, 10, 11, 12)),
  stream text CHECK (stream IN ('medical', 'non_medical')),
  topic text NOT null,
  total_questions int DEFAULT 0 NOT null,
  correct_count int DEFAULT 0 NOT null,
  wrong_count int DEFAULT 0 NOT null,
  not_answered_count int DEFAULT 0 NOT null,
  accuracy_percentage numeric DEFAULT 0 NOT null,
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT unique_student_topic UNIQUE (student_id, topic)
);

-- =========================================================================
-- 2. INDEXES DEFINITIONS (FOR PERFORMANCE & MINIMAL READ LIMITS)
-- =========================================================================
CREATE INDEX idx_exams_class_stream_status ON public.exams(class_level, stream, status);
CREATE INDEX idx_questions_exam ON public.questions(exam_id);
CREATE INDEX idx_submissions_student ON public.submissions(student_id);
CREATE INDEX idx_submissions_exam ON public.submissions(exam_id);
CREATE INDEX idx_submission_answers_sub ON public.submission_answers(submission_id);
CREATE INDEX idx_submission_answers_student ON public.submission_answers(student_id);
CREATE INDEX idx_submission_answers_question ON public.submission_answers(question_id);
CREATE INDEX idx_exam_warnings_sub ON public.exam_warnings(submission_id);
CREATE INDEX idx_topic_performance_student ON public.student_topic_performance(student_id);

-- =========================================================================
-- 3. AUTOMATED PORTAL TRIGGERS
-- =========================================================================

-- Trigger to sync auth signup with public profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, status)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', 'Student User'),
    COALESCE(new.raw_user_meta_data->>'role', 'student'),
    'active'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger to automatically grade submissions on submit
CREATE OR REPLACE FUNCTION public.grade_submission()
RETURNS trigger AS $$
DECLARE
  q RECORD;
  ans RECORD;
  total_score numeric := 0;
  max_marks int := 0;
  pct numeric := 0;
  item_status text;
  item_marks numeric;
BEGIN
  -- Only run when status transitions to submitted/auto_submitted from in_progress
  IF (NEW.status IN ('submitted', 'auto_submitted') AND OLD.status = 'in_progress') THEN
    
    NEW.submitted_at := COALESCE(NEW.submitted_at, now());

    -- Loop through all questions belonging to this exam
    FOR q IN SELECT id, correct_answer, marks, topic FROM public.questions WHERE exam_id = NEW.exam_id LOOP
      
      -- Find if student submitted an answer
      SELECT * INTO ans FROM public.submission_answers 
      WHERE submission_id = NEW.id AND question_id = q.id;

      IF NOT FOUND THEN
        -- Insert a 'not_answered' answer record
        INSERT INTO public.submission_answers (
          submission_id, exam_id, student_id, question_id, 
          selected_answer, correct_answer, answer_status, marks_obtained
        ) VALUES (
          NEW.id, NEW.exam_id, NEW.student_id, q.id,
          NULL, q.correct_answer, 'not_answered', 0
        );
        item_status := 'not_answered';
        item_marks := 0;
      ELSE
        -- Grade the answer (exact string match for MCQs)
        IF ans.selected_answer IS NULL OR trim(ans.selected_answer) = '' THEN
          item_status := 'not_answered';
          item_marks := 0;
        ELSIF ans.selected_answer = q.correct_answer THEN
          item_status := 'correct';
          item_marks := q.marks;
        ELSE
          item_status := 'wrong';
          item_marks := 0;
        END IF;

        -- Update the existing answer record with correct answers and status
        UPDATE public.submission_answers 
        SET 
          correct_answer = q.correct_answer,
          answer_status = item_status,
          marks_obtained = item_marks
        WHERE id = ans.id;
      END IF;

      -- Aggregate student score
      total_score := total_score + item_marks;

      -- Update student topic performance stats
      INSERT INTO public.student_topic_performance (
        student_id, class_level, stream, topic, 
        total_questions, correct_count, wrong_count, not_answered_count, accuracy_percentage
      )
      SELECT 
        NEW.student_id, p.class_level, p.stream, q.topic,
        1, 
        CASE WHEN item_status = 'correct' THEN 1 ELSE 0 END,
        CASE WHEN item_status = 'wrong' THEN 1 ELSE 0 END,
        CASE WHEN item_status = 'not_answered' THEN 1 ELSE 0 END,
        CASE WHEN item_status = 'correct' THEN 100::numeric ELSE 0::numeric END
      FROM public.profiles p
      WHERE p.id = NEW.student_id
      ON CONFLICT (student_id, topic) 
      DO UPDATE SET
        total_questions = public.student_topic_performance.total_questions + 1,
        correct_count = public.student_topic_performance.correct_count + CASE WHEN item_status = 'correct' THEN 1 ELSE 0 END,
        wrong_count = public.student_topic_performance.wrong_count + CASE WHEN item_status = 'wrong' THEN 1 ELSE 0 END,
        not_answered_count = public.student_topic_performance.not_answered_count + CASE WHEN item_status = 'not_answered' THEN 1 ELSE 0 END,
        accuracy_percentage = ROUND(
          ( (public.student_topic_performance.correct_count + CASE WHEN item_status = 'correct' THEN 1 ELSE 0 END)::numeric / 
            (public.student_topic_performance.total_questions + 1)::numeric ) * 100, 
          2
        ),
        updated_at = now();

    END LOOP;

    -- Fetch total marks for the exam
    SELECT COALESCE(total_marks, 0) INTO max_marks FROM public.exams WHERE id = NEW.exam_id;
    IF max_marks = 0 THEN
      SELECT COALESCE(sum(marks), 0) INTO max_marks FROM public.questions WHERE exam_id = NEW.exam_id;
    END IF;

    -- Set final score and percentage
    NEW.score := total_score;
    IF max_marks > 0 THEN
      NEW.percentage := ROUND((total_score::numeric / max_marks::numeric) * 100, 2);
    ELSE
      NEW.percentage := 0;
    END IF;

  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_submission_status_changed
  BEFORE UPDATE ON public.submissions
  FOR EACH ROW EXECUTE FUNCTION public.grade_submission();

-- Trigger to recalculate exam total marks when questions are added, updated, or deleted
CREATE OR REPLACE FUNCTION public.recalculate_exam_total_marks()
RETURNS trigger AS $$
DECLARE
  target_exam_id uuid;
  calculated_total int;
BEGIN
  IF TG_OP = 'DELETE' THEN
    target_exam_id := OLD.exam_id;
  ELSE
    target_exam_id := NEW.exam_id;
  END IF;

  SELECT COALESCE(sum(marks), 0) INTO calculated_total 
  FROM public.questions 
  WHERE exam_id = target_exam_id;

  UPDATE public.exams 
  SET total_marks = calculated_total, updated_at = now()
  WHERE id = target_exam_id;

  RETURN null;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_question_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.questions
  FOR EACH ROW EXECUTE FUNCTION public.recalculate_exam_total_marks();

-- =========================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submission_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_warnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_topic_performance ENABLE ROW LEVEL SECURITY;

-- 4.1. PROFILES POLICIES
CREATE POLICY "Enable read for own profile" 
  ON public.profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Enable update for own profile details" 
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Teachers can read all student profiles" 
  ON public.profiles FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'teacher'
    )
  );

-- 4.2. EXAMS POLICIES
CREATE POLICY "Teachers can perform all actions on exams"
  ON public.exams FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'teacher'
    )
  );

CREATE POLICY "Students can read matching published exams"
  ON public.exams FOR SELECT
  USING (
    status = 'published' AND 
    class_level = (SELECT class_level FROM public.profiles WHERE id = auth.uid()) AND
    (
      stream IS NULL OR 
      stream = (SELECT stream FROM public.profiles WHERE id = auth.uid())
    )
  );

-- 4.3. QUESTIONS POLICIES
CREATE POLICY "Teachers can perform all actions on questions"
  ON public.questions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.exams e
      WHERE e.id = exam_id AND e.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Students can read questions of matching published exams"
  ON public.questions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.exams e
      WHERE e.id = exam_id AND 
            e.status = 'published' AND 
            e.class_level = (SELECT class_level FROM public.profiles WHERE id = auth.uid()) AND
            (
              e.stream IS NULL OR 
              e.stream = (SELECT stream FROM public.profiles WHERE id = auth.uid())
            )
    )
  );

-- 4.4. SUBMISSIONS POLICIES
CREATE POLICY "Students can read own submissions"
  ON public.submissions FOR SELECT
  USING (student_id = auth.uid());

CREATE POLICY "Students can start (insert) own submissions"
  ON public.submissions FOR INSERT
  WITH CHECK (student_id = auth.uid() AND status = 'in_progress');

CREATE POLICY "Students can update own submissions in progress"
  ON public.submissions FOR UPDATE
  USING (student_id = auth.uid() AND status = 'in_progress')
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Teachers can view all submissions for their exams"
  ON public.submissions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.exams e
      WHERE e.id = exam_id AND e.teacher_id = auth.uid()
    )
  );

-- 4.5. SUBMISSION ANSWERS POLICIES
CREATE POLICY "Students can read own answers"
  ON public.submission_answers FOR SELECT
  USING (student_id = auth.uid());

CREATE POLICY "Students can insert/update own answers while exam is active"
  ON public.submission_answers FOR ALL
  USING (
    student_id = auth.uid() AND 
    EXISTS (
      SELECT 1 FROM public.submissions s
      WHERE s.id = submission_id AND s.status = 'in_progress'
    )
  )
  WITH CHECK (
    student_id = auth.uid() AND 
    EXISTS (
      SELECT 1 FROM public.submissions s
      WHERE s.id = submission_id AND s.status = 'in_progress'
    )
  );

CREATE POLICY "Teachers can read submission answers for their exams"
  ON public.submission_answers FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.exams e
      WHERE e.id = exam_id AND e.teacher_id = auth.uid()
    )
  );

-- 4.6. EXAM WARNINGS POLICIES
CREATE POLICY "Students can insert own warnings"
  ON public.exam_warnings FOR INSERT
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students can read own warnings"
  ON public.exam_warnings FOR SELECT
  USING (student_id = auth.uid());

CREATE POLICY "Teachers can read warnings for their exams"
  ON public.exam_warnings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.exams e
      WHERE e.id = exam_id AND e.teacher_id = auth.uid()
    )
  );

-- 4.7. TOPIC PERFORMANCE POLICIES
CREATE POLICY "Students can read own topic performance"
  ON public.student_topic_performance FOR SELECT
  USING (student_id = auth.uid());

CREATE POLICY "Teachers can view student topic performance"
  ON public.student_topic_performance FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'teacher'
    )
  );
