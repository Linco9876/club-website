import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: 'admin' | 'cfi' | 'instructor' | 'student' | 'dispatcher' | 'member' | 'maintenance';
          first_name: string;
          last_name: string;
          email: string;
          phone: string | null;
          emergency_contact: any;
          mfa_enabled: boolean;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      aircraft: {
        Row: {
          id: string;
          registration: string;
          aircraft_type: string;
          manufacturer: string | null;
          model: string | null;
          year_built: number | null;
          hobbs_time: number;
          tach_time: number;
          status: 'serviceable' | 'unserviceable' | 'maintenance' | 'grounded';
          maintenance_due_hours: number | null;
          maintenance_due_date: string | null;
          annual_due_date: string | null;
          hire_rate_dual: number | null;
          hire_rate_solo: number | null;
          fuel_capacity: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['aircraft']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['aircraft']['Insert']>;
      };
      students: {
        Row: {
          id: string;
          user_id: string;
          ra_aus_id: string | null;
          casa_id: string | null;
          medical_class: string | null;
          medical_expiry: string | null;
          asic_expiry: string | null;
          wwcc_expiry: string | null;
          current_syllabus_stage: string | null;
          total_dual_hours: number;
          total_solo_hours: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['students']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['students']['Insert']>;
      };
      bookings: {
        Row: {
          id: string;
          start_time: string;
          end_time: string;
          aircraft_id: string | null;
          student_id: string | null;
          instructor_id: string | null;
          purpose: string;
          status: 'confirmed' | 'tentative' | 'cancelled' | 'completed' | 'no_show';
          notes: string | null;
          created_by: string | null;
          recurring_pattern: any;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['bookings']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['bookings']['Insert']>;
      };
      lessons: {
        Row: {
          id: string;
          booking_id: string | null;
          student_id: string;
          instructor_id: string | null;
          aircraft_id: string;
          lesson_date: string;
          syllabus_stage: string | null;
          exercises_planned: string[];
          exercises_completed: string[];
          weather_conditions: string | null;
          wind_conditions: string | null;
          aerodromes_visited: string[];
          flight_type: string;
          hobbs_start: number | null;
          hobbs_end: number | null;
          tach_start: number | null;
          tach_end: number | null;
          air_time: number | null;
          ground_time: number | null;
          instructor_notes: string | null;
          student_performance: any;
          areas_for_improvement: string | null;
          next_lesson_plan: string | null;
          student_signature_url: string | null;
          instructor_signature_url: string | null;
          is_solo: boolean;
          is_first_solo: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['lessons']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['lessons']['Insert']>;
      };
    };
  };
};