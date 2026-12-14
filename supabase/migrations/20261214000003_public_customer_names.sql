-- ============================================================================
-- A review needs to show its author's name to every visitor, not just to
-- the reviewer herself or an admin — but profiles' own RLS
-- (profiles_select_own_or_admin) only ever allows that. Embedding
-- `customer:profiles(display_name)` in a project_reviews/product_reviews
-- query confirmed this directly: every other customer's name came back
-- null to a plain visitor.
--
-- Widening profiles' own SELECT grant/policy is not an option — admins and
-- each user's own session rely on that same grant to see sensitive columns
-- (phone, email) that must stay private. Instead, mirror the existing
-- project_rating_summary / product_rating_summary pattern: a narrow view,
-- owned by a privileged role, exposing only what's safe to publish.
-- ============================================================================

create view public.public_customer_names as
  select id, display_name from public.profiles where role = 'customer';

grant select on public.public_customer_names to anon, authenticated;
