import { supabase, isMockMode } from './supabase';

// Types corresponding to database entities
export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: 'teacher' | 'student';
  class_level?: number | null;
  stream?: 'medical' | 'non_medical' | null;
  status: 'active' | 'suspended';
  created_at?: string;
}

export interface Exam {
  id: string;
  teacher_id: string;
  title: string;
  subject: string;
  class_level: number;
  stream?: 'medical' | 'non_medical' | null;
  topic: string;
  duration_minutes: number;
  total_marks: number;
  status: 'draft' | 'published' | 'archived';
  show_result: boolean;
  created_at?: string;
  updated_at?: string;
  questions?: Question[];
}

export interface Question {
  id: string;
  exam_id: string;
  question_text: string;
  options: string[]; // Strictly required array of options for MCQ
  correct_answer: string;
  marks: number;
  topic?: string;
  chapter?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  image_path?: string | null;
  explanation?: string | null;
  created_at?: string;
}

export interface Submission {
  id: string;
  exam_id: string;
  student_id: string;
  started_at: string;
  submitted_at?: string | null;
  score: number;
  percentage: number;
  warnings_count: number;
  auto_submitted: boolean;
  status: 'in_progress' | 'submitted' | 'auto_submitted';
  created_at?: string;
  exam_title?: string; // joined
  student_name?: string; // joined
  student_email?: string; // joined
  topic?: string; // joined
}

export interface SubmissionAnswer {
  id: string;
  submission_id: string;
  exam_id: string;
  student_id: string;
  question_id: string;
  selected_answer?: string | null;
  correct_answer?: string | null;
  answer_status?: 'correct' | 'wrong' | 'not_answered' | null;
  marks_obtained: number;
  time_spent_seconds: number;
  created_at?: string;
  question_text?: string; // joined
  options?: string[]; // joined
  explanation?: string; // joined
}

export interface ExamWarning {
  id: string;
  submission_id: string;
  student_id: string;
  exam_id: string;
  warning_type: 'tab_switch' | 'fullscreen_exit' | 'window_blur';
  warning_message: string;
  created_at?: string;
}

export interface TopicPerformance {
  id: string;
  student_id: string;
  class_level: number;
  stream?: 'medical' | 'non_medical' | null;
  topic: string;
  total_questions: number;
  correct_count: number;
  wrong_count: number;
  not_answered_count: number;
  accuracy_percentage: number;
  updated_at?: string;
}

// Initial seed data for offline simulation
const SEED_PROFILES: Profile[] = [
  { id: 't1', full_name: 'Dr. Vikram Sarabhai', email: 'teacher@physics.com', role: 'teacher', status: 'active' },
  { id: 's9', full_name: 'Aryabhata Saha', email: 'student9@physics.com', role: 'student', class_level: 9, status: 'active' },
  { id: 's10', full_name: 'C.V. Raman', email: 'student10@physics.com', role: 'student', class_level: 10, status: 'active' },
  { id: 's11', full_name: 'Homi Bhabha', email: 'student11m@physics.com', role: 'student', class_level: 11, stream: 'medical', status: 'active' },
  { id: 's12', full_name: 'S.N. Bose', email: 'student12n@physics.com', role: 'student', class_level: 12, stream: 'non_medical', status: 'active' }
];

const SEED_EXAMS: Exam[] = [
  {
    id: 'e1',
    teacher_id: 't1',
    title: 'Motion and Kinematics Mid-Term',
    subject: 'Physics',
    class_level: 9,
    topic: 'Motion',
    duration_minutes: 15,
    total_marks: 15,
    status: 'published',
    show_result: true
  },
  {
    id: 'e2',
    teacher_id: 't1',
    title: 'Electricity & Circuit Networks',
    subject: 'Physics',
    class_level: 10,
    topic: 'Electricity',
    duration_minutes: 20,
    total_marks: 20,
    status: 'published',
    show_result: true
  },
  {
    id: 'e3',
    teacher_id: 't1',
    title: 'Dynamics & Laws of Motion',
    subject: 'Physics',
    class_level: 11,
    stream: 'medical',
    topic: 'Laws of Motion',
    duration_minutes: 30,
    total_marks: 30,
    status: 'published',
    show_result: true
  },
  {
    id: 'e4',
    teacher_id: 't1',
    title: 'Electrostatic Potentials & Fields',
    subject: 'Physics',
    class_level: 12,
    stream: 'non_medical',
    topic: 'Electrostatics',
    duration_minutes: 30,
    total_marks: 30,
    status: 'published',
    show_result: true
  },
  {
    id: 'e5',
    teacher_id: 't1',
    title: 'Semiconductor Devices & Gates',
    subject: 'Physics',
    class_level: 12,
    stream: 'non_medical',
    topic: 'Semiconductor Electronics',
    duration_minutes: 45,
    total_marks: 20,
    status: 'draft',
    show_result: true
  }
];

const SEED_QUESTIONS: Question[] = [
  // Class 9: Motion (e1)
  {
    id: 'q1_1',
    exam_id: 'e1',
    question_text: 'What is the SI unit of acceleration?',
    options: ['m/s', 'm/s²', 'm*s', 'km/h'],
    correct_answer: 'm/s²',
    marks: 5,
    topic: 'Motion',
    chapter: 'Motion',
    difficulty: 'easy',
    explanation: 'Acceleration is defined as rate of change of velocity. SI unit of velocity is m/s and time is s, so SI unit of acceleration is (m/s)/s = m/s².'
  },
  {
    id: 'q1_2',
    exam_id: 'e1',
    question_text: 'A body travels a distance of 10 meters in exactly 2 seconds. What is its average speed?',
    options: ['2 m/s', '5 m/s', '20 m/s', '0.2 m/s'],
    correct_answer: '5 m/s',
    marks: 5,
    topic: 'Motion',
    chapter: 'Motion',
    difficulty: 'medium',
    explanation: 'Average speed = Total Distance / Total Time. Speed = 10m / 2s = 5 m/s.'
  },
  {
    id: 'q1_3',
    exam_id: 'e1',
    question_text: 'Which of the following represents the first equation of kinematics for final velocity (v), initial velocity (u), acceleration (a), and time (t)?',
    options: ['v = u + at', 'v = u - at', 'v² = u² + 2as', 's = ut + ½at²'],
    correct_answer: 'v = u + at',
    marks: 5,
    topic: 'Motion',
    chapter: 'Motion',
    difficulty: 'medium',
    explanation: 'The first equation of uniform acceleration kinematics is v = u + at, which relates velocity linearly with time.'
  },

  // Class 10: Electricity (e2)
  {
    id: 'q2_1',
    exam_id: 'e2',
    question_text: 'According to Ohm\'s Law, the electric current flowing through a conductor is directly proportional to...',
    options: ['Resistance', 'Potential Difference', 'Temperature', 'Length'],
    correct_answer: 'Potential Difference',
    marks: 5,
    topic: 'Electricity',
    chapter: 'Electricity',
    difficulty: 'easy',
    explanation: 'Ohm\'s law states that the current (I) through a conductor between two points is directly proportional to the voltage (V) or potential difference across the two points: I = V/R.'
  },
  {
    id: 'q2_2',
    exam_id: 'e2',
    question_text: 'What is the commercial unit of electrical energy?',
    options: ['Watt', 'Joule', 'Kilowatt-hour', 'Ampere-hour'],
    correct_answer: 'Kilowatt-hour',
    marks: 5,
    topic: 'Electricity',
    chapter: 'Electricity',
    difficulty: 'medium',
    explanation: 'The commercial unit of electricity is Kilowatt-hour (kWh), commonly known as a "unit". 1 kWh = 3.6 x 10^6 Joules.'
  },
  {
    id: 'q2_3',
    exam_id: 'e2',
    question_text: 'What is the equivalent resistance of two identical resistors of 4 ohms connected in parallel?',
    options: ['8 ohms', '4 ohms', '2 ohms', '1 ohm'],
    correct_answer: '2 ohms',
    marks: 5,
    topic: 'Electricity',
    chapter: 'Electricity',
    difficulty: 'medium',
    explanation: 'For parallel connection: 1/Rp = 1/R1 + 1/R2. Since R1 = R2 = 4 ohms, 1/Rp = 1/4 + 1/4 = 2/4 = 1/2. Therefore, Rp = 2 ohms.'
  },
  {
    id: 'q2_4',
    exam_id: 'e2',
    question_text: 'Which instrument is used to detect the presence of electric current in a circuit?',
    options: ['Voltmeter', 'Ammeter', 'Galvanometer', 'Rheostat'],
    correct_answer: 'Galvanometer',
    marks: 5,
    topic: 'Electricity',
    chapter: 'Electricity',
    difficulty: 'easy',
    explanation: 'A galvanometer is a highly sensitive instrument used to detect and indicate the presence and direction of minute electrical currents in a circuit.'
  },

  // Class 11 Medical: Laws of Motion (e3)
  {
    id: 'q3_1',
    exam_id: 'e3',
    question_text: 'A passenger in a moving bus falls forward when the bus brakes suddenly. This is due to...',
    options: ['Inertia of rest', 'Inertia of motion', 'Inertia of direction', 'Gravitational force'],
    correct_answer: 'Inertia of motion',
    marks: 10,
    topic: 'Laws of Motion',
    chapter: 'Laws of Motion',
    difficulty: 'easy',
    explanation: 'Due to the inertia of motion, the passenger\'s upper body continues to move forward in the state of motion even when the bus brakes and its lower support comes to rest.'
  },
  {
    id: 'q3_2',
    exam_id: 'e3',
    question_text: 'If the net force acting on a body is doubled while its mass is halved, what happens to its acceleration?',
    options: ['Remains same', 'Doubled', 'Four times', 'Halved'],
    correct_answer: 'Four times',
    marks: 10,
    topic: 'Laws of Motion',
    chapter: 'Laws of Motion',
    difficulty: 'hard',
    explanation: 'By Newton\'s second law, a = F/m. If force becomes 2F and mass becomes m/2, the new acceleration is a\' = (2F) / (m/2) = 4(F/m) = 4a.'
  },
  {
    id: 'q3_3',
    exam_id: 'e3',
    question_text: 'Which of the following mathematically expresses Newton\'s Second Law of Motion in terms of Force (F), Mass (m), and Acceleration (a)?',
    options: ['F = m/a', 'F = ma', 'F = m²a', 'F = a/m'],
    correct_answer: 'F = ma',
    marks: 10,
    topic: 'Laws of Motion',
    chapter: 'Laws of Motion',
    difficulty: 'easy',
    explanation: 'Newton\'s second law mathematically states that the net force applied to a body is equal to the product of its mass and its acceleration: F = ma.'
  },

  // Class 12 Non-Medical: Electrostatics (e4)
  {
    id: 'q4_1',
    exam_id: 'e4',
    question_text: 'What is the electric field intensity inside a hollow charged spherical conductor?',
    options: ['Infinite', 'Zero', 'Same as on the surface', 'Varies with distance'],
    correct_answer: 'Zero',
    marks: 10,
    topic: 'Electrostatics',
    chapter: 'Electrostatics',
    difficulty: 'medium',
    explanation: 'According to Gauss\'s Law, since there is no charge enclosed within the hollow spherical conductor (all charge resides on the outer surface), the electric field E inside is zero.'
  },
  {
    id: 'q4_2',
    exam_id: 'e4',
    question_text: 'The electrostatic force between two point charges is F. If the distance between them is doubled, what is the new force?',
    options: ['2F', 'F/2', '4F', 'F/4'],
    correct_answer: 'F/4',
    marks: 10,
    topic: 'Electrostatics',
    chapter: 'Electrostatics',
    difficulty: 'easy',
    explanation: 'Coulomb\'s Law states F is inversely proportional to r^2. If distance r is doubled (2r), force becomes proportional to 1/(2r)^2 = 1/(4r^2), which is F/4.'
  },
  {
    id: 'q4_3',
    exam_id: 'e4',
    question_text: 'What is the SI unit of electric capacitance?',
    options: ['Coulomb', 'Volt', 'Farad', 'Ohm'],
    correct_answer: 'Farad',
    marks: 10,
    topic: 'Electrostatics',
    chapter: 'Electrostatics',
    difficulty: 'easy',
    explanation: 'Capacitance is defined as C = Q/V. The SI unit of capacitance is Farad (F), named after Michael Faraday. 1 Farad = 1 Coulomb / Volt.'
  }
];

// Helper to initialize LocalStorage Simulation if empty
function initializeLocalStorage() {
  if (typeof window === 'undefined') return;
  
  if (!localStorage.getItem('phy_profiles')) {
    localStorage.setItem('phy_profiles', JSON.stringify(SEED_PROFILES));
  }
  if (!localStorage.getItem('phy_exams')) {
    localStorage.setItem('phy_exams', JSON.stringify(SEED_EXAMS));
  }
  if (!localStorage.getItem('phy_questions')) {
    localStorage.setItem('phy_questions', JSON.stringify(SEED_QUESTIONS));
  }
  if (!localStorage.getItem('phy_submissions')) {
    localStorage.setItem('phy_submissions', JSON.stringify([]));
  }
  if (!localStorage.getItem('phy_submission_answers')) {
    localStorage.setItem('phy_submission_answers', JSON.stringify([]));
  }
  if (!localStorage.getItem('phy_warnings')) {
    localStorage.setItem('phy_warnings', JSON.stringify([]));
  }
  if (!localStorage.getItem('phy_performance')) {
    localStorage.setItem('phy_performance', JSON.stringify([]));
  }
}

// Call initially
initializeLocalStorage();

// Standard storage getters
function getLocalItem<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : [];
}

function setLocalItem<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

// Unified db interaction class
export const db = {
  // =========================================================================
  // 1. AUTHENTICATION & PROFILES
  // =========================================================================
  async login(email: string): Promise<{ user: any; profile: Profile | null; error: string | null }> {
    if (isMockMode) {
      initializeLocalStorage();
      const profiles = getLocalItem<Profile>('phy_profiles');
      const profile = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      
      if (!profile) {
        return { user: null, profile: null, error: 'User profile not found.' };
      }
      
      // Store current user session in localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('phy_current_user', JSON.stringify(profile));
      }
      
      return { user: { id: profile.id, email: profile.email }, profile, error: null };
    } else {
      // Live Supabase Mode
      try {
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email,
          password: 'password123' // default password for development
        });
        
        if (authError) return { user: null, profile: null, error: authError.message };
        
        const { data: profile, error: profError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authData.user.id)
          .single();
          
        return { user: authData.user, profile: profile as Profile, error: profError ? profError.message : null };
      } catch (err: any) {
        return { user: null, profile: null, error: err.message };
      }
    }
  },

  async getCurrentUser(): Promise<Profile | null> {
    if (isMockMode) {
      if (typeof window === 'undefined') return null;
      const user = localStorage.getItem('phy_current_user');
      return user ? JSON.parse(user) : null;
    } else {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
        
      return profile as Profile;
    }
  },

  async logout(): Promise<void> {
    if (isMockMode) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('phy_current_user');
      }
    } else {
      await supabase.auth.signOut();
    }
  },

  async getProfile(id: string): Promise<Profile | null> {
    if (isMockMode) {
      const profiles = getLocalItem<Profile>('phy_profiles');
      return profiles.find(p => p.id === id) || null;
    } else {
      const { data } = await supabase.from('profiles').select('*').eq('id', id).single();
      return data as Profile;
    }
  },

  async updateProfile(id: string, updates: Partial<Profile>): Promise<Profile | null> {
    if (isMockMode) {
      const profiles = getLocalItem<Profile>('phy_profiles');
      const index = profiles.findIndex(p => p.id === id);
      if (index === -1) return null;
      
      const updatedProfile = { ...profiles[index], ...updates };
      profiles[index] = updatedProfile;
      setLocalItem('phy_profiles', profiles);
      
      // Update session if it's the active user
      if (typeof window !== 'undefined') {
        const sessionUser = localStorage.getItem('phy_current_user');
        if (sessionUser) {
          const userObj = JSON.parse(sessionUser);
          if (userObj.id === id) {
            localStorage.setItem('phy_current_user', JSON.stringify(updatedProfile));
          }
        }
      }
      return updatedProfile;
    } else {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Profile;
    }
  },

  async getAllStudents(): Promise<Profile[]> {
    if (isMockMode) {
      const profiles = getLocalItem<Profile>('phy_profiles');
      return profiles.filter(p => p.role === 'student');
    } else {
      const { data } = await supabase.from('profiles').select('*').eq('role', 'student');
      return (data || []) as Profile[];
    }
  },

  // =========================================================================
  // 2. EXAMS & QUESTIONS
  // =========================================================================
  async getExams(classLevel?: number, stream?: 'medical' | 'non_medical' | null): Promise<Exam[]> {
    if (isMockMode) {
      const exams = getLocalItem<Exam>('phy_exams');
      return exams.filter(e => {
        // Teachers see all. Students see published exams filtered by class/stream
        if (classLevel === undefined) return true; // list all for teacher
        
        const classMatch = e.class_level === classLevel;
        const streamMatch = e.stream === null || e.stream === undefined || e.stream === stream;
        const publishedMatch = e.status === 'published';
        return classMatch && streamMatch && publishedMatch;
      });
    } else {
      let query = supabase.from('exams').select('*');
      
      if (classLevel !== undefined) {
        query = query.eq('status', 'published').eq('class_level', classLevel);
        if (stream) {
          query = query.or(`stream.is.null,stream.eq.${stream}`);
        } else {
          query = query.is('stream', null);
        }
      }
      const { data } = await query;
      return (data || []) as Exam[];
    }
  },

  async getExamById(id: string): Promise<Exam | null> {
    if (isMockMode) {
      const exams = getLocalItem<Exam>('phy_exams');
      const exam = exams.find(e => e.id === id);
      if (!exam) return null;
      
      const questions = getLocalItem<Question>('phy_questions');
      const examQuestions = questions.filter(q => q.exam_id === id);
      return { ...exam, questions: examQuestions };
    } else {
      const { data: exam } = await supabase.from('exams').select('*').eq('id', id).single();
      if (!exam) return null;
      
      const { data: questions } = await supabase.from('questions').select('*').eq('exam_id', id);
      return { ...exam, questions: questions || [] } as Exam;
    }
  },

  async createExam(exam: Omit<Exam, 'id' | 'total_marks'>): Promise<Exam> {
    if (isMockMode) {
      const exams = getLocalItem<Exam>('phy_exams');
      const newExam: Exam = {
        ...exam,
        id: 'e_' + Math.random().toString(36).substr(2, 9),
        total_marks: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      exams.push(newExam);
      setLocalItem('phy_exams', exams);
      return newExam;
    } else {
      const { data, error } = await supabase
        .from('exams')
        .insert([exam])
        .select()
        .single();
      if (error) throw error;
      return data as Exam;
    }
  },

  async updateExam(id: string, updates: Partial<Exam>): Promise<Exam | null> {
    if (isMockMode) {
      const exams = getLocalItem<Exam>('phy_exams');
      const index = exams.findIndex(e => e.id === id);
      if (index === -1) return null;
      
      const updatedExam = { ...exams[index], ...updates, updated_at: new Date().toISOString() };
      exams[index] = updatedExam;
      setLocalItem('phy_exams', exams);
      return updatedExam;
    } else {
      const { data, error } = await supabase
        .from('exams')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Exam;
    }
  },

  async deleteExam(id: string): Promise<boolean> {
    if (isMockMode) {
      const exams = getLocalItem<Exam>('phy_exams');
      const filtered = exams.filter(e => e.id !== id);
      setLocalItem('phy_exams', filtered);
      
      // Cascade delete questions
      const questions = getLocalItem<Question>('phy_questions');
      const filteredQ = questions.filter(q => q.exam_id !== id);
      setLocalItem('phy_questions', filteredQ);
      
      return true;
    } else {
      const { error } = await supabase.from('exams').delete().eq('id', id);
      return !error;
    }
  },

  // =========================================================================
  // 3. QUESTION BUILDER
  // =========================================================================
  async addQuestion(question: Omit<Question, 'id'>): Promise<Question> {
    if (isMockMode) {
      const questions = getLocalItem<Question>('phy_questions');
      const newQuestion: Question = {
        ...question,
        id: 'q_' + Math.random().toString(36).substr(2, 9),
        created_at: new Date().toISOString()
      };
      questions.push(newQuestion);
      setLocalItem('phy_questions', questions);
      
      // Auto-update exam total marks
      this.recalculateMockExamMarks(question.exam_id);
      
      return newQuestion;
    } else {
      const { data, error } = await supabase
        .from('questions')
        .insert([question])
        .select()
        .single();
      if (error) throw error;
      return data as Question;
    }
  },

  async updateQuestion(id: string, updates: Partial<Question>): Promise<Question | null> {
    if (isMockMode) {
      const questions = getLocalItem<Question>('phy_questions');
      const index = questions.findIndex(q => q.id === id);
      if (index === -1) return null;
      
      const updatedQ = { ...questions[index], ...updates };
      questions[index] = updatedQ;
      setLocalItem('phy_questions', questions);
      
      // Auto-update exam total marks
      this.recalculateMockExamMarks(updatedQ.exam_id);
      return updatedQ;
    } else {
      const { data, error } = await supabase
        .from('questions')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Question;
    }
  },

  async deleteQuestion(id: string): Promise<boolean> {
    if (isMockMode) {
      const questions = getLocalItem<Question>('phy_questions');
      const q = questions.find(item => item.id === id);
      if (!q) return false;
      
      const filtered = questions.filter(item => item.id !== id);
      setLocalItem('phy_questions', filtered);
      
      this.recalculateMockExamMarks(q.exam_id);
      return true;
    } else {
      const { error } = await supabase.from('questions').delete().eq('id', id);
      return !error;
    }
  },

  recalculateMockExamMarks(examId: string) {
    const questions = getLocalItem<Question>('phy_questions');
    const examQuestions = questions.filter(q => q.exam_id === examId);
    const sum = examQuestions.reduce((acc, current) => acc + current.marks, 0);
    
    const exams = getLocalItem<Exam>('phy_exams');
    const idx = exams.findIndex(e => e.id === examId);
    if (idx !== -1) {
      exams[idx].total_marks = sum;
      setLocalItem('phy_exams', exams);
    }
  },

  // =========================================================================
  // 4. ACTIVE EXAMS & SUBMISSIONS
  // =========================================================================
  async startSubmission(examId: string, studentId: string): Promise<Submission> {
    if (isMockMode) {
      const submissions = getLocalItem<Submission>('phy_submissions');
      
      // Delete any in-progress submissions for this exam/student to avoid duplicate active runs
      const filteredSubmissions = submissions.filter(s => !(s.exam_id === examId && s.student_id === studentId && s.status === 'in_progress'));
      
      const newSubmission: Submission = {
        id: 'sub_' + Math.random().toString(36).substr(2, 9),
        exam_id: examId,
        student_id: studentId,
        started_at: new Date().toISOString(),
        score: 0,
        percentage: 0,
        warnings_count: 0,
        auto_submitted: false,
        status: 'in_progress'
      };
      
      filteredSubmissions.push(newSubmission);
      setLocalItem('phy_submissions', filteredSubmissions);
      return newSubmission;
    } else {
      // Clean up previous dead submissions if they exist
      await supabase.from('submissions').delete().eq('exam_id', examId).eq('student_id', studentId).eq('status', 'in_progress');
      
      const { data, error } = await supabase
        .from('submissions')
        .insert([{ exam_id: examId, student_id: studentId, status: 'in_progress' }])
        .select()
        .single();
      if (error) throw error;
      return data as Submission;
    }
  },

  async saveAnswer(submissionId: string, questionId: string, examId: string, studentId: string, selectedAnswer: string, timeSpentSeconds: number): Promise<boolean> {
    if (isMockMode) {
      const answers = getLocalItem<SubmissionAnswer>('phy_submission_answers');
      const index = answers.findIndex(a => a.submission_id === submissionId && a.question_id === questionId);
      
      if (index === -1) {
        answers.push({
          id: 'ans_' + Math.random().toString(36).substr(2, 9),
          submission_id: submissionId,
          exam_id: examId,
          student_id: studentId,
          question_id: questionId,
          selected_answer: selectedAnswer,
          marks_obtained: 0,
          time_spent_seconds: timeSpentSeconds,
          created_at: new Date().toISOString()
        });
      } else {
        answers[index].selected_answer = selectedAnswer;
        answers[index].time_spent_seconds += timeSpentSeconds;
      }
      setLocalItem('phy_submission_answers', answers);
      return true;
    } else {
      // Upsert answer in Supabase
      const { data: existing } = await supabase
        .from('submission_answers')
        .select('id, time_spent_seconds')
        .eq('submission_id', submissionId)
        .eq('question_id', questionId)
        .maybeSingle();
        
      if (existing) {
        const { error } = await supabase
          .from('submission_answers')
          .update({
            selected_answer: selectedAnswer,
            time_spent_seconds: (existing.time_spent_seconds || 0) + timeSpentSeconds
          })
          .eq('id', existing.id);
        return !error;
      } else {
        const { error } = await supabase
          .from('submission_answers')
          .insert([{
            submission_id: submissionId,
            exam_id: examId,
            student_id: studentId,
            question_id: questionId,
            selected_answer: selectedAnswer,
            time_spent_seconds: timeSpentSeconds
          }]);
        return !error;
      }
    }
  },

  async submitExam(submissionId: string, autoSubmitted = false): Promise<Submission | null> {
    if (isMockMode) {
      const submissions = getLocalItem<Submission>('phy_submissions');
      const sIndex = submissions.findIndex(s => s.id === submissionId);
      if (sIndex === -1) return null;
      
      const submission = submissions[sIndex];
      if (submission.status !== 'in_progress') return submission; // already graded
      
      submission.status = autoSubmitted ? 'auto_submitted' : 'submitted';
      submission.auto_submitted = autoSubmitted;
      submission.submitted_at = new Date().toISOString();

      const questions = getLocalItem<Question>('phy_questions').filter(q => q.exam_id === submission.exam_id);
      const answers = getLocalItem<SubmissionAnswer>('phy_submission_answers');
      const student = getLocalItem<Profile>('phy_profiles').find(p => p.id === submission.student_id);
      
      let totalScore = 0;
      const examMaxMarks = questions.reduce((acc, curr) => acc + curr.marks, 0);

      // Perform trigger operations
      questions.forEach(q => {
        const ansIndex = answers.findIndex(a => a.submission_id === submissionId && a.question_id === q.id);
        let itemStatus: 'correct' | 'wrong' | 'not_answered' = 'not_answered';
        let itemMarks = 0;

        if (ansIndex === -1) {
          answers.push({
            id: 'ans_' + Math.random().toString(36).substr(2, 9),
            submission_id: submissionId,
            exam_id: submission.exam_id,
            student_id: submission.student_id,
            question_id: q.id,
            selected_answer: null,
            correct_answer: q.correct_answer,
            answer_status: 'not_answered',
            marks_obtained: 0,
            time_spent_seconds: 0,
            created_at: new Date().toISOString()
          });
        } else {
          const ans = answers[ansIndex];
          const selected = ans.selected_answer;
          
          if (!selected || selected.trim() === '') {
            itemStatus = 'not_answered';
            itemMarks = 0;
          } else if (selected === q.correct_answer) {
            itemStatus = 'correct';
            itemMarks = q.marks;
          } else {
            itemStatus = 'wrong';
            itemMarks = 0;
          }

          answers[ansIndex].correct_answer = q.correct_answer;
          answers[ansIndex].answer_status = itemStatus;
          answers[ansIndex].marks_obtained = itemMarks;
        }

        totalScore += itemMarks;

        // Upsert student topic performance stats
        if (student) {
          const performance = getLocalItem<TopicPerformance>('phy_performance');
          const perfIndex = performance.findIndex(p => p.student_id === student.id && p.topic.toLowerCase() === q.topic?.toLowerCase());
          
          if (perfIndex === -1) {
            performance.push({
              id: 'perf_' + Math.random().toString(36).substr(2, 9),
              student_id: student.id,
              class_level: student.class_level || 9,
              stream: student.stream || null,
              topic: q.topic || 'General Physics',
              total_questions: 1,
              correct_count: itemStatus === 'correct' ? 1 : 0,
              wrong_count: itemStatus === 'wrong' ? 1 : 0,
              not_answered_count: itemStatus === 'not_answered' ? 1 : 0,
              accuracy_percentage: itemStatus === 'correct' ? 100 : 0
            });
          } else {
            const p = performance[perfIndex];
            p.total_questions += 1;
            p.correct_count += itemStatus === 'correct' ? 1 : 0;
            p.wrong_count += itemStatus === 'wrong' ? 1 : 0;
            p.not_answered_count += itemStatus === 'not_answered' ? 1 : 0;
            p.accuracy_percentage = Math.round((p.correct_count / p.total_questions) * 100);
            performance[perfIndex] = p;
          }
          setLocalItem('phy_performance', performance);
        }
      });

      submission.score = totalScore;
      submission.percentage = examMaxMarks > 0 ? Math.round((totalScore / examMaxMarks) * 100) : 0;
      
      submissions[sIndex] = submission;
      setLocalItem('phy_submissions', submissions);
      setLocalItem('phy_submission_answers', answers);
      return submission;
    } else {
      // Update status to trigger PostgreSQL grading
      const { data, error } = await supabase
        .from('submissions')
        .update({ 
          status: autoSubmitted ? 'auto_submitted' : 'submitted',
          auto_submitted: autoSubmitted,
          submitted_at: new Date().toISOString()
        })
        .eq('id', submissionId)
        .select()
        .single();
      if (error) throw error;
      return data as Submission;
    }
  },

  async logWarning(submissionId: string, studentId: string, examId: string, warningType: 'tab_switch' | 'fullscreen_exit' | 'window_blur', warningMessage: string): Promise<number> {
    if (isMockMode) {
      const warnings = getLocalItem<ExamWarning>('phy_warnings');
      const newWarning: ExamWarning = {
        id: 'w_' + Math.random().toString(36).substr(2, 9),
        submission_id: submissionId,
        student_id: studentId,
        exam_id: examId,
        warning_type: warningType,
        warning_message: warningMessage,
        created_at: new Date().toISOString()
      };
      warnings.push(newWarning);
      setLocalItem('phy_warnings', warnings);

      // Increment warning count on submission
      const submissions = getLocalItem<Submission>('phy_submissions');
      const idx = submissions.findIndex(s => s.id === submissionId);
      let count = 1;
      if (idx !== -1) {
        submissions[idx].warnings_count += 1;
        count = submissions[idx].warnings_count;
        setLocalItem('phy_submissions', submissions);
      }
      return count;
    } else {
      // Insert warning
      await supabase.from('exam_warnings').insert([{
        submission_id: submissionId,
        student_id: studentId,
        exam_id: examId,
        warning_type: warningType,
        warning_message: warningMessage
      }]);

      // Increment warnings count in database (since it is an update)
      const { data: sub } = await supabase.from('submissions').select('warnings_count').eq('id', submissionId).single();
      const nextCount = (sub?.warnings_count || 0) + 1;
      
      await supabase.from('submissions').update({ warnings_count: nextCount }).eq('id', submissionId);
      return nextCount;
    }
  },

  // =========================================================================
  // 5. SUBMISSIONS ANALYTICS & REPORTS
  // =========================================================================
  async getSubmissionById(id: string): Promise<{ submission: Submission; answers: SubmissionAnswer[] } | null> {
    if (isMockMode) {
      const submissions = getLocalItem<Submission>('phy_submissions');
      const sub = submissions.find(s => s.id === id);
      if (!sub) return null;

      const exams = getLocalItem<Exam>('phy_exams');
      const exam = exams.find(e => e.id === sub.exam_id);
      
      const students = getLocalItem<Profile>('phy_profiles');
      const student = students.find(st => st.id === sub.student_id);

      const joinedSub: Submission = {
        ...sub,
        exam_title: exam?.title || 'Physics Assessment',
        student_name: student?.full_name || 'Student',
        student_email: student?.email || '',
        topic: exam?.topic || 'General'
      };

      const allAnswers = getLocalItem<SubmissionAnswer>('phy_submission_answers');
      const subAnswers = allAnswers.filter(a => a.submission_id === id);
      const questions = getLocalItem<Question>('phy_questions');

      const joinedAnswers = subAnswers.map(ans => {
        const q = questions.find(item => item.id === ans.question_id);
        return {
          ...ans,
          question_text: q?.question_text || 'Physics Question',
          options: q?.options || [],
          explanation: q?.explanation || ''
        };
      });

      return { submission: joinedSub, answers: joinedAnswers };
    } else {
      const { data: submission } = await supabase.from('submissions').select('*, exams(title, topic), profiles(full_name, email)').eq('id', id).single();
      if (!submission) return null;

      const { data: answers } = await supabase.from('submission_answers').select('*, questions(question_text, options, explanation)').eq('submission_id', id);
      
      // Flatten the returns for seamless page binding
      const joinedSub: Submission = {
        ...submission,
        exam_title: (submission as any).exams?.title,
        topic: (submission as any).exams?.topic,
        student_name: (submission as any).profiles?.full_name,
        student_email: (submission as any).profiles?.email
      };

      const joinedAnswers = (answers || []).map((ans: any) => ({
        ...ans,
        question_text: ans.questions?.question_text,
        options: ans.questions?.options,
        explanation: ans.questions?.explanation
      }));

      return { submission: joinedSub, answers: joinedAnswers };
    }
  },

  async getSubmissionsForStudent(studentId: string): Promise<Submission[]> {
    if (isMockMode) {
      const submissions = getLocalItem<Submission>('phy_submissions').filter(s => s.student_id === studentId);
      const exams = getLocalItem<Exam>('phy_exams');
      
      return submissions.map(sub => {
        const e = exams.find(item => item.id === sub.exam_id);
        return {
          ...sub,
          exam_title: e?.title || 'Physics Test',
          topic: e?.topic || 'Physics Topic'
        };
      }).sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime());
    } else {
      const { data } = await supabase
        .from('submissions')
        .select('*, exams(title, topic)')
        .eq('student_id', studentId)
        .order('started_at', { ascending: false });
        
      return (data || []).map((s: any) => ({
        ...s,
        exam_title: s.exams?.title,
        topic: s.exams?.topic
      })) as Submission[];
    }
  },

  async getSubmissionsForTeacher(teacherId: string): Promise<Submission[]> {
    if (isMockMode) {
      const submissions = getLocalItem<Submission>('phy_submissions');
      const exams = getLocalItem<Exam>('phy_exams').filter(e => e.teacher_id === teacherId);
      const examIds = exams.map(e => e.id);
      
      const teacherSubmissions = submissions.filter(s => examIds.includes(s.exam_id));
      const students = getLocalItem<Profile>('phy_profiles');

      return teacherSubmissions.map(sub => {
        const e = exams.find(item => item.id === sub.exam_id);
        const st = students.find(item => item.id === sub.student_id);
        return {
          ...sub,
          exam_title: e?.title || 'Physics Test',
          student_name: st?.full_name || 'Student',
          student_email: st?.email || ''
        };
      }).sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime());
    } else {
      const { data } = await supabase
        .from('submissions')
        .select('*, exams!inner(title, teacher_id), profiles(full_name, email)')
        .eq('exams.teacher_id', teacherId)
        .order('started_at', { ascending: false });

      return (data || []).map((s: any) => ({
        ...s,
        exam_title: s.exams?.title,
        student_name: s.profiles?.full_name,
        student_email: s.profiles?.email
      })) as Submission[];
    }
  },

  async getStudentTopicPerformance(studentId: string): Promise<TopicPerformance[]> {
    if (isMockMode) {
      return getLocalItem<TopicPerformance>('phy_performance').filter(p => p.student_id === studentId);
    } else {
      const { data } = await supabase.from('student_topic_performance').select('*').eq('student_id', studentId);
      return (data || []) as TopicPerformance[];
    }
  },

  async getAllPerformance(): Promise<TopicPerformance[]> {
    if (isMockMode) {
      return getLocalItem<TopicPerformance>('phy_performance');
    } else {
      const { data } = await supabase.from('student_topic_performance').select('*');
      return (data || []) as TopicPerformance[];
    }
  },

  async getWarningsForExam(examId: string): Promise<ExamWarning[]> {
    if (isMockMode) {
      return getLocalItem<ExamWarning>('phy_warnings').filter(w => w.exam_id === examId);
    } else {
      const { data } = await supabase.from('exam_warnings').select('*, profiles(full_name)').eq('exam_id', examId);
      return (data || []) as ExamWarning[];
    }
  },

  // =========================================================================
  // 6. STORAGE & ASSET MANAGEMENT
  // =========================================================================
  async uploadQuestionImage(file: File, classLevel: number, topicName: string): Promise<{ url: string | null; path: string | null; error: string | null }> {
    if (isMockMode) {
      const sanitizedTopic = topicName.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const path = `question-images/class-${classLevel}/${sanitizedTopic}/${file.name}`;
      
      const randomId = Math.floor(Math.random() * 1000);
      const url = `https://picsum.photos/id/${randomId % 100 + 40}/600/400`;
      
      return { url, path, error: null };
    } else {
      try {
        const sanitizedTopic = topicName.toLowerCase().replace(/[^a-z0-9]/g, '-');
        const path = `class-${classLevel}/${sanitizedTopic}/${Date.now()}-${file.name}`;
        
        const { data, error } = await supabase.storage
          .from('question-images')
          .upload(path, file, { cacheControl: '3600', upsert: true });

        if (error) return { url: null, path: null, error: error.message };

        // Generate signed URL
        const { data: urlData, error: signError } = await supabase.storage
          .from('question-images')
          .createSignedUrl(path, 60 * 60 * 24); // 24 hours validity

        if (signError) return { url: null, path: data.path, error: signError.message };

        return { url: urlData.signedUrl, path: data.path, error: null };
      } catch (err: any) {
        return { url: null, path: null, error: err.message };
      }
    }
  },

  async getSignedImageUrl(path: string): Promise<string> {
    if (isMockMode) {
      return path.startsWith('http') ? path : `https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=600&q=80`;
    } else {
      const { data, error } = await supabase.storage
        .from('question-images')
        .createSignedUrl(path, 60 * 60 * 2); // 2 hours
      if (error) return '';
      return data.signedUrl;
    }
  }
};
