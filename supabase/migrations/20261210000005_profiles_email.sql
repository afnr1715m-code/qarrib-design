-- ============================================================================
-- Migration 14: add profiles.email, populated at signup
-- ----------------------------------------------------------------------------
-- Needed so an admin reviewing a pending project can see the seller's email
-- without ever touching auth.users directly (which client roles cannot query
-- at all — Supabase deliberately keeps it off-limits). Populated once, at
-- signup, from auth.users.email; never user-editable afterwards through this
-- column (email changes belong to Supabase Auth's own flow, not a plain
-- UPDATE here, so no column grant is given for it).
-- ============================================================================

alter table public.profiles add column email text;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role public.user_role;
begin
  begin
    requested_role := (new.raw_user_meta_data ->> 'role')::public.user_role;
  exception when others then
    requested_role := 'customer';
  end;

  if requested_role = 'admin' then
    requested_role := 'customer';
  end if;

  insert into public.profiles (id, role, display_name, phone, email)
  values (
    new.id,
    coalesce(requested_role, 'customer'),
    new.raw_user_meta_data ->> 'display_name',
    new.phone,
    new.email
  );

  return new;
end;
$$;
