-- ============================================================================
-- Migration 6: reports
-- ----------------------------------------------------------------------------
-- reporter_name / reporter_phone are personal data. They are never visible to
-- anyone except an admin — not even to the project owner being reported on.
-- ============================================================================

create type public.reporter_type as enum ('customer', 'seller');
create type public.report_reason as enum ('inappropriate_content', 'fraud_suspicion', 'fake_project', 'other');
create type public.report_status as enum ('new', 'in_review', 'resolved');

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  reporter_type public.reporter_type not null,
  reporter_name text,
  reporter_phone text,
  reason public.report_reason not null,
  details text not null default '',
  status public.report_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index reports_project_idx on public.reports (project_id);
create index reports_status_idx on public.reports (status);

create trigger reports_set_updated_at
  before update on public.reports
  for each row execute function public.set_updated_at();

alter table public.reports enable row level security;

-- Admin-only read — including of the project owner herself. A reported
-- project owner never sees who reported her or their contact details.
create policy reports_select_admin_only
  on public.reports for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Anyone signed in (customer or seller) can file a report; anonymous
-- (not signed in) visitors can too, since reporting must never require an
-- account — this mirrors the public report form today.
create policy reports_insert_anyone
  on public.reports for insert
  with check (true);

create policy reports_update_admin_only
  on public.reports for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Reports are never deleted — not even by an admin, through this table's own
-- policies. Deliberately: no delete policy is defined at all.

revoke insert on public.reports from authenticated, anon;
grant insert (project_id, reporter_type, reporter_name, reporter_phone, reason, details)
  on public.reports to authenticated, anon;
