-- ============================================================================
-- Migration 10: explicit base privileges for anon/authenticated
-- ----------------------------------------------------------------------------
-- CORRECTION to the assumption documented at the top of migration 1: this
-- project does NOT grant anon/authenticated default table privileges on new
-- public tables. Confirmed directly — querying platform_settings (a table
-- with a `using (true)` public SELECT policy) as anon returned
-- "permission denied for table platform_settings", which is Postgres
-- refusing the privilege check before RLS is ever evaluated.
--
-- Row Level Security only ever *restricts* what a role may already touch —
-- it can never grant a privilege the role doesn't have in the first place.
-- Every grant below is deliberately scoped to match exactly what each
-- table's RLS policies (written in migrations 1–7) already assume is
-- possible; nothing here widens access beyond what those policies intend.
-- ============================================================================

grant usage on schema public to anon, authenticated;

-- profiles / admin_audit_logs — authenticated only, RLS narrows to own row
-- or admin. (profiles UPDATE columns already granted in migration 1; INSERT
-- happens only via the SECURITY DEFINER handle_new_user() trigger, which
-- bypasses grants, so no INSERT grant is needed or given here.)
grant select on public.profiles to authenticated;
grant select on public.admin_audit_logs to authenticated;

-- categories / cities / banners / platform_settings — public read, admin
-- write (RLS restricts the write to actual admins; the base grant below
-- only establishes that authenticated *may* attempt it).
grant select on public.categories, public.cities, public.banners, public.platform_settings
  to anon, authenticated;
grant insert, update, delete on public.categories, public.cities, public.banners
  to authenticated;
grant update on public.platform_settings to authenticated;

-- projects — public read of accepted projects (or own/admin); INSERT/UPDATE
-- are already column-scoped in migration 3, DELETE is admin-only via RLS.
grant select on public.projects to anon, authenticated;
grant delete on public.projects to authenticated;

-- products — public read; INSERT was missing a grant entirely until now,
-- scoped to the same columns the seller may already UPDATE, plus project_id
-- (needed once, at creation, and otherwise immutable in practice).
grant select on public.products to anon, authenticated;
grant insert (
  project_id, name, description, price, sale_price, category_id, variants,
  availability, prep_time_label, is_hidden, sort_order
) on public.products to authenticated;
grant delete on public.products to authenticated;

-- product_images — public read (subject to the product/project visibility
-- policy); sellers/admins manage via the "for all" policy.
grant select on public.product_images to anon, authenticated;
grant insert, update, delete on public.product_images to authenticated;

-- project_reviews / product_reviews — public read (non-removed); INSERT and
-- the moderation UPDATE columns already granted in migration 5; DELETE is
-- admin-only via RLS.
grant select on public.project_reviews, public.product_reviews to anon, authenticated;
grant delete on public.project_reviews, public.product_reviews to authenticated;

-- The two rating-summary views need their own SELECT grant — it is not
-- inherited from the underlying tables' privileges.
grant select on public.project_rating_summary, public.product_rating_summary
  to anon, authenticated;

-- review_moderation_log — admin-only read via RLS; no INSERT grant, since
-- every row is written by seller_moderate_review(), a SECURITY DEFINER
-- function that bypasses grants entirely.
grant select on public.review_moderation_log to authenticated;

-- reports — INSERT already column-scoped (anon + authenticated) in
-- migration 6; SELECT/UPDATE are admin-only via RLS; no DELETE grant at
-- all, matching migration 6's "reports are never deleted" design.
grant select, update on public.reports to authenticated;

-- customers — a customer manages only her own row (RLS); no sensitive
-- columns, so a plain table-level grant is enough.
grant select, insert, update on public.customers to authenticated;

-- favorite_projects / favorite_products — pure join tables, owner-only
-- "for all" policy.
grant select, insert, delete on public.favorite_projects, public.favorite_products
  to authenticated;

-- contact_history — append-only log from the app's point of view; no
-- UPDATE/DELETE grant, even though its RLS policy is "for all", since
-- nothing in the product should ever edit or remove a logged contact.
grant select, insert on public.contact_history to authenticated;

-- rate_limit_events intentionally receives no grant at all: RLS is enabled
-- with zero policies (migration 8), so even a granted privilege could never
-- be exercised directly — only check_and_record_rate_limit() touches it.
