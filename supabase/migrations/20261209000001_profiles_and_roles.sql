-- ============================================================================
-- IMPORTANT ASSUMPTION FOR THIS WHOLE MIGRATION SERIES
-- ----------------------------------------------------------------------------
-- A fresh Supabase project grants `anon` and `authenticated` full table-level
-- privileges (SELECT/INSERT/UPDATE/DELETE) on every new public table by
-- default, via Supabase's own `ALTER DEFAULT PRIVILEGES` setup. Every
-- migration below relies on that default and layers two things on top of it:
--   1. Row Level Security policies (which rows a role may touch at all)
--   2. Column-level REVOKE/GRANT (which *columns* of an allowed row a role
--      may write — e.g. a seller may update her project's name, never its
--      status). Neither layer alone is enough on its own; both are required
--      everywhere a sensitive column exists.
-- ============================================================================

-- ============================================================================
-- Migration 1: profiles & role protection
-- ----------------------------------------------------------------------------
-- Every Supabase Auth user gets exactly one profiles row. `role` can NEVER be
-- changed by the user themselves (no UPDATE grant on that column at all) —
-- only through the admin_set_role() function below, which is itself locked to
-- callers whose own profile.role = 'admin'. This is the single choke point
-- that prevents self-privilege-escalation.
-- ============================================================================

create type public.user_role as enum ('customer', 'seller', 'admin');

-- profiles is created first: admin_audit_logs' own SELECT policy below has
-- to reference it, so it must already exist.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'customer',
  display_name text,
  phone text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_role_idx on public.profiles (role);

alter table public.profiles enable row level security;

-- Anyone signed in can read their own profile; admins can read all.
create policy profiles_select_own_or_admin
  on public.profiles for select
  using (
    id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Users may update their own row, but NOT the role column (enforced below via
-- column-level privileges, not just this policy).
create policy profiles_update_own
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Column-level privilege lock: even though the row-level policy above allows
-- an update to one's own row, Postgres will still refuse any UPDATE statement
-- that touches `role`, because authenticated has no UPDATE grant on it.
revoke update on public.profiles from authenticated;
grant update (display_name, phone, updated_at) on public.profiles to authenticated;

-- Every admin action anywhere in the system logs here. Created after
-- profiles because its SELECT policy below references it.
create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references auth.users (id),
  action text not null,
  target_table text not null,
  target_id uuid,
  note text,
  created_at timestamptz not null default now()
);

create index admin_audit_logs_actor_idx on public.admin_audit_logs (actor_id);
create index admin_audit_logs_target_idx on public.admin_audit_logs (target_table, target_id);

alter table public.admin_audit_logs enable row level security;

-- Only admins can read the audit log. Nobody can write to it directly —
-- every insert happens inside a SECURITY DEFINER function, which bypasses
-- RLS by design, so no explicit insert policy is granted here on purpose.
create policy admin_audit_logs_select_admin_only
  on public.admin_audit_logs for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- ----------------------------------------------------------------------------
-- Auto-create a profile row whenever a new auth.users row appears.
-- Only 'customer' or 'seller' may be self-selected at signup (via the
-- `role` field in the signup form's user metadata) — 'admin' is never
-- assignable through public signup, by anyone, under any circumstance.
-- ----------------------------------------------------------------------------
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role public.user_role;
begin
  begin
    requested_role := (new.raw_user_meta_data ->> 'role')::public.user_role;
  exception when others then
    requested_role := 'customer';
  end;

  if requested_role = 'admin' then
    requested_role := 'customer'; -- silently downgrade any attempt to self-assign admin
  end if;

  insert into public.profiles (id, role, display_name, phone)
  values (
    new.id,
    coalesce(requested_role, 'customer'),
    new.raw_user_meta_data ->> 'display_name',
    new.phone
  );

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- The ONLY legitimate way to change a user's role. Admin-only, logged.
-- ----------------------------------------------------------------------------
create function public.admin_set_role(target_user_id uuid, new_role public.user_role)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then
    raise exception 'only an admin may change roles';
  end if;

  update public.profiles set role = new_role, updated_at = now() where id = target_user_id;

  insert into public.admin_audit_logs (actor_id, action, target_table, target_id, note)
  values (auth.uid(), 'role.change', 'profiles', target_user_id, 'new role: ' || new_role::text);
end;
$$;
