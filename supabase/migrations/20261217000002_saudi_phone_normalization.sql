-- ============================================================================
-- Server-side Saudi mobile normalization + validation
-- ----------------------------------------------------------------------------
-- STATUS: written, NOT applied. Apply only after approval.
--
-- Why: the app now validates and normalizes phone numbers in the browser, but
-- a request sent straight to the API could still save a malformed number.
-- This makes the database apply the same rule as src/lib/phone.ts.
--
-- What it does, for NEW or CHANGED values only:
--   projects.whatsapp_number  (required)  → normalized to 05XXXXXXXX, else rejected
--   profiles.phone            (optional)  → normalized to 05XXXXXXXX, else rejected
--   reports.reporter_phone    (optional)  → normalized to 05XXXXXXXX, else rejected
-- Accepted input: 05…, 5…, +966…, 966…, 00966…, with Arabic-Indic/Persian
-- digits, spaces or dashes — the same list the app accepts.
--
-- Non-destructive:
--   * no table/column changes, no data rewritten
--   * existing rows are NOT touched; the check runs only when a row is
--     inserted or when that phone column itself is changed, so a seller with
--     an older-format number can still edit other fields of their profile
--   * rollback: drop the three triggers and the two functions (bottom of file)
-- ============================================================================

create or replace function public.normalize_saudi_mobile(p_input text)
returns text
language plpgsql
immutable
as $$
declare
  d text;
begin
  if p_input is null then
    return null;
  end if;
  -- Arabic-Indic and Persian digits → Western, then keep digits only.
  d := translate(p_input, '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789');
  d := regexp_replace(d, '\D', '', 'g');
  if d like '00966%' then
    d := substr(d, 6);
  elsif d like '966%' then
    d := substr(d, 4);
  end if;
  if d like '0%' then
    d := substr(d, 2);
  end if;
  if d !~ '^5[0-9]{8}$' then
    return null;
  end if;
  return '0' || d;
end;
$$;

create or replace function public.enforce_saudi_mobile()
returns trigger
language plpgsql
as $$
declare
  col text := tg_argv[0];
  required boolean := coalesce(tg_argv[1]::boolean, false);
  raw text;
  normalized text;
begin
  raw := to_jsonb(new) ->> col;

  -- On UPDATE, only check when this column actually changed.
  if tg_op = 'UPDATE' and raw is not distinct from (to_jsonb(old) ->> col) then
    return new;
  end if;

  if raw is null or btrim(raw) = '' then
    if required then
      raise exception 'invalid_saudi_mobile: % is required', col using errcode = '23514';
    end if;
    new := jsonb_populate_record(new, jsonb_build_object(col, null));
    return new;
  end if;

  normalized := public.normalize_saudi_mobile(raw);
  if normalized is null then
    raise exception 'invalid_saudi_mobile: %', col using errcode = '23514';
  end if;

  new := jsonb_populate_record(new, jsonb_build_object(col, normalized));
  return new;
end;
$$;

create trigger projects_whatsapp_number_saudi_mobile
  before insert or update of whatsapp_number on public.projects
  for each row execute function public.enforce_saudi_mobile('whatsapp_number', 'true');

create trigger profiles_phone_saudi_mobile
  before insert or update of phone on public.profiles
  for each row execute function public.enforce_saudi_mobile('phone', 'false');

create trigger reports_reporter_phone_saudi_mobile
  before insert or update of reporter_phone on public.reports
  for each row execute function public.enforce_saudi_mobile('reporter_phone', 'false');

-- Rollback (run manually if ever needed):
--   drop trigger if exists projects_whatsapp_number_saudi_mobile on public.projects;
--   drop trigger if exists profiles_phone_saudi_mobile on public.profiles;
--   drop trigger if exists reports_reporter_phone_saudi_mobile on public.reports;
--   drop function if exists public.enforce_saudi_mobile();
--   drop function if exists public.normalize_saudi_mobile(text);
