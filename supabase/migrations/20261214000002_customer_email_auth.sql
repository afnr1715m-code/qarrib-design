-- ============================================================================
-- Customer accounts move from an unverified name+phone match to real
-- Supabase Auth (email magic link). Phone was never actually displayed or
-- used anywhere in the app beyond that old identity match, so it becomes
-- optional free-form contact info instead of a required, unique identity
-- column.
-- ============================================================================

alter table public.customers alter column phone drop not null;
alter table public.customers drop constraint if exists customers_phone_key;
