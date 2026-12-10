-- ============================================================================
-- Migration 16: fix handle_new_user() reading the wrong phone field
-- ----------------------------------------------------------------------------
-- The original trigger (migration 1) inserted `new.phone`, which is
-- auth.users' own phone column — only populated for phone/OTP signups. Our
-- seller signup form submits the phone number inside raw_user_meta_data
-- (same place as display_name/role), so every seller ended up with a NULL
-- phone on their profile. Read it from metadata instead, matching
-- display_name's existing pattern.
-- ============================================================================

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
    requested_role := 'customer'; -- silently downgrade any attempt to self-assign admin
  end if;

  insert into public.profiles (id, role, display_name, phone, email)
  values (
    new.id,
    coalesce(requested_role, 'customer'),
    new.raw_user_meta_data ->> 'display_name',
    coalesce(new.raw_user_meta_data ->> 'phone', new.phone),
    new.email
  );

  return new;
end;
$$;
