-- ============================================================================
-- Migration 7: customers, favorites, contact_history
-- ----------------------------------------------------------------------------
-- Entirely optional accounts — browsing and contacting a seller never
-- requires one. This only exists for customers who want to save favorites.
-- ============================================================================

create table public.customers (
  id uuid primary key references public.profiles (id) on delete cascade,
  name text not null,
  phone text not null unique,
  created_at timestamptz not null default now()
);

alter table public.customers enable row level security;

create policy customers_select_own_or_admin
  on public.customers for select
  using (id = auth.uid() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy customers_insert_own
  on public.customers for insert
  with check (id = auth.uid());

create policy customers_update_own
  on public.customers for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- ----------------------------------------------------------------------------

create table public.favorite_projects (
  customer_id uuid not null references public.customers (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (customer_id, project_id)
);

create table public.favorite_products (
  customer_id uuid not null references public.customers (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (customer_id, product_id)
);

create index favorite_projects_customer_idx on public.favorite_projects (customer_id);
create index favorite_products_customer_idx on public.favorite_products (customer_id);

alter table public.favorite_projects enable row level security;
alter table public.favorite_products enable row level security;

create policy favorite_projects_owner_only
  on public.favorite_projects for all
  using (customer_id = auth.uid())
  with check (customer_id = auth.uid());

create policy favorite_products_owner_only
  on public.favorite_products for all
  using (customer_id = auth.uid())
  with check (customer_id = auth.uid());

-- ----------------------------------------------------------------------------

create type public.contact_history_type as enum ('project', 'product');

create table public.contact_history (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  type public.contact_history_type not null,
  project_id uuid references public.projects (id) on delete cascade,
  product_id uuid references public.products (id) on delete cascade,
  contacted_at timestamptz not null default now(),
  constraint contact_history_exactly_one_target check (
    (type = 'project' and project_id is not null and product_id is null)
    or (type = 'product' and product_id is not null and project_id is null)
  )
);

create index contact_history_customer_idx on public.contact_history (customer_id);

alter table public.contact_history enable row level security;

create policy contact_history_owner_only
  on public.contact_history for all
  using (customer_id = auth.uid())
  with check (customer_id = auth.uid());
