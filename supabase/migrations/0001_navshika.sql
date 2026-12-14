create extension if not exists pgcrypto;
create table if not exists public.incident_reports(id uuid primary key default gen_random_uuid(),created_at timestamptz not null default now(),name text,age integer,phone text,email text,location text,incident_type text not null,story text not null,status text not null default 'new' check(status in('new','reviewing','referred','closed')));
create table if not exists public.counselling_requests(id uuid primary key default gen_random_uuid(),created_at timestamptz not null default now(),preferred_name text,contact text not null,preferred_date date,preferred_time text,session_format text,notes text,status text not null default 'new' check(status in('new','contacted','confirmed','closed')));
alter table public.incident_reports enable row level security; alter table public.counselling_requests enable row level security;
revoke all on public.incident_reports from anon,authenticated; revoke all on public.counselling_requests from anon,authenticated;
grant all on public.incident_reports to service_role; grant all on public.counselling_requests to service_role;
-- Do not add admin read policies until Supabase Auth + verified staff-role checks are implemented.
