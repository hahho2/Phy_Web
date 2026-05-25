import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Detect if we should use local simulation (mock mode)
// Activated if environment variables are missing or default placeholders
export const isMockMode = 
  !supabaseUrl || 
  !supabaseAnonKey || 
  supabaseUrl.includes('mock-project') || 
  supabaseUrl.includes('your-supabase');

// Set up the real client if possible, otherwise use a placeholder client object
export const supabase = !isMockMode 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null as any;

if (isMockMode) {
  console.log('Physics Platform: Running in Local Simulation (Offline Mock) Mode. Data persists in localStorage.');
} else {
  console.log('Physics Platform: Running in Live Supabase Mode.');
}
