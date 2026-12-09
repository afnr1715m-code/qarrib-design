-- ============================================================================
-- Migration 5: project_reviews, product_reviews, review_moderation_log
-- ----------------------------------------------------------------------------
-- Key rule: a seller "hiding" a review only hides its *text* from public
-- display. It is still counted in the public average rating. Only an admin's
-- is_removed_by_admin = true excludes a review from the average — this is
-- what stops a seller from gaming her own rating by hiding bad reviews.
-- ============================================================================

create table public.project_reviews (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '',
  is_hidden_by_seller boolean not null default false,
  is_removed_by_admin boolean not null default false,
  seller_reply text,
  seller_replied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint project_reviews_one_per_customer unique (project_id, customer_id)
);

create table public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '',
  is_hidden_by_seller boolean not null default false,
  is_removed_by_admin boolean not null default false,
  seller_reply text,
  seller_replied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint product_reviews_one_per_customer unique (product_id, customer_id)
);

create index project_reviews_project_idx on public.project_reviews (project_id);
create index product_reviews_product_idx on public.product_reviews (product_id);

create trigger project_reviews_set_updated_at
  before update on public.project_reviews
  for each row execute function public.set_updated_at();
create trigger product_reviews_set_updated_at
  before update on public.product_reviews
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- No self-reviews: a customer can't review a project she owns, or a product
-- that belongs to her own project.
-- ----------------------------------------------------------------------------
create function public.prevent_self_review_project()
returns trigger
language plpgsql
as $$
begin
  if exists (select 1 from public.projects where id = new.project_id and owner_id = new.customer_id) then
    raise exception 'you cannot review your own project';
  end if;
  return new;
end;
$$;

create trigger project_reviews_prevent_self
  before insert or update on public.project_reviews
  for each row execute function public.prevent_self_review_project();

create function public.prevent_self_review_product()
returns trigger
language plpgsql
as $$
begin
  if exists (
    select 1 from public.products pd
    join public.projects pr on pr.id = pd.project_id
    where pd.id = new.product_id and pr.owner_id = new.customer_id
  ) then
    raise exception 'you cannot review your own product';
  end if;
  return new;
end;
$$;

create trigger product_reviews_prevent_self
  before insert or update on public.product_reviews
  for each row execute function public.prevent_self_review_product();

-- ----------------------------------------------------------------------------
-- RLS — same shape for both tables.
-- ----------------------------------------------------------------------------
alter table public.project_reviews enable row level security;
alter table public.product_reviews enable row level security;

-- Visible to the public unless admin-removed; the project owner and admin
-- can always see everything, including seller-hidden text, for moderation.
create policy project_reviews_select
  on public.project_reviews for select
  using (
    not is_removed_by_admin
    or exists (select 1 from public.projects pr where pr.id = project_id and pr.owner_id = auth.uid())
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy project_reviews_insert_own
  on public.project_reviews for insert
  with check (customer_id = auth.uid());

-- Sellers and admins may update moderation columns only (see column grants
-- below); customers may never update after posting — rating/comment are
-- fixed once submitted, by design (point: a seller can't alter them, and
-- neither can the customer, keeping every review an honest permanent record).
create policy project_reviews_update_seller_or_admin
  on public.project_reviews for update
  using (
    exists (select 1 from public.projects pr where pr.id = project_id and pr.owner_id = auth.uid())
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  )
  with check (
    exists (select 1 from public.projects pr where pr.id = project_id and pr.owner_id = auth.uid())
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy project_reviews_delete_admin_only
  on public.project_reviews for delete
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

revoke update on public.project_reviews from authenticated;
grant update (is_hidden_by_seller, seller_reply, seller_replied_at, updated_at) on public.project_reviews to authenticated;
-- is_removed_by_admin is deliberately excluded even from this grant; it can
-- only be changed through admin_set_review_removed() in migration 9, so every
-- removal is logged, never a bare UPDATE.

revoke insert on public.project_reviews from authenticated;
grant insert (project_id, customer_id, rating, comment) on public.project_reviews to authenticated;

-- Same policies, mirrored for products.
create policy product_reviews_select
  on public.product_reviews for select
  using (
    not is_removed_by_admin
    or exists (
      select 1 from public.products pd join public.projects pr on pr.id = pd.project_id
      where pd.id = product_id and pr.owner_id = auth.uid()
    )
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy product_reviews_insert_own
  on public.product_reviews for insert
  with check (customer_id = auth.uid());

create policy product_reviews_update_seller_or_admin
  on public.product_reviews for update
  using (
    exists (
      select 1 from public.products pd join public.projects pr on pr.id = pd.project_id
      where pd.id = product_id and pr.owner_id = auth.uid()
    )
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  )
  with check (
    exists (
      select 1 from public.products pd join public.projects pr on pr.id = pd.project_id
      where pd.id = product_id and pr.owner_id = auth.uid()
    )
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy product_reviews_delete_admin_only
  on public.product_reviews for delete
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

revoke update on public.product_reviews from authenticated;
grant update (is_hidden_by_seller, seller_reply, seller_replied_at, updated_at) on public.product_reviews to authenticated;

revoke insert on public.product_reviews from authenticated;
grant insert (product_id, customer_id, rating, comment) on public.product_reviews to authenticated;

-- ----------------------------------------------------------------------------
-- Convenience views — the average always counts every non-admin-removed
-- review, hidden or not. The frontend queries these instead of computing
-- averages client-side.
-- ----------------------------------------------------------------------------
create view public.project_rating_summary as
  select project_id, round(avg(rating)::numeric, 1) as average_rating, count(*) as review_count
  from public.project_reviews
  where not is_removed_by_admin
  group by project_id;

create view public.product_rating_summary as
  select product_id, round(avg(rating)::numeric, 1) as average_rating, count(*) as review_count
  from public.product_reviews
  where not is_removed_by_admin
  group by product_id;

-- ----------------------------------------------------------------------------
-- review_moderation_log
-- ----------------------------------------------------------------------------
create type public.review_target_type as enum ('project', 'product');
create type public.review_moderation_action as enum ('hide', 'unhide', 'soft_delete', 'restore', 'admin_hard_delete');

create table public.review_moderation_log (
  id uuid primary key default gen_random_uuid(),
  review_type public.review_target_type not null,
  review_id uuid not null,
  action public.review_moderation_action not null,
  actor_id uuid not null references public.profiles (id),
  actor_role public.user_role not null,
  created_at timestamptz not null default now()
);

create index review_moderation_log_review_idx on public.review_moderation_log (review_type, review_id);

alter table public.review_moderation_log enable row level security;

create policy review_moderation_log_select_admin_only
  on public.review_moderation_log for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- No insert policy at all: every row is written by the SECURITY DEFINER
-- helper functions in migration 9 (log_review_moderation), never directly.
