/*
  # Seed Data for Flying Club

  ## Sample data for testing and demonstration
  
  1. Sample aircraft
  2. Sample user profiles and roles
  3. Sample students and instructors
  4. Sample bookings and lessons
  5. Sample endorsements
*/

-- Insert sample aircraft
insert into aircraft (
  registration, aircraft_type, manufacturer, model, year_built,
  hobbs_time, tach_time, hire_rate_dual, hire_rate_solo,
  maintenance_due_hours, maintenance_due_date, annual_due_date
) values 
  ('VH-ABC', 'C152', 'Cessna', '152', 1980, 5247.3, 4892.1, 180.00, 150.00, 5300.0, '2024-03-15', '2024-08-30'),
  ('VH-DEF', 'C172', 'Cessna', '172', 1985, 8934.7, 8123.4, 220.00, 190.00, 9000.0, '2024-04-20', '2024-09-15'),
  ('VH-GHI', 'PA28', 'Piper', 'Cherokee 140', 1978, 6789.2, 6234.8, 200.00, 170.00, 6850.0, '2024-05-10', '2024-10-05'),
  ('VH-JKL', 'C172', 'Cessna', '172SP', 2003, 3456.1, 3124.7, 250.00, 220.00, 3500.0, '2024-06-01', '2024-11-20');

-- Note: User profiles will be created through the application's auth system
-- These are sample data structures that would be created during registration

-- Sample endorsement types that would be used in the system
insert into endorsements (
  id, student_id, endorsement_type, issued_by, issued_date, expires_date, notes
) values 
  (uuid_generate_v4(), uuid_generate_v4(), 'Passenger Carrying', null, '2023-06-15', '2025-06-15', 'Initial passenger endorsement'),
  (uuid_generate_v4(), uuid_generate_v4(), 'Cross Country', null, '2023-08-20', null, 'Cross country navigation endorsement'),
  (uuid_generate_v4(), uuid_generate_v4(), 'Radio Operator', null, '2023-05-10', '2026-05-10', 'Aeronautical radio operator certificate');

-- Sample syllabus stages that would be used for tracking
create table if not exists syllabus_stages (
  id uuid default uuid_generate_v4() primary key,
  stage_number integer not null,
  stage_name text not null,
  description text,
  exercises text[],
  min_dual_hours decimal(5,2),
  min_solo_hours decimal(5,2),
  created_at timestamptz default now()
);

insert into syllabus_stages (stage_number, stage_name, description, exercises, min_dual_hours, min_solo_hours) values
  (1, 'Effects of Controls', 'Introduction to aircraft controls and basic handling', ARRAY['Familiarisation', 'Effects of controls', 'Taxiing'], 2.0, 0.0),
  (2, 'Straight and Level', 'Basic straight and level flight', ARRAY['Straight and level', 'Climbing', 'Descending'], 3.0, 0.0),
  (3, 'Turning', 'Medium level turns', ARRAY['Level turns', 'Climbing turns', 'Descending turns'], 2.0, 0.0),
  (4, 'Circuit Training', 'Airport circuit procedures', ARRAY['Normal circuit', 'Circuit emergencies', 'Radio procedures'], 5.0, 0.0),
  (5, 'First Solo', 'First supervised solo flight', ARRAY['Solo circuit'], 10.0, 1.0),
  (6, 'Advanced Handling', 'Stalling and advanced maneuvers', ARRAY['Stalling', 'Steep turns', 'Forced landings'], 3.0, 2.0),
  (7, 'Navigation', 'Cross country navigation', ARRAY['Map reading', 'Navigation', 'Diversions'], 5.0, 3.0),
  (8, 'Instrument Flying', 'Basic instrument procedures', ARRAY['Instrument scanning', 'Unusual attitudes', 'Limited panel'], 3.0, 0.0),
  (9, 'Night Flying', 'Night flying procedures', ARRAY['Night circuits', 'Night navigation'], 2.0, 1.0),
  (10, 'Flight Test', 'Preparation for flight test', ARRAY['Flight test preparation', 'Mock flight tests'], 3.0, 5.0);

-- Create a view for active bookings with aircraft details
create or replace view active_bookings as
select 
  b.*,
  a.registration,
  a.aircraft_type,
  p_student.first_name as student_first_name,
  p_student.last_name as student_last_name,
  p_instructor.first_name as instructor_first_name,
  p_instructor.last_name as instructor_last_name
from bookings b
join aircraft a on a.id = b.aircraft_id
left join students s on s.id = b.student_id
left join profiles p_student on p_student.id = s.user_id
left join instructors i on i.id = b.instructor_id
left join profiles p_instructor on p_instructor.id = i.user_id
where b.status in ('confirmed', 'tentative')
  and b.start_time >= now() - interval '1 day';

-- Create a view for student progress summary
create or replace view student_progress as
select 
  s.id as student_id,
  p.first_name,
  p.last_name,
  s.ra_aus_id,
  s.current_syllabus_stage,
  s.total_dual_hours,
  s.total_solo_hours,
  s.total_dual_hours + s.total_solo_hours as total_hours,
  count(l.id) as total_lessons,
  max(l.lesson_date) as last_lesson_date,
  count(e.id) as endorsement_count
from students s
join profiles p on p.id = s.user_id
left join lessons l on l.student_id = s.id
left join endorsements e on e.student_id = s.id and e.is_current = true
group by s.id, p.first_name, p.last_name, s.ra_aus_id, s.current_syllabus_stage, s.total_dual_hours, s.total_solo_hours;

-- Create a view for aircraft utilisation
create or replace view aircraft_utilisation as
select 
  a.id,
  a.registration,
  a.aircraft_type,
  a.status,
  count(b.id) as total_bookings_this_month,
  coalesce(sum(
    case when b.start_time >= date_trunc('month', now()) 
    then extract(epoch from (b.end_time - b.start_time)) / 3600
    else 0 end
  ), 0) as hours_booked_this_month,
  a.hobbs_time,
  case when a.maintenance_due_hours is not null 
    then a.maintenance_due_hours - a.hobbs_time 
    else null 
  end as hours_until_maintenance
from aircraft a
left join bookings b on b.aircraft_id = a.id
group by a.id, a.registration, a.aircraft_type, a.status, a.hobbs_time, a.maintenance_due_hours;