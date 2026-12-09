-- ============================================================================
-- Migration 8: rate limiting, protected stat increments, moderation RPCs
-- ----------------------------------------------------------------------------
-- Honest limitation: Postgres has no notion of "the caller's IP address" on
-- its own. The rate-limit mechanism below works for any *signed-in* actor
-- (customer, seller) keyed by their user id. Anonymous report submissions
-- (someone reporting a project without an account) have no reliable actor
-- key at the database level — IP-based limiting for that path belongs in the
-- Edge Function / API layer that receives the HTTP request, not here. This
-- is flagged, not silently skipped.
-- ============================================================================

create table public.rate_limit_events (
  actor_key text not null,
  action_type text not null,
  window_start timestamptz not null,
  request_count integer not null default 1,
  primary key (actor_key, action_type, window_start)
);

-- RLS enabled with NO policies at all, on purpose: nobody may read or write
-- this table directly through the API. It is only ever touched from inside
-- check_and_record_rate_limit() below, a SECURITY DEFINER function that
-- bypasses RLS — the only legitimate path in or out.
alter table public.rate_limit_events enable row level security;

create function public.check_and_record_rate_limit(
  p_actor_key text,
  p_action_type text,
  p_max_count integer,
  p_window interval
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_window timestamptz;
  existing_count integer;
begin
  current_window := to_timestamp(floor(extract(epoch from now()) / extract(epoch from p_window)) * extract(epoch from p_window));

  select request_count into existing_count
  from public.rate_limit_events
  where actor_key = p_actor_key and action_type = p_action_type and window_start = current_window
  for update;

  if existing_count is null then
    insert into public.rate_limit_events (actor_key, action_type, window_start, request_count)
    values (p_actor_key, p_action_type, current_window, 1);
  elsif existing_count >= p_max_count then
    raise exception 'rate limit exceeded for %: max % per %', p_action_type, p_max_count, p_window;
  else
    update public.rate_limit_events
    set request_count = request_count + 1
    where actor_key = p_actor_key and action_type = p_action_type and window_start = current_window;
  end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- Protected stat increments. These are the ONLY way visits/product_views/
-- whatsapp_clicks/view_count ever change — there is no UPDATE grant on them
-- for anyone but these functions (which run as their owner, bypassing RLS).
-- ----------------------------------------------------------------------------
create function public.increment_project_stat(p_project_id uuid, p_stat text)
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
end;
$$;

create function public.increment_product_view(p_product_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.check_and_record_rate_limit(
    coalesce(auth.uid()::text, 'anon'), 'product_view', 60, interval '1 minute'
  );

  update public.products set view_count = view_count + 1 where id = p_product_id;
end;
$$;

-- ----------------------------------------------------------------------------
-- Admin-only project status changes — the only path that can move a project
-- out of 'pending', because sellers have no column grant on `status` at all.
-- ----------------------------------------------------------------------------
create function public.admin_set_project_status(
  p_project_id uuid,
  p_new_status public.project_status,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then
    raise exception 'only an admin may change a project''s status';
  end if;

  update public.projects
  set
    status = p_new_status,
    approved_at = case when p_new_status = 'accepted' then now() else approved_at end,
    rejection_reason = case when p_new_status = 'rejected' then p_reason else rejection_reason end,
    suspension_reason = case when p_new_status = 'suspended' then p_reason else suspension_reason end,
    info_request_note = case when p_new_status = 'needs_info' then p_reason else info_request_note end,
    updated_at = now()
  where id = p_project_id;

  insert into public.admin_audit_logs (actor_id, action, target_table, target_id, note)
  values (auth.uid(), 'project.status_change', 'projects', p_project_id, p_new_status::text || coalesce(': ' || p_reason, ''));
end;
$$;

-- ----------------------------------------------------------------------------
-- Review moderation RPCs. Sellers can hide/unhide/soft-delete/restore
-- comments on their own project/products only. Admins can additionally
-- hard-delete. Every action is logged in review_moderation_log.
-- ----------------------------------------------------------------------------
create function public.seller_moderate_review(
  p_review_type public.review_target_type,
  p_review_id uuid,
  p_action public.review_moderation_action
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  is_owner boolean;
  is_admin boolean;
  caller_role public.user_role;
begin
  select role into caller_role from public.profiles where id = auth.uid();
  is_admin := caller_role = 'admin';

  if p_review_type = 'project' then
    select exists (
      select 1 from public.project_reviews r join public.projects pr on pr.id = r.project_id
      where r.id = p_review_id and pr.owner_id = auth.uid()
    ) into is_owner;
  else
    select exists (
      select 1 from public.product_reviews r
      join public.products pd on pd.id = r.product_id
      join public.projects pr on pr.id = pd.project_id
      where r.id = p_review_id and pr.owner_id = auth.uid()
    ) into is_owner;
  end if;

  if not is_owner and not is_admin then
    raise exception 'not authorized to moderate this review';
  end if;

  if p_action = 'admin_hard_delete' and not is_admin then
    raise exception 'only an admin may hard-delete a review';
  end if;

  if p_review_type = 'project' then
    if p_action = 'hide' then update public.project_reviews set is_hidden_by_seller = true where id = p_review_id;
    elsif p_action = 'unhide' then update public.project_reviews set is_hidden_by_seller = false where id = p_review_id;
    elsif p_action = 'soft_delete' then update public.project_reviews set is_removed_by_admin = true where id = p_review_id;
    elsif p_action = 'restore' then update public.project_reviews set is_removed_by_admin = false where id = p_review_id;
    elsif p_action = 'admin_hard_delete' then delete from public.project_reviews where id = p_review_id;
    end if;
  else
    if p_action = 'hide' then update public.product_reviews set is_hidden_by_seller = true where id = p_review_id;
    elsif p_action = 'unhide' then update public.product_reviews set is_hidden_by_seller = false where id = p_review_id;
    elsif p_action = 'soft_delete' then update public.product_reviews set is_removed_by_admin = true where id = p_review_id;
    elsif p_action = 'restore' then update public.product_reviews set is_removed_by_admin = false where id = p_review_id;
    elsif p_action = 'admin_hard_delete' then delete from public.product_reviews where id = p_review_id;
    end if;
  end if;

  insert into public.review_moderation_log (review_type, review_id, action, actor_id, actor_role)
  values (p_review_type, p_review_id, p_action, auth.uid(), caller_role);

  if is_admin and p_action in ('soft_delete', 'restore', 'admin_hard_delete') then
    insert into public.admin_audit_logs (actor_id, action, target_table, target_id, note)
    values (auth.uid(), 'review.' || p_action::text, p_review_type::text || '_reviews', p_review_id, null);
  end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- Rate-limit review and report submissions for signed-in actors.
-- ----------------------------------------------------------------------------
create function public.rate_limit_review_insert()
returns trigger
language plpgsql
as $$
begin
  perform public.check_and_record_rate_limit(new.customer_id::text, 'review_submit', 10, interval '1 hour');
  return new;
end;
$$;

create trigger project_reviews_rate_limit
  before insert on public.project_reviews
  for each row execute function public.rate_limit_review_insert();

create trigger product_reviews_rate_limit
  before insert on public.product_reviews
  for each row execute function public.rate_limit_review_insert();

create function public.rate_limit_report_insert()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is not null then
    perform public.check_and_record_rate_limit(auth.uid()::text, 'report_submit', 5, interval '1 hour');
  end if;
  -- Anonymous submissions are not rate-limited here — see the note at the
  -- top of this file. Enforce an IP-based limit in the API/Edge layer.
  return new;
end;
$$;

create trigger reports_rate_limit
  before insert on public.reports
  for each row execute function public.rate_limit_report_insert();
