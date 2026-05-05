create extension if not exists "pgcrypto";

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  work_email text not null,
  website text,
  business_type text not null,
  monthly_budget text not null,
  primary_goal text not null,
  current_problem text not null,
  timeline text not null,
  score int not null,
  status text not null check (status in ('hot', 'warm', 'cold'))
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);
create index if not exists leads_work_email_idx on public.leads (work_email);