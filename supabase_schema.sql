-- =============================================================================
-- FloodResQ AI — Supabase schema
-- =============================================================================
-- Run this entire file in your Supabase project's SQL Editor
-- (Dashboard -> SQL Editor -> New Query -> paste this -> Run).
-- =============================================================================

-- Enable the extension that generates UUIDs (usually already on by default).
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Table: emergency_requests
-- -----------------------------------------------------------------------------
create table if not exists emergency_requests (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null,
  phone              text not null,
  location           text not null,
  latitude           double precision,
  longitude          double precision,
  people_count       integer not null default 1,
  description        text not null,
  help_required      jsonb default '[]'::jsonb,
  priority           text not null default 'MEDIUM',
  emergency_type     text,
  ai_reason          text,
  required_resources jsonb default '[]'::jsonb,
  status             text not null default 'Pending',
  created_at         timestamp with time zone default now()
);

-- Helpful indexes for the dashboard's filtering / sorting.
create index if not exists idx_emergency_requests_priority on emergency_requests (priority);
create index if not exists idx_emergency_requests_status on emergency_requests (status);
create index if not exists idx_emergency_requests_created_at on emergency_requests (created_at desc);

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
-- This is a hackathon demo without user accounts, so we keep access simple:
-- anyone with the public "anon" key can insert a report, read all reports,
-- and update a report's status (for the admin dashboard). For a real
-- production deployment you would restrict update/delete to authenticated
-- responder accounts.

alter table emergency_requests enable row level security;

create policy "Public can insert emergency reports"
  on emergency_requests for insert
  to anon
  with check (true);

create policy "Public can read emergency reports"
  on emergency_requests for select
  to anon
  using (true);

create policy "Public can update emergency status"
  on emergency_requests for update
  to anon
  using (true)
  with check (true);

-- -----------------------------------------------------------------------------
-- Sample / demo data (matches the app's built-in demo cases)
-- -----------------------------------------------------------------------------
insert into emergency_requests
  (name, phone, location, latitude, longitude, people_count, description,
   help_required, priority, emergency_type, ai_reason, required_resources, status)
values
  ('Ravi Menon', '9876543210', 'Thrissur', 10.5276, 76.2144, 4,
   'Water has entered our house. My elderly father is sick and needs urgent medicine.',
   '["Rescue","Medical","Medicine"]',
   'CRITICAL', 'Medical + Rescue',
   'A sick elderly person is trapped in a flooded building and requires immediate assistance.',
   '["Rescue team","Medical assistance","Medicine"]', 'Pending'),

  ('Anjali Pillai', '9847012345', 'Kochi', 9.9312, 76.2673, 6,
   'Our family is trapped on the first floor and water level is rising.',
   '["Rescue"]',
   'CRITICAL', 'Rescue',
   'The family is trapped with rapidly rising water levels, an immediate life risk.',
   '["Rescue team","Boat"]', 'Assigned'),

  ('Suresh Kumar', '9744098765', 'Alappuzha', 9.4981, 76.3388, 10,
   'We need drinking water and food supplies.',
   '["Food","Water"]',
   'HIGH', 'Food + Water',
   'A group of 10 people is without essential supplies. Not immediately life-threatening, but urgent.',
   '["Food supplies","Drinking water"]', 'In Progress'),

  ('Meera Nair', '9633001122', 'Ernakulam', 9.9816, 76.2999, 3,
   'Flood water is around our house but we are safe for now.',
   '["Water"]',
   'MEDIUM', 'Flood Assistance',
   'The reporters are currently safe; situation should be monitored, not urgent rescue.',
   '["Monitoring","Drinking water"]', 'Pending');
