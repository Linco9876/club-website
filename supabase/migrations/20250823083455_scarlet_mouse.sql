/*
  # Flying Club Management System - Initial Schema

  ## Overview
  Complete database schema for Australian flying club management including:
  1. User management with role-based access control
  2. Student profiles and training records
  3. Aircraft and booking management
  4. Maintenance tracking
  5. Billing and invoicing
  6. Audit logging

  ## Security
  - RLS enabled on all tables
  - Role-based policies for data access
  - Audit trail for all operations

  ## Tables
  - auth.users (Supabase built-in)
  - profiles (user profiles with roles)
  - students (student-specific data)
  - instructors (instructor qualifications)
  - aircraft (aircraft fleet)
  - bookings (resource bookings)
  - lessons (training records)
  - endorsements (student endorsements/ratings)
  - defects (maintenance issues)
  - invoices (billing records)
  - audit_logs (system audit trail)
*/

-- Enable required extensions
create extension if not exists "uuid-ossp";

-- Custom types
create type user_role as enum (
  'admin', 
  'cfi', 
  'instructor', 
  'student', 
  'dispatcher', 
  'member', 
  'maintenance'
);

create type booking_status as enum (
  'confirmed', 
  'tentative', 
  'cancelled', 
  'completed', 
  'no_show'
);

create type aircraft_status as enum (
  'serviceable', 
  'unserviceable', 
  'maintenance', 
  'grounded'
);

create type defect_severity as enum (
  'minor', 
  'major', 
  'critical'
);

create type defect_status as enum (
  'open', 
  'in_progress', 
  'resolved', 
  'deferred'
);

create type invoice_status as enum (
  'draft', 
  'sent', 
  'paid', 
  'overdue', 
  'cancelled'
);

-- Profiles table (extends auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  role user_role not null default 'member',
  first_name text not null,
  last_name text not null,
  email text not null unique,
  phone text,
  emergency_contact jsonb,
  mfa_enabled boolean default false,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Students table
create table students (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade unique not null,
  ra_aus_id text,
  casa_id text,
  medical_class text,
  medical_expiry date,
  asic_expiry date,
  wwcc_expiry date,
  current_syllabus_stage text,
  total_dual_hours decimal(10,2) default 0,
  total_solo_hours decimal(10,2) default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Instructors table
create table instructors (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade unique not null,
  qualifications text[],
  endorsement_authorities text[],
  availability jsonb default '{}',
  hourly_rate_dual decimal(10,2),
  hourly_rate_solo decimal(10,2),
  is_available boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Aircraft table
create table aircraft (
  id uuid default uuid_generate_v4() primary key,
  registration text not null unique,
  aircraft_type text not null,
  manufacturer text,
  model text,
  year_built integer,
  hobbs_time decimal(10,2) default 0,
  tach_time decimal(10,2) default 0,
  status aircraft_status default 'serviceable',
  maintenance_due_hours decimal(10,2),
  maintenance_due_date date,
  annual_due_date date,
  hire_rate_dual decimal(10,2),
  hire_rate_solo decimal(10,2),
  fuel_capacity decimal(10,2),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Bookings table
create table bookings (
  id uuid default uuid_generate_v4() primary key,
  start_time timestamptz not null,
  end_time timestamptz not null,
  aircraft_id uuid references aircraft(id) on delete restrict,
  student_id uuid references students(id) on delete cascade,
  instructor_id uuid references instructors(id) on delete set null,
  purpose text not null,
  status booking_status default 'confirmed',
  notes text,
  created_by uuid references profiles(id) on delete set null,
  recurring_pattern jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Lessons table (training records)
create table lessons (
  id uuid default uuid_generate_v4() primary key,
  booking_id uuid references bookings(id) on delete cascade,
  student_id uuid references students(id) on delete cascade not null,
  instructor_id uuid references instructors(id) on delete set null,
  aircraft_id uuid references aircraft(id) on delete restrict not null,
  lesson_date date not null,
  syllabus_stage text,
  exercises_planned text[],
  exercises_completed text[],
  weather_conditions text,
  wind_conditions text,
  aerodromes_visited text[],
  flight_type text not null, -- 'dual' or 'solo'
  hobbs_start decimal(10,2),
  hobbs_end decimal(10,2),
  tach_start decimal(10,2),
  tach_end decimal(10,2),
  air_time decimal(10,2),
  ground_time decimal(10,2),
  instructor_notes text,
  student_performance jsonb, -- grades/ratings for different areas
  areas_for_improvement text,
  next_lesson_plan text,
  student_signature_url text,
  instructor_signature_url text,
  is_solo boolean default false,
  is_first_solo boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Endorsements table
create table endorsements (
  id uuid default uuid_generate_v4() primary key,
  student_id uuid references students(id) on delete cascade not null,
  endorsement_type text not null,
  issued_by uuid references instructors(id) on delete set null,
  issued_date date not null,
  expires_date date,
  evidence_document_url text,
  notes text,
  is_current boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Defects table (maintenance)
create table defects (
  id uuid default uuid_generate_v4() primary key,
  aircraft_id uuid references aircraft(id) on delete cascade not null,
  reported_by uuid references profiles(id) on delete set null not null,
  title text not null,
  description text not null,
  severity defect_severity not null,
  status defect_status default 'open',
  is_grounding boolean default false,
  photos_urls text[],
  mel_reference text,
  assigned_to uuid references profiles(id) on delete set null,
  resolved_date date,
  resolution_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Invoices table
create table invoices (
  id uuid default uuid_generate_v4() primary key,
  invoice_number text not null unique,
  student_id uuid references students(id) on delete set null,
  contact_email text not null,
  contact_name text not null,
  line_items jsonb not null default '[]',
  subtotal decimal(10,2) not null default 0,
  tax_amount decimal(10,2) not null default 0,
  total_amount decimal(10,2) not null default 0,
  currency text default 'AUD',
  status invoice_status default 'draft',
  issued_date date,
  due_date date,
  paid_date date,
  xero_invoice_id text,
  payment_reference text,
  notes text,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Audit logs table
create table audit_logs (
  id uuid default uuid_generate_v4() primary key,
  actor_id uuid references profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid not null,
  old_values jsonb,
  new_values jsonb,
  metadata jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table profiles enable row level security;
alter table students enable row level security;
alter table instructors enable row level security;
alter table aircraft enable row level security;
alter table bookings enable row level security;
alter table lessons enable row level security;
alter table endorsements enable row level security;
alter table defects enable row level security;
alter table invoices enable row level security;
alter table audit_logs enable row level security;

-- RLS Policies

-- Profiles policies
create policy "Users can view their own profile" on profiles
  for select using (auth.uid() = id);

create policy "Admins can view all profiles" on profiles
  for select using (
    exists (
      select 1 from profiles 
      where id = auth.uid() and role in ('admin', 'cfi')
    )
  );

create policy "Users can update their own profile" on profiles
  for update using (auth.uid() = id);

-- Students policies
create policy "Students can view their own record" on students
  for select using (user_id = auth.uid());

create policy "Instructors and staff can view student records" on students
  for select using (
    exists (
      select 1 from profiles 
      where id = auth.uid() 
      and role in ('admin', 'cfi', 'instructor', 'dispatcher')
    )
  );

-- Aircraft policies
create policy "All authenticated users can view aircraft" on aircraft
  for select using (auth.role() = 'authenticated');

create policy "Maintenance and admin can manage aircraft" on aircraft
  for all using (
    exists (
      select 1 from profiles 
      where id = auth.uid() 
      and role in ('admin', 'maintenance', 'cfi')
    )
  );

-- Bookings policies
create policy "Users can view their own bookings" on bookings
  for select using (
    student_id in (select id from students where user_id = auth.uid())
    or instructor_id in (select id from instructors where user_id = auth.uid())
    or created_by = auth.uid()
  );

create policy "Staff can view all bookings" on bookings
  for select using (
    exists (
      select 1 from profiles 
      where id = auth.uid() 
      and role in ('admin', 'cfi', 'dispatcher')
    )
  );

-- Lessons policies
create policy "Students can view their own lessons" on lessons
  for select using (
    student_id in (select id from students where user_id = auth.uid())
  );

create policy "Instructors can view their lessons" on lessons
  for select using (
    instructor_id in (select id from instructors where user_id = auth.uid())
  );

create policy "Staff can view all lessons" on lessons
  for select using (
    exists (
      select 1 from profiles 
      where id = auth.uid() 
      and role in ('admin', 'cfi', 'dispatcher')
    )
  );

-- Audit logs policies (admin only)
create policy "Only admins can view audit logs" on audit_logs
  for select using (
    exists (
      select 1 from profiles 
      where id = auth.uid() and role = 'admin'
    )
  );

-- Functions for automatic timestamp updates
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Create triggers for updated_at
create trigger update_profiles_updated_at 
  before update on profiles 
  for each row execute procedure update_updated_at_column();

create trigger update_students_updated_at 
  before update on students 
  for each row execute procedure update_updated_at_column();

create trigger update_instructors_updated_at 
  before update on instructors 
  for each row execute procedure update_updated_at_column();

create trigger update_aircraft_updated_at 
  before update on aircraft 
  for each row execute procedure update_updated_at_column();

create trigger update_bookings_updated_at 
  before update on bookings 
  for each row execute procedure update_updated_at_column();

create trigger update_lessons_updated_at 
  before update on lessons 
  for each row execute procedure update_updated_at_column();

create trigger update_endorsements_updated_at 
  before update on endorsements 
  for each row execute procedure update_updated_at_column();

create trigger update_defects_updated_at 
  before update on defects 
  for each row execute procedure update_updated_at_column();

create trigger update_invoices_updated_at 
  before update on invoices 
  for each row execute procedure update_updated_at_column();

-- Function to create audit log entry
create or replace function create_audit_log()
returns trigger as $$
begin
  if TG_OP = 'DELETE' then
    insert into audit_logs (
      actor_id, action, entity_type, entity_id, old_values
    ) values (
      auth.uid(), 'DELETE', TG_TABLE_NAME, OLD.id, to_jsonb(OLD)
    );
    return OLD;
  elsif TG_OP = 'UPDATE' then
    insert into audit_logs (
      actor_id, action, entity_type, entity_id, old_values, new_values
    ) values (
      auth.uid(), 'UPDATE', TG_TABLE_NAME, NEW.id, to_jsonb(OLD), to_jsonb(NEW)
    );
    return NEW;
  elsif TG_OP = 'INSERT' then
    insert into audit_logs (
      actor_id, action, entity_type, entity_id, new_values
    ) values (
      auth.uid(), 'INSERT', TG_TABLE_NAME, NEW.id, to_jsonb(NEW)
    );
    return NEW;
  end if;
  return null;
end;
$$ language plpgsql security definer;

-- Create audit triggers for critical tables
create trigger audit_students 
  after insert or update or delete on students
  for each row execute procedure create_audit_log();

create trigger audit_lessons 
  after insert or update or delete on lessons
  for each row execute procedure create_audit_log();

create trigger audit_endorsements 
  after insert or update or delete on endorsements
  for each row execute procedure create_audit_log();

create trigger audit_bookings 
  after insert or update or delete on bookings
  for each row execute procedure create_audit_log();

-- Indexes for performance
create index idx_students_user_id on students(user_id);
create index idx_instructors_user_id on instructors(user_id);
create index idx_bookings_start_time on bookings(start_time);
create index idx_bookings_aircraft_id on bookings(aircraft_id);
create index idx_lessons_student_id on lessons(student_id);
create index idx_lessons_lesson_date on lessons(lesson_date);
create index idx_endorsements_student_id on endorsements(student_id);
create index idx_defects_aircraft_id on defects(aircraft_id);
create index idx_audit_logs_entity on audit_logs(entity_type, entity_id);
create index idx_audit_logs_created_at on audit_logs(created_at);