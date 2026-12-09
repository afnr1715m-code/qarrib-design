-- ============================================================================
-- Migration 3: projects
-- ============================================================================

create type public.project_status as enum ('pending', 'accepted', 'needs_info', 'rejected', 'suspended');

-- Shared trigger function: keeps updated_at current on every UPDATE. Reused
-- by every table below that has an updated_at column.
create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  slug text not null unique,
  name text not null,
  description text not null default '',
  logo_image_url text,
  cover_image_url text,
  city_id text references public.cities (id),
  category_id text references public.categories (id),
  status public.project_status not null default 'pending',
  rejection_reason text,
  suspension_reason text,
  info_request_note text,
  approved_at timestamptz,
  is_featured boolean not null default false,
  is_flagged boolean not null default false,
  delivery_available boolean not null default true,
  pickup_available boolean not null default true,
  working_hours_label text,
  whatsapp_number text not null,
  instagram text,
  tiktok text,
  snapchat text,
  maroof_number text,
  -- Stats: never directly writable by the owner — see increment_project_stat()
  -- in migration 9. No UPDATE grant is given on these three columns.
  visits integer not null default 0,
  product_views integer not null default 0,
  whatsapp_clicks integer not null default 0,
  joined_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_status_idx on public.projects (status);
create index projects_city_idx on public.projects (city_id);
create index projects_category_idx on public.projects (category_id);
create index projects_owner_idx on public.projects (owner_id);
-- slug already has a unique index via the unique constraint above.

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- A project's slug is set once at creation and never changes again except by
-- an admin. Enforced here rather than left to application code.
create function public.prevent_slug_change()
returns trigger
language plpgsql
as $$
begin
  if new.slug is distinct from old.slug then
    if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin') then
      raise exception 'slug cannot be changed once set, except by an admin';
    end if;
  end if;
  return new;
end;
$$;

create trigger projects_prevent_slug_change
  before update on public.projects
  for each row execute function public.prevent_slug_change();

alter table public.projects enable row level security;

-- Public (and everyone else): only accepted projects are visible, UNLESS
-- you're the owner or an admin — in which case you can also see your own
-- project regardless of its status.
create policy projects_select_public_or_owner_or_admin
  on public.projects for select
  using (
    status = 'accepted'
    or owner_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- A seller creates her own project (always starts as 'pending' — the column
-- default cannot be overridden because sellers have no UPDATE/INSERT grant
-- on `status` at all; see the column privilege lock below).
create policy projects_insert_own
  on public.projects for insert
  with check (owner_id = auth.uid());

-- Sellers may update their own project's content, but not status/stats/
-- rejection_reason/approved_at/is_featured/is_flagged — those are admin- or
-- system-only, enforced via column-level privileges below.
create policy projects_update_own_or_admin
  on public.projects for update
  using (
    owner_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  )
  with check (
    owner_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy projects_delete_admin_only
  on public.projects for delete
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Column-level privilege lock for the `authenticated` role (covers sellers).
-- Admins bypass RLS/column grants entirely via SECURITY DEFINER functions
-- where needed (see admin_set_project_status in migration 9).
revoke update on public.projects from authenticated;
grant update (
  name, description, logo_image_url, cover_image_url, city_id, category_id,
  delivery_available, pickup_available, working_hours_label,
  whatsapp_number, instagram, tiktok, snapchat, maroof_number, updated_at
) on public.projects to authenticated;

-- Same idea for INSERT: a seller can only ever set the columns below when
-- creating her project. Every other column (status, stats, is_featured,
-- is_flagged, rejection_reason, approved_at...) silently takes its DEFAULT —
-- there's no way for her to pass a value for them at all.
revoke insert on public.projects from authenticated;
grant insert (
  owner_id, slug, name, description, logo_image_url, cover_image_url,
  city_id, category_id, delivery_available, pickup_available,
  working_hours_label, whatsapp_number, instagram, tiktok, snapchat, maroof_number
) on public.projects to authenticated;
