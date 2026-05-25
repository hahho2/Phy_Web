-- Seed file for Online Physics Exam Platform (MCQ-Only Edition)
-- Installs seed teacher and students across Class 9 to 12
-- Inserts direct auth credentials and populates exams & questions

-- =========================================================================
-- 1. SEED AUTH USERS AND PUBLIC PROFILES
-- =========================================================================

-- We use a pre-hashed bcrypt hash of 'password123'
-- Hash: '$2a$10$7zV.y7L21HlB3t5Cq6D8O.zZ6f6R3c8mPz9tE7X5A9y9Z8s7h6mDe' = password123

INSERT INTO auth.users (
  id, instance_id, email, encrypted_password, email_confirmed_at, 
  raw_app_meta_data, raw_user_meta_data, role, aud, created_at, updated_at
) VALUES 
  -- Teacher
  ('c11e74f8-1111-4444-aaaa-111111111111', '00000000-0000-0000-0000-000000000000', 'teacher@physics.com', 
   '$2a$10$7zV.y7L21HlB3t5Cq6D8O.zZ6f6R3c8mPz9tE7X5A9y9Z8s7h6mDe', now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Dr. Vikram Sarabhai","role":"teacher"}', 
   'authenticated', 'authenticated', now(), now()),
  
  -- Student Class 9
  ('c11e74f8-9999-4444-aaaa-999999999999', '00000000-0000-0000-0000-000000000000', 'student9@physics.com', 
   '$2a$10$7zV.y7L21HlB3t5Cq6D8O.zZ6f6R3c8mPz9tE7X5A9y9Z8s7h6mDe', now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Aryabhata Saha","role":"student"}', 
   'authenticated', 'authenticated', now(), now()),
   
  -- Student Class 10
  ('c11e74f8-1010-4444-aaaa-101010101010', '00000000-0000-0000-0000-000000000000', 'student10@physics.com', 
   '$2a$10$7zV.y7L21HlB3t5Cq6D8O.zZ6f6R3c8mPz9tE7X5A9y9Z8s7h6mDe', now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"C.V. Raman","role":"student"}', 
   'authenticated', 'authenticated', now(), now()),
   
  -- Student Class 11 Medical
  ('c11e74f8-1111-4444-bbbb-111111111111', '00000000-0000-0000-0000-000000000000', 'student11m@physics.com', 
   '$2a$10$7zV.y7L21HlB3t5Cq6D8O.zZ6f6R3c8mPz9tE7X5A9y9Z8s7h6mDe', now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Homi Bhabha","role":"student"}', 
   'authenticated', 'authenticated', now(), now()),
   
  -- Student Class 12 Non-Medical
  ('c11e74f8-1212-4444-bbbb-121212121212', '00000000-0000-0000-0000-000000000000', 'student12n@physics.com', 
   '$2a$10$7zV.y7L21HlB3t5Cq6D8O.zZ6f6R3c8mPz9tE7X5A9y9Z8s7h6mDe', now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"S.N. Bose","role":"student"}', 
   'authenticated', 'authenticated', now(), now())
ON CONFLICT (id) DO NOTHING;

-- Explicitly ensure public profiles table is populated (handles case if trigger was bypassed)
INSERT INTO public.profiles (id, email, full_name, role, class_level, stream, status) VALUES
  ('c11e74f8-1111-4444-aaaa-111111111111', 'teacher@physics.com', 'Dr. Vikram Sarabhai', 'teacher', null, null, 'active'),
  ('c11e74f8-9999-4444-aaaa-999999999999', 'student9@physics.com', 'Aryabhata Saha', 'student', 9, null, 'active'),
  ('c11e74f8-1010-4444-aaaa-101010101010', 'student10@physics.com', 'C.V. Raman', 'student', 10, null, 'active'),
  ('c11e74f8-1111-4444-bbbb-111111111111', 'student11m@physics.com', 'Homi Bhabha', 'student', 11, 'medical', 'active'),
  ('c11e74f8-1212-4444-bbbb-121212121212', 'student12n@physics.com', 'S.N. Bose', 'student', 12, 'non_medical', 'active')
ON CONFLICT (id) DO UPDATE SET 
  class_level = EXCLUDED.class_level,
  stream = EXCLUDED.stream,
  role = EXCLUDED.role;

-- =========================================================================
-- 2. SEED EXAMS
-- =========================================================================

-- Exam 1: Class 9 Motion
INSERT INTO public.exams (id, teacher_id, title, subject, class_level, stream, topic, duration_minutes, status, show_result) VALUES
  ('e9999999-9999-4444-aaaa-999999999999', 'c11e74f8-1111-4444-aaaa-111111111111', 
   'Motion and Kinematics Mid-Term', 'Physics', 9, null, 'Motion', 15, 'published', true)
ON CONFLICT (id) DO NOTHING;

-- Exam 2: Class 10 Electricity
INSERT INTO public.exams (id, teacher_id, title, subject, class_level, stream, topic, duration_minutes, status, show_result) VALUES
  ('e1010101-1010-4444-aaaa-101010101010', 'c11e74f8-1111-4444-aaaa-111111111111', 
   'Electricity & Circuit Networks', 'Physics', 10, null, 'Electricity', 20, 'published', true)
ON CONFLICT (id) DO NOTHING;

-- Exam 3: Class 11 Medical Laws of Motion
INSERT INTO public.exams (id, teacher_id, title, subject, class_level, stream, topic, duration_minutes, status, show_result) VALUES
  ('e1111111-1111-4444-bbbb-111111111111', 'c11e74f8-1111-4444-aaaa-111111111111', 
   'Dynamics & Laws of Motion', 'Physics', 11, 'medical', 'Laws of Motion', 30, 'published', true)
ON CONFLICT (id) DO NOTHING;

-- Exam 4: Class 12 Non-Medical Electrostatics
INSERT INTO public.exams (id, teacher_id, title, subject, class_level, stream, topic, duration_minutes, status, show_result) VALUES
  ('e1212121-1212-4444-bbbb-121212121212', 'c11e74f8-1111-4444-aaaa-111111111111', 
   'Electrostatic Potentials & Fields', 'Physics', 12, 'non_medical', 'Electrostatics', 30, 'published', true)
ON CONFLICT (id) DO NOTHING;

-- Exam 5: Draft Exam (Class 12 Non-Medical Semiconductors)
INSERT INTO public.exams (id, teacher_id, title, subject, class_level, stream, topic, duration_minutes, status, show_result) VALUES
  ('e5555555-5555-4444-bbbb-555555555555', 'c11e74f8-1111-4444-aaaa-111111111111', 
   'Semiconductor Devices & Gates', 'Physics', 12, 'non_medical', 'Semiconductor Electronics', 45, 'draft', true)
ON CONFLICT (id) DO NOTHING;


-- =========================================================================
-- 3. SEED QUESTIONS (Strictly MCQ only)
-- =========================================================================

-- 3.1. Questions for Exam 1: Class 9 Motion (3 MCQ questions, total marks will auto-calculate to 15)
INSERT INTO public.questions (exam_id, question_text, options, correct_answer, marks, topic, chapter, difficulty, explanation) VALUES
  ('e9999999-9999-4444-aaaa-999999999999', 
   'What is the SI unit of acceleration?', 
   '["m/s", "m/s²", "m*s", "km/h"]', 
   'm/s²', 
   5, 
   'Motion', 
   'Motion', 
   'easy', 
   'Acceleration is defined as rate of change of velocity. SI unit of velocity is m/s and time is s, so SI unit of acceleration is (m/s)/s = m/s².'),

  ('e9999999-9999-4444-aaaa-999999999999', 
   'A body travels a distance of 10 meters in exactly 2 seconds. What is its average speed?', 
   '["2 m/s", "5 m/s", "20 m/s", "0.2 m/s"]', 
   '5 m/s', 
   5, 
   'Motion', 
   'Motion', 
   'medium', 
   'Average speed = Total Distance / Total Time. Speed = 10m / 2s = 5 m/s.'),

  ('e9999999-9999-4444-aaaa-999999999999', 
   'Which of the following represents the first equation of kinematics for final velocity (v), initial velocity (u), acceleration (a), and time (t)?', 
   '["v = u + at", "v = u - at", "v² = u² + 2as", "s = ut + ½at²"]', 
   'v = u + at', 
   5, 
   'Motion', 
   'Motion', 
   'medium', 
   'The first equation of uniform acceleration kinematics is v = u + at, which relates velocity linearly with time.');

-- 3.2. Questions for Exam 2: Class 10 Electricity (4 MCQ questions, total marks will auto-calculate to 20)
INSERT INTO public.questions (exam_id, question_text, options, correct_answer, marks, topic, chapter, difficulty, explanation) VALUES
  ('e1010101-1010-4444-aaaa-101010101010', 
   'According to Ohm''s Law, the electric current flowing through a conductor is directly proportional to...', 
   '["Resistance", "Potential Difference", "Temperature", "Length"]', 
   'Potential Difference', 
   5, 
   'Electricity', 
   'Electricity', 
   'easy', 
   'Ohm''s law states that the current (I) through a conductor between two points is directly proportional to the voltage (V) or potential difference across the two points: I = V/R.'),

  ('e1010101-1010-4444-aaaa-101010101010', 
   'What is the commercial unit of electrical energy?', 
   '["Watt", "Joule", "Kilowatt-hour", "Ampere-hour"]', 
   'Kilowatt-hour', 
   5, 
   'Electricity', 
   'Electricity', 
   'medium', 
   'The commercial unit of electricity is Kilowatt-hour (kWh), commonly known as a "unit". 1 kWh = 3.6 x 10^6 Joules.'),

  ('e1010101-1010-4444-aaaa-101010101010', 
   'What is the equivalent resistance of two identical resistors of 4 ohms connected in parallel?', 
   '["8 ohms", "4 ohms", "2 ohms", "1 ohm"]', 
   '2 ohms', 
   5, 
   'Electricity', 
   'Electricity', 
   'medium', 
   'For parallel connection: 1/Rp = 1/R1 + 1/R2. Since R1 = R2 = 4 ohms, 1/Rp = 1/4 + 1/4 = 2/4 = 1/2. Therefore, Rp = 2 ohms.'),

  ('e1010101-1010-4444-aaaa-101010101010', 
   'Which instrument is used to detect the presence of electric current in a circuit?', 
   '["Voltmeter", "Ammeter", "Galvanometer", "Rheostat"]', 
   'Galvanometer', 
   5, 
   'Electricity', 
   'Electricity', 
   'easy', 
   'A galvanometer is a highly sensitive instrument used to detect and indicate the presence and direction of minute electrical currents in a circuit.');

-- 3.3. Questions for Exam 3: Class 11 Medical Laws of Motion (3 MCQ questions, total marks will auto-calculate to 30)
INSERT INTO public.questions (exam_id, question_text, options, correct_answer, marks, topic, chapter, difficulty, explanation) VALUES
  ('e1111111-1111-4444-bbbb-111111111111', 
   'A passenger in a moving bus falls forward when the bus brakes suddenly. This is due to...', 
   '["Inertia of rest", "Inertia of motion", "Inertia of direction", "Gravitational force"]', 
   'Inertia of motion', 
   10, 
   'Laws of Motion', 
   'Laws of Motion', 
   'easy', 
   'Due to the inertia of motion, the passenger''s upper body continues to move forward in the state of motion even when the bus brakes and its lower support comes to rest.'),

  ('e1111111-1111-4444-bbbb-111111111111', 
   'If the net force acting on a body is doubled while its mass is halved, what happens to its acceleration?', 
   '["Remains same", "Doubled", "Four times", "Halved"]', 
   'Four times', 
   10, 
   'Laws of Motion', 
   'Laws of Motion', 
   'hard', 
   'By Newton''s second law, a = F/m. If force becomes 2F and mass becomes m/2, the new acceleration is a'' = (2F) / (m/2) = 4(F/m) = 4a.'),

  ('e1111111-1111-4444-bbbb-111111111111', 
   'Which of the following mathematically expresses Newton''s Second Law of Motion in terms of Force (F), Mass (m), and Acceleration (a)?', 
   '["F = m/a", "F = ma", "F = m²a", "F = a/m"]', 
   'F = ma', 
   10, 
   'Laws of Motion', 
   'Laws of Motion', 
   'easy', 
   'Newton''s second law mathematically states that the net force applied to a body is equal to the product of its mass and its acceleration: F = ma.');

-- 3.4. Questions for Exam 4: Class 12 Non-Medical Electrostatics (3 MCQ questions, total marks will auto-calculate to 30)
INSERT INTO public.questions (exam_id, question_text, options, correct_answer, marks, topic, chapter, difficulty, explanation) VALUES
  ('e1212121-1212-4444-bbbb-121212121212', 
   'What is the electric field intensity inside a hollow charged spherical conductor?', 
   '["Infinite", "Zero", "Same as on the surface", "Varies with distance"]', 
   'Zero', 
   10, 
   'Electrostatics', 
   'Electrostatics', 
   'medium', 
   'According to Gauss''s Law, since there is no charge enclosed within the hollow spherical conductor (all charge resides on the outer surface), the electric field E inside is zero.'),

  ('e1212121-1212-4444-bbbb-121212121212', 
   'The electrostatic force between two point charges is F. If the distance between them is doubled, what is the new force?', 
   '["2F", "F/2", "4F", "F/4"]', 
   'F/4', 
   10, 
   'Electrostatics', 
   'Electrostatics', 
   'easy', 
   'Coulomb''s Law states F is inversely proportional to r^2. If distance r is doubled (2r), force becomes proportional to 1/(2r)^2 = 1/(4r^2), which is F/4.'),

  ('e1212121-1212-4444-bbbb-121212121212', 
   'What is the SI unit of electric capacitance?', 
   '["Coulomb", "Volt", "Farad", "Ohm"]', 
   'Farad', 
   10, 
   'Electrostatics', 
   'Electrostatics', 
   'easy', 
   'Capacitance is defined as C = Q/V. The SI unit of capacitance is Farad (F), named after Michael Faraday. 1 Farad = 1 Coulomb / Volt.');
