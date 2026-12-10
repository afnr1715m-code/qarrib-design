-- ============================================================================
-- Migration 12: allow anon to evaluate the admin-check subquery on profiles
-- ----------------------------------------------------------------------------
-- Several public-read policies (projects, products, product_images,
-- project_reviews, product_reviews, and in principle categories/cities/
-- banners once they have real rows) include an
-- `exists (select 1 from public.profiles ... role = 'admin')` branch
-- alongside their public-visibility condition. Postgres still has to be
-- ABLE to run that subquery for anon (signed-out) visitors even though it
-- will always evaluate to false for them — the base table privilege check
-- happens before row security is applied, so anon needs SELECT on profiles
-- at the privilege level. This does not expose any actual profile data to
-- anon: profiles' own RLS policy (id = auth.uid() or is_admin()) still
-- returns zero rows for a visitor with no session, exactly as before.
-- ============================================================================

grant select on public.profiles to anon;
