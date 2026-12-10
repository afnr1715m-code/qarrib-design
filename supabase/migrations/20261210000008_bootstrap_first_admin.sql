-- ============================================================================
-- Migration 17: one-time bootstrap for the very first admin account
-- ----------------------------------------------------------------------------
-- Migration 1 deliberately makes 'admin' impossible to self-assign at signup,
-- and admin_set_role() can only be called by an existing admin — correct for
-- day-to-day use, but it means literally nobody can ever become the first
-- admin. This function is a narrow, self-closing exception: it only works
-- while zero admins exist in the whole system. The moment one admin exists,
-- every future call raises and does nothing — so it cannot be reused to
-- create a second admin or to re-seize access later.
-- ============================================================================

create or replace function public.bootstrap_first_admin(target_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.profiles where role = 'admin') then
    raise exception 'an admin already exists — use admin_set_role() instead';
  end if;

  update public.profiles
  set role = 'admin', updated_at = now()
  where email = target_email;

  if not found then
    raise exception 'no profile found with that email';
  end if;
end;
$$;

grant execute on function public.bootstrap_first_admin(text) to anon, authenticated;
