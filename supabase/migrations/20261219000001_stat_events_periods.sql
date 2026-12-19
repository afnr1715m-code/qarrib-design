-- ============================================================================
-- Dated statistics: "last 7 days / last 30 days / since joining"
-- ----------------------------------------------------------------------------
-- STATUS: needs approval before it is run on the live database.
--
-- Until now each project kept only running totals (visits, whatsapp_clicks)
-- and each product a view_count — no dates, so nothing can be filtered by
-- period. This adds a small log with one row per visit / product view /
-- WhatsApp tap, and a read function the seller dashboard calls.
--
-- Additive and non-destructive:
--   * new table public.stat_events (+ one index), RLS on, no direct access
--   * increment_project_stat / increment_product_view keep the same name,
--     arguments, rate limits and counter updates — they now ALSO log a row
--   * new function get_project_period_stats (owner or admin only)
--   * no existing table, column or row is changed or deleted
--   * periods start counting from the moment this runs; "since joining"
--     keeps using the existing totals
--
-- Rollback (run manually if ever needed):
--   drop function if exists public.get_project_period_stats(uuid, integer);
--   drop table if exists public.stat_events;
--   then re-run the two original function bodies from
--   20261209000008_stats_and_moderation_functions.sql
-- ============================================================================

create table public.stat_events (
  id bigint generated always as identity primary key,
  project_id uuid not null references public.projects (id) on delete cascade,
  product_id uuid references public.products (id) on delete cascade,
  kind text not null check (kind in ('visit', 'product_view', 'whatsapp_click')),
  created_at timestamptz not null default now()
);

create index stat_events_project_kind_time_idx on public.stat_events (project_id, kind, created_at);

alter table public.stat_events enable row level security;
-- No policies on purpose: nobody reads or writes this table directly.
-- Rows are written only by the two increment functions below and read only
-- through get_project_period_stats (all security definer).

-- ----------------------------------------------------------------------------
-- Same behaviour as before + one log row.
-- ----------------------------------------------------------------------------
create or replace function public.increment_project_stat(p_project_id uuid, p_stat text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_stat not in ('visits', 'product_views', 'whatsapp_clicks') then
    raise exception 'unknown stat: %', p_stat;
  end if;

  perform public.check_and_record_rate_limit(
    coalesce(auth.uid()::text, 'anon'), 'project_stat_' || p_stat, 30, interval '1 minute'
  );

  execute format('update public.projects set %I = %I + 1 where id = $1', p_stat, p_stat) using p_project_id;

  if p_stat in ('visits', 'whatsapp_clicks') and exists (select 1 from public.projects where id = p_project_id) then
    insert into public.stat_events (project_id, kind)
    values (p_project_id, case p_stat when 'visits' then 'visit' else 'whatsapp_click' end);
  end if;
end;
$$;

create or replace function public.increment_product_view(p_product_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_project_id uuid;
begin
  perform public.check_and_record_rate_limit(
    coalesce(auth.uid()::text, 'anon'), 'product_view', 60, interval '1 minute'
  );

  update public.products set view_count = view_count + 1 where id = p_product_id
  returning project_id into v_project_id;

  if v_project_id is not null then
    insert into public.stat_events (project_id, product_id, kind)
    values (v_project_id, p_product_id, 'product_view');
  end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- Read: counts for the last p_days days (owner of the project or admin only).
-- Returns { visits, product_views, whatsapp_clicks, top_products: [{product_id, views}] }
-- ----------------------------------------------------------------------------
create function public.get_project_period_stats(p_project_id uuid, p_days integer)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_since timestamptz;
  v_result jsonb;
begin
  if not exists (select 1 from public.projects where id = p_project_id and owner_id = auth.uid())
     and not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  if p_days is null or p_days < 1 or p_days > 366 then
    raise exception 'invalid period';
  end if;
  v_since := now() - make_interval(days => p_days);

  select jsonb_build_object(
    'visits', count(*) filter (where kind = 'visit'),
    'product_views', count(*) filter (where kind = 'product_view'),
    'whatsapp_clicks', count(*) filter (where kind = 'whatsapp_click'),
    'top_products', coalesce((
      select jsonb_agg(jsonb_build_object('product_id', t.product_id, 'views', t.views) order by t.views desc)
      from (
        select product_id, count(*) as views
        from public.stat_events
        where project_id = p_project_id and kind = 'product_view' and created_at >= v_since and product_id is not null
        group by product_id
        order by views desc
        limit 5
      ) t
    ), '[]'::jsonb)
  )
  into v_result
  from public.stat_events
  where project_id = p_project_id and created_at >= v_since;

  return v_result;
end;
$$;

revoke all on function public.get_project_period_stats(uuid, integer) from public, anon;
grant execute on function public.get_project_period_stats(uuid, integer) to authenticated;
