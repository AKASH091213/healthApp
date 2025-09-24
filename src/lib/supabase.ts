import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'admin' | 'clinic' | 'volunteer' | 'community';

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  location: string;
  created_at: string;
  updated_at: string;
}

export interface HealthReport {
  id: string;
  reporter_id: string;
  type: 'symptom' | 'test_result' | 'environmental' | 'outbreak';
  title: string;
  description: string;
  location: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'verified' | 'resolved';
  metadata: any;
  created_at: string;
  updated_at: string;
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  type: 'warning' | 'danger' | 'info';
  target_roles: UserRole[];
  location: string;
  active: boolean;
  created_by: string;
  created_at: string;
}