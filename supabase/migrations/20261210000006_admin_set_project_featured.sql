-- ============================================================================
-- Migration 15: admin-only toggle for projects.is_featured
-- ----------------------------------------------------------------------------
-- is_featured was deliberately left out of every column grant in migration 3
-- (so a seller can never self-feature her own project), but that also means
-- NO ONE — not even an admin — had any way to set it at all. This is the
-- missing piece: an admin-only SECURITY DEFINER function, logged like every
-- other admin action.
-- ============================================================================

create function public.admin_set_project_featured(p_project_id uuid, p_featured boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then
    raise exception 'only an admin may feature a project';
  end if;

  update public.projects set is_featured = p_featured, updated_at = now() where id = p_project_id;

  insert into public.admin_audit_logs (actor_id, action, target_table, target_id, note)
  values (auth.uid(), 'project.featured_change', 'projects', p_project_id, p_featured::text);
end;
$$;
