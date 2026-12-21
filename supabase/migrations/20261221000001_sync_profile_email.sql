-- ============================================================================
-- Keep profiles.email in step with the login email
-- ----------------------------------------------------------------------------
-- STATUS: needs approval before it is run on the live database.
--
-- Customers and sellers can now change their email from their account
-- settings (Supabase Auth's own confirmation flow). profiles.email — what the
-- admin panel shows for a seller — was only filled once at signup, so it
-- would keep showing the old address. This copies the new email into the
-- profile the moment Supabase Auth actually changes it (i.e. after the
-- confirmation link is opened).
--
-- Additive: one function + one trigger. No table, column or existing row is
-- changed; existing profiles are not rewritten.
--
-- Rollback:
--   drop trigger if exists on_auth_user_email_changed on auth.users;
--   drop function if exists public.sync_profile_email();
-- ============================================================================

create or replace function public.sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.sync_profile_email();
