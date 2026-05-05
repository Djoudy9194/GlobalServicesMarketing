create extension if not exists "pgcrypto";

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin', false);
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

alter table public.leads
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists company_name text,
  add column if not exists phone text,
  add column if not exists source text not null default 'contact_form',
  add column if not exists pipeline_stage text not null default 'inbox',
  add column if not exists priority text not null default 'medium',
  add column if not exists priority_score integer not null default 0,
  add column if not exists estimated_value numeric(12,2) not null default 0,
  add column if not exists assigned_to text,
  add column if not exists next_follow_up_at timestamptz,
  add column if not exists last_activity_at timestamptz,
  add column if not exists score_band text not null default 'warm';

alter table public.leads drop constraint if exists leads_status_check;
alter table public.leads add constraint leads_status_check check (status in ('new', 'qualified', 'proposal', 'won', 'lost', 'nurturing'));
alter table public.leads add constraint leads_stage_check check (pipeline_stage in ('inbox', 'discovery', 'strategy', 'proposal', 'negotiation', 'closed'));
alter table public.leads add constraint leads_priority_check check (priority in ('low', 'medium', 'high', 'urgent'));
alter table public.leads add constraint leads_score_band_check check (score_band in ('cold', 'warm', 'hot'));

create table if not exists public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  body text not null,
  author_name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lead_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  type text not null,
  description text not null,
  actor_name text not null,
  metadata jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lead_follow_ups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  due_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'processing', 'completed', 'failed')),
  attempts integer not null default 0,
  last_error text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.assignment_rules (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  assignee_identifier text not null,
  weight integer not null default 1 check (weight > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists leads_priority_score_idx on public.leads(priority_score desc);
create index if not exists leads_stage_status_idx on public.leads(pipeline_stage, status);
create index if not exists leads_next_follow_up_idx on public.leads(next_follow_up_at asc);
create index if not exists lead_notes_lead_created_idx on public.lead_notes(lead_id, created_at desc);
create index if not exists lead_activities_lead_created_idx on public.lead_activities(lead_id, created_at desc);
create index if not exists lead_follow_ups_due_idx on public.lead_follow_ups(status, due_at asc);

drop trigger if exists set_leads_updated_at on public.leads;
create trigger set_leads_updated_at before update on public.leads for each row execute function public.set_updated_at();

drop trigger if exists set_lead_notes_updated_at on public.lead_notes;
create trigger set_lead_notes_updated_at before update on public.lead_notes for each row execute function public.set_updated_at();

drop trigger if exists set_lead_activities_updated_at on public.lead_activities;
create trigger set_lead_activities_updated_at before update on public.lead_activities for each row execute function public.set_updated_at();

drop trigger if exists set_lead_follow_ups_updated_at on public.lead_follow_ups;
create trigger set_lead_follow_ups_updated_at before update on public.lead_follow_ups for each row execute function public.set_updated_at();

drop trigger if exists set_assignment_rules_updated_at on public.assignment_rules;
create trigger set_assignment_rules_updated_at before update on public.assignment_rules for each row execute function public.set_updated_at();

alter table public.leads enable row level security;
alter table public.lead_notes enable row level security;
alter table public.lead_activities enable row level security;
alter table public.lead_follow_ups enable row level security;
alter table public.assignment_rules enable row level security;

drop policy if exists leads_public_insert on public.leads;
create policy leads_public_insert on public.leads
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists leads_admin_select on public.leads;
create policy leads_admin_select on public.leads
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists leads_admin_update on public.leads;
create policy leads_admin_update on public.leads
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists leads_admin_delete on public.leads;
create policy leads_admin_delete on public.leads
  for delete
  to authenticated
  using (public.is_admin());

drop policy if exists lead_notes_admin_all on public.lead_notes;
create policy lead_notes_admin_all on public.lead_notes
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists lead_activities_admin_all on public.lead_activities;
create policy lead_activities_admin_all on public.lead_activities
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists lead_follow_ups_admin_all on public.lead_follow_ups;
create policy lead_follow_ups_admin_all on public.lead_follow_ups
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists assignment_rules_admin_all on public.assignment_rules;
create policy assignment_rules_admin_all on public.assignment_rules
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());