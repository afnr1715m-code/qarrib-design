-- ============================================================================
-- Migration 11: fix "infinite recursion detected in policy for profiles"
-- ----------------------------------------------------------------------------
-- Root cause: profiles_select_own_or_admin (migration 1) checks admin status
-- with `exists (select 1 from public.profiles p where p.id = auth.uid() and
-- p.role = 'admin')` — a subquery against profiles, evaluated AS PART OF
-- profiles' own SELECT policy. Postgres has to apply profiles' RLS policy to
-- that inner subquery too, which runs the same exists-subquery again, which
-- runs it again... infinitely. Every other policy in the whole schema that
-- does the same admin check (categories, projects, products, etc.) ends up
-- hitting this same recursive loop indirectly, because their own subqueries
-- against profiles ultimately depend on evaluating profiles' SELECT policy.
--
-- Fix: move the admin check into a SECURITY DEFINER function. A SECURITY
-- DEFINER function runs with the privileges of its owner (the role that
-- created it here, which has BYPASSRLS as the project's migration-running
-- role) — so querying profiles *inside* is_admin() does not re-trigger
-- profiles' RLS policy at all, breaking the cycle at its root. Fixing just
-- this one policy is enough: every other policy's admin subquery ultimately
-- bottoms out in evaluating profiles' SELECT policy, which no longer
-- recurses once it stops inlining the check itself.
-- ============================================================================

create function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

grant execute on function public.is_admin() to anon, authenticated;

drop policy profiles_select_own_or_admin on public.profiles;

create policy profiles_select_own_or_admin
  on public.profiles for select
  using (
    id = auth.uid()
    or public.is_admin()
  );
