-- ============================================================================
-- Migration 2: categories, cities, banners, platform_settings
-- ----------------------------------------------------------------------------
-- All four are admin-managed reference data. Everyone can read them; only an
-- admin can write.
-- ============================================================================

create table public.categories (
  id text primary key,
  label text not null,
  image_url text,
  parent_id text references public.categories (id) on delete set null
);

create index categories_parent_idx on public.categories (parent_id);

alter table public.categories enable row level security;

create policy categories_select_all
  on public.categories for select
  using (true);

create policy categories_write_admin_only
  on public.categories for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- ----------------------------------------------------------------------------

create table public.cities (
  id text primary key,
  name text not null
);

alter table public.cities enable row level security;

create policy cities_select_all
  on public.cities for select
  using (true);

create policy cities_write_admin_only
  on public.cities for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- ----------------------------------------------------------------------------

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  title text not null,
  link_label text not null,
  link_to text not null,
  created_at timestamptz not null default now()
);

alter table public.banners enable row level security;

create policy banners_select_all
  on public.banners for select
  using (true);

create policy banners_write_admin_only
  on public.banners for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- ----------------------------------------------------------------------------
-- Single-row settings table. auto_approve_registrations defaults to false and
-- stays that way unless an admin explicitly flips it — manual review is the
-- default behavior for every new project, with no exceptions baked in.
-- ----------------------------------------------------------------------------

create table public.platform_settings (
  id boolean primary key default true,
  platform_name text not null default 'قَرِّب',
  support_email text,
  support_phone text,
  auto_approve_registrations boolean not null default false,
  constraint platform_settings_single_row check (id)
);

insert into public.platform_settings (id) values (true);

alter table public.platform_settings enable row level security;

create policy platform_settings_select_all
  on public.platform_settings for select
  using (true);

create policy platform_settings_write_admin_only
  on public.platform_settings for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
