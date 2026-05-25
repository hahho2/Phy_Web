# Online Physics Exam Platform (MCQ-Only Edition)

A premium, distraction-free **Online Physics Exam Platform** designed for high school school students from Class 9 to Class 12. Built for seamless execution on **Vercel Free Tier** and **Supabase Free Tier**.

---

## 🌟 Core Platform Highlights

- **Anti-Cheating Secure Guard**: Enforces secure fullscreen testing, Page Visibility monitoring (tab-switching), and window blur locks. Suspicious infractions are permanently logged in the database, with auto-submit locks executing after 3 warnings.
- **Dynamic Weakness Analytics**: Auto-calculates student conceptual mastery class-wide and student-wise on-submit via database triggers, tracking topic accuracies over time (charted using Recharts).
- **Automatic Scoring**: Securely compares option selections against the correct values utilizing PostgreSQL database trigger functions.
- **Private Image Storage**: Image diagrams are hosted in a secure Supabase storage bucket (`question-images`) using signed, short-lived tokens to protect test materials.

---

## 🚀 Environment Prerequisites

Create a `.env.local` file in your root folder (refer to `.env.example` as a template):

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

> [!NOTE]
> **Dual-Mode System**: If no keys are supplied or if default placeholders are present, the application gracefully activates **Local Simulation Mode**, utilizing seed data and `localStorage` to simulate the full PostgreSQL triggers, warning captures, and image loaders. This ensures you can fully test the entire system instantly without a live Supabase project!

---

## ⚡ Setup Instructions (Live Supabase)

### 1. Database Setup
1. Go to your **Supabase Dashboard** -> **SQL Editor**.
2. Copy and paste the contents of `supabase/migration.sql` and click **Run**. This establishes all 7 optimized tables, B-tree indexes, RLS policies, and automated score-calculation triggers.
3. (Optional) Paste and run the contents of `supabase/seed.sql` to populate high-quality sample physics exams, questions, and mock credentials for immediate review.

### 2. Storage Setup
1. Go to your **Supabase Dashboard** -> **Storage**.
2. Click **New Bucket** and name it `question-images`.
3. Set the bucket privacy toggle to **Private** (do NOT make it public, signed URLs are used to guarantee student verification).

---

## 💻 Local Development Run

Install the necessary dependencies and run the Next.js compilation:

```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Available Development Seed Credentials

You can instantly log in as any of the pre-configured accounts directly from the login screen:

| Role | Grade Level | Stream | Email Address | Password |
| :--- | :--- | :--- | :--- | :--- |
| **Teacher / Admin** | Department Head | N/A | `teacher@physics.com` | `password123` |
| **Student 1** | Class 9 | General | `student9@physics.com` | `password123` |
| **Student 2** | Class 10 | General | `student10@physics.com` | `password123` |
| **Student 3** | Class 11 | Medical | `student11m@physics.com` | `password123` |
| **Student 4** | Class 12 | Non-Medical | `student12n@physics.com` | `password123` |

---

## 🌐 Deploy to Vercel Free Tier

1. Push your project codebase to a public/private **GitHub** repository.
2. Log in to your [Vercel Dashboard](https://vercel.com) and click **Add New Project**.
3. Import your GitHub repository.
4. In the **Environment Variables** accordion, paste your three keys:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Click **Deploy**. Vercel will bundle, compile, and publish your secure Physics Exam Portal globally in under 2 minutes!
