-- Sardar Patel University — Alumni Connect (Supabase PostgreSQL Schema)
-- Run this in Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- Automatic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Users (linked to Firebase Auth via firebase_uid)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  firebase_uid text unique,
  name text not null,
  first_name text,
  last_name text,
  email text not null unique,
  role text not null check (role in ('student', 'alumni', 'admin')),
  phone text,
  graduation_year integer,
  department text,
  branch text,
  student_id text,
  current_company text,
  current_position text,
  location text,
  skills text[] not null default '{}',
  linkedin_url text,
  portfolio_url text,
  bio text,
  profile jsonb not null default '{}'::jsonb,
  is_verified boolean not null default false,
  is_active boolean not null default true,
  last_login timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_users_role_active on public.users (role, is_active);
create index if not exists idx_users_firebase_uid on public.users (firebase_uid);
create index if not exists idx_users_last_login on public.users (last_login desc);
create index if not exists idx_users_graduation_year on public.users (graduation_year);
create index if not exists idx_users_department on public.users (department);

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

-- 2. Student <-> Alumni Connections
create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.users(id) on delete cascade,
  recipient_id uuid not null references public.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  note text not null default '',
  requested_at timestamptz not null default now(),
  accepted_at timestamptz,
  unique (requester_id, recipient_id)
);

create index if not exists idx_connections_requester on public.connections (requester_id, status);
create index if not exists idx_connections_recipient on public.connections (recipient_id, status);

-- 3. Jobs
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  location text not null,
  type text not null check (type in ('full-time', 'part-time', 'internship', 'contract', 'remote')),
  experience text not null check (experience in ('entry-level', 'mid-level', 'senior-level', 'executive')),
  salary jsonb not null default '{}'::jsonb,
  description text not null,
  requirements jsonb not null default '[]'::jsonb,
  responsibilities jsonb not null default '[]'::jsonb,
  skills jsonb not null default '[]'::jsonb,
  application_deadline timestamptz not null,
  application_link text not null,
  posted_by uuid not null references public.users(id) on delete cascade,
  is_active boolean not null default true,
  views integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_jobs_active_deadline on public.jobs (is_active, application_deadline desc);
create index if not exists idx_jobs_posted_by on public.jobs (posted_by);

drop trigger if exists trg_jobs_updated_at on public.jobs;
create trigger trg_jobs_updated_at
  before update on public.jobs
  for each row execute function public.set_updated_at();

-- 4. Job Applications
create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'accepted', 'rejected')),
  applied_at timestamptz not null default now(),
  unique (job_id, user_id)
);

create index if not exists idx_job_applications_job on public.job_applications (job_id);
create index if not exists idx_job_applications_user on public.job_applications (user_id);

-- 5. University MOUs
create table if not exists public.mous (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  partner_organization text not null,
  start_date timestamptz not null,
  end_date timestamptz not null,
  document_url text not null,
  category text not null check (category in ('academic', 'research', 'industry', 'international', 'training', 'other')),
  status text not null default 'active' check (status in ('active', 'expired', 'pending', 'terminated')),
  contact_person jsonb not null default '{}'::jsonb,
  benefits jsonb not null default '[]'::jsonb,
  objectives jsonb not null default '[]'::jsonb,
  added_by uuid not null references public.users(id) on delete cascade,
  is_active boolean not null default true,
  views integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_mous_active on public.mous (is_active, status, end_date);

drop trigger if exists trg_mous_updated_at on public.mous;
create trigger trg_mous_updated_at
  before update on public.mous
  for each row execute function public.set_updated_at();

-- 6. Events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  date timestamptz not null,
  time text not null,
  duration integer not null,
  location text not null,
  type text not null check (type in ('seminar', 'workshop', 'webinar', 'meetup', 'meeting', 'conference', 'networking', 'other')),
  mode text not null check (mode in ('online', 'offline', 'hybrid')),
  max_participants integer,
  current_participants integer not null default 0,
  registration_deadline timestamptz not null,
  registration_link text,
  agenda jsonb not null default '[]'::jsonb,
  speakers jsonb not null default '[]'::jsonb,
  report text,
  target_audience jsonb not null default '["all"]'::jsonb,
  organized_by uuid not null references public.users(id) on delete cascade,
  is_active boolean not null default true,
  is_completed boolean not null default false,
  images jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_events_active_date on public.events (is_active, date);

drop trigger if exists trg_events_updated_at on public.events;
create trigger trg_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

-- 7. Event Attendees
create table if not exists public.event_attendees (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  registered_at timestamptz not null default now(),
  attended boolean not null default false,
  unique (event_id, user_id)
);

create index if not exists idx_event_attendees_event on public.event_attendees (event_id);
create index if not exists idx_event_attendees_user on public.event_attendees (user_id);

-- 8. Notices
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  category text not null check (category in ('academic', 'placement', 'general', 'urgent', 'achievement', 'reminder')),
  priority text not null check (priority in ('low', 'medium', 'high', 'urgent')),
  target_audience jsonb not null default '["all"]'::jsonb,
  author_id uuid not null references public.users(id) on delete cascade,
  attachments jsonb not null default '[]'::jsonb,
  publish_date timestamptz not null default now(),
  expiry_date timestamptz,
  is_active boolean not null default true,
  is_pinned boolean not null default false,
  views integer not null default 0,
  tags jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notices_active_pinned on public.notices (is_active, is_pinned desc, publish_date desc);

drop trigger if exists trg_notices_updated_at on public.notices;
create trigger trg_notices_updated_at
  before update on public.notices
  for each row execute function public.set_updated_at();

-- 9. Direct Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.users(id) on delete cascade,
  recipient_id uuid not null references public.users(id) on delete cascade,
  subject text not null,
  content text not null,
  is_read boolean not null default false,
  read_at timestamptz,
  reply_to uuid references public.messages(id) on delete set null,
  attachments jsonb not null default '[]'::jsonb,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  is_deleted boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_messages_participants on public.messages (sender_id, recipient_id, created_at desc);
create index if not exists idx_messages_recipient_unread on public.messages (recipient_id, is_read, is_deleted);

drop trigger if exists trg_messages_updated_at on public.messages;
create trigger trg_messages_updated_at
  before update on public.messages
  for each row execute function public.set_updated_at();

-- 10. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  type text not null check (type in ('info', 'success', 'warning', 'error', 'job', 'event', 'notice', 'connection_request')),
  recipient_id uuid not null references public.users(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  related_entity text,
  related_entity_id text,
  is_read boolean not null default false,
  read_at timestamptz,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  action_url text,
  expires_at timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notifications_recipient on public.notifications (recipient_id, is_read, created_at desc);

drop trigger if exists trg_notifications_updated_at on public.notifications;
create trigger trg_notifications_updated_at
  before update on public.notifications
  for each row execute function public.set_updated_at();

-- 11. Storage bucket for user avatars (publicly readable)
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- 12. Ensure service_role has full privileges on all tables & sequences
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
