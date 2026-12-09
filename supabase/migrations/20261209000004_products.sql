-- ============================================================================
-- Migration 4: products & product_images
-- ============================================================================

create type public.product_availability as enum ('available', 'unavailable');

create table public.products (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  name text not null,
  description text not null default '',
  price numeric(10, 2) check (price is null or price >= 0),
  sale_price numeric(10, 2) check (sale_price is null or sale_price >= 0),
  category_id text references public.categories (id),
  variants jsonb not null default '[]'::jsonb,
  availability public.product_availability not null default 'available',
  prep_time_label text,
  is_hidden boolean not null default false,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  -- Never directly writable — see increment_product_view() in migration 9.
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_sale_price_lower check (sale_price is null or price is null or sale_price < price)
);

create index products_project_idx on public.products (project_id);
create index products_category_idx on public.products (category_id);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

alter table public.products enable row level security;

-- A product is visible to the public only if its parent project is accepted
-- AND the product itself isn't hidden. The owner and admins always see it.
create policy products_select_public_or_owner_or_admin
  on public.products for select
  using (
    (
      not is_hidden
      and exists (select 1 from public.projects pr where pr.id = project_id and pr.status = 'accepted')
    )
    or exists (select 1 from public.projects pr where pr.id = project_id and pr.owner_id = auth.uid())
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy products_insert_own
  on public.products for insert
  with check (exists (select 1 from public.projects pr where pr.id = project_id and pr.owner_id = auth.uid()));

create policy products_update_own_or_admin
  on public.products for update
  using (
    exists (select 1 from public.projects pr where pr.id = project_id and pr.owner_id = auth.uid())
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  )
  with check (
    exists (select 1 from public.projects pr where pr.id = project_id and pr.owner_id = auth.uid())
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy products_delete_own_or_admin
  on public.products for delete
  using (
    exists (select 1 from public.projects pr where pr.id = project_id and pr.owner_id = auth.uid())
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- view_count is excluded from the seller's UPDATE grant.
revoke update on public.products from authenticated;
grant update (
  name, description, price, sale_price, category_id, variants, availability,
  prep_time_label, is_hidden, sort_order, updated_at
) on public.products to authenticated;

-- ============================================================================
-- product_images — 1 to 3 per product, one primary, reorderable.
-- ============================================================================

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  image_url text not null,
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index product_images_product_idx on public.product_images (product_id);

-- Only one primary image per product.
create unique index product_images_one_primary_per_product
  on public.product_images (product_id)
  where is_primary;

alter table public.product_images enable row level security;

create policy product_images_select_follows_product
  on public.product_images for select
  using (exists (
    select 1 from public.products pd
    join public.projects pr on pr.id = pd.project_id
    where pd.id = product_id
      and (
        (not pd.is_hidden and pr.status = 'accepted')
        or pr.owner_id = auth.uid()
        or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
      )
  ));

create policy product_images_write_own_or_admin
  on public.product_images for all
  using (exists (
    select 1 from public.products pd
    join public.projects pr on pr.id = pd.project_id
    where pd.id = product_id
      and (pr.owner_id = auth.uid() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  ))
  with check (exists (
    select 1 from public.products pd
    join public.projects pr on pr.id = pd.project_id
    where pd.id = product_id
      and (pr.owner_id = auth.uid() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  ));

-- Enforce the 1–3 image count. Runs on insert and delete so both directions
-- (uploading too many, deleting down to zero) are caught at the database
-- level regardless of what the frontend or API layer already prevents.
create function public.enforce_product_image_count()
returns trigger
language plpgsql
as $$
declare
  affected_product uuid;
  current_count integer;
begin
  affected_product := coalesce(new.product_id, old.product_id);

  select count(*) into current_count
  from public.product_images
  where product_id = affected_product
    and id is distinct from (case when tg_op = 'DELETE' then old.id else null end);

  if tg_op in ('INSERT') and current_count >= 3 then
    raise exception 'a product may have at most 3 images';
  end if;

  if tg_op = 'DELETE' and current_count < 1 then
    raise exception 'a product must keep at least 1 image';
  end if;

  return coalesce(new, old);
end;
$$;

create trigger product_images_enforce_count_insert
  before insert on public.product_images
  for each row execute function public.enforce_product_image_count();

create trigger product_images_enforce_count_delete
  before delete on public.product_images
  for each row execute function public.enforce_product_image_count();
