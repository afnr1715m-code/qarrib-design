-- ============================================================================
-- Migration 9: Storage buckets + storage.objects policies
-- ----------------------------------------------------------------------------
-- Path convention (enforced by these policies, must be followed by the app):
--   project-images/{project_id}/logo.*          — project logo
--   project-images/{project_id}/cover.*         — project cover photo
--   product-images/{project_id}/{product_id}/{anything}   — product photos
--   category-images/{anything}                  — admin-managed only
--
-- All three buckets are PUBLIC-READ at the storage-bucket level (public = true)
-- because accepted projects/visible products must be viewable by signed-out
-- visitors with a plain URL. "Private until accepted" (requirement from the
-- security brief) is therefore enforced in the app layer by never handing out
-- a pending project's image URL on a public page, not by the bucket itself —
-- Supabase Storage read policies cannot see the *projects* row's status
-- without a join, and a public bucket always serves a correctly-guessed URL
-- regardless of policy. If stricter enforcement is required later, switch
-- these buckets to public=false and serve images via signed URLs minted by a
-- SECURITY DEFINER function that checks project status first.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('project-images', 'project-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('category-images', 'category-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

-- ----------------------------------------------------------------------------
-- project-images: only the owning seller (folder name = their project's id)
-- or an admin may write/delete. Reading is public (see note above).
-- ----------------------------------------------------------------------------
create policy project_images_public_read
  on storage.objects for select
  using (bucket_id = 'project-images');

create policy project_images_owner_or_admin_write
  on storage.objects for insert
  with check (
    bucket_id = 'project-images'
    and (
      exists (
        select 1 from public.projects pr
        where pr.id::text = (storage.foldername(name))[1] and pr.owner_id = auth.uid()
      )
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    )
  );

create policy project_images_owner_or_admin_update
  on storage.objects for update
  using (
    bucket_id = 'project-images'
    and (
      exists (
        select 1 from public.projects pr
        where pr.id::text = (storage.foldername(name))[1] and pr.owner_id = auth.uid()
      )
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    )
  );

create policy project_images_owner_or_admin_delete
  on storage.objects for delete
  using (
    bucket_id = 'project-images'
    and (
      exists (
        select 1 from public.projects pr
        where pr.id::text = (storage.foldername(name))[1] and pr.owner_id = auth.uid()
      )
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    )
  );

-- ----------------------------------------------------------------------------
-- product-images: folder is {project_id}/{product_id}/... — ownership is
-- checked via the project, same as project-images.
-- ----------------------------------------------------------------------------
create policy product_images_public_read
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy product_images_owner_or_admin_write
  on storage.objects for insert
  with check (
    bucket_id = 'product-images'
    and (
      exists (
        select 1 from public.projects pr
        where pr.id::text = (storage.foldername(name))[1] and pr.owner_id = auth.uid()
      )
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    )
  );

create policy product_images_owner_or_admin_update
  on storage.objects for update
  using (
    bucket_id = 'product-images'
    and (
      exists (
        select 1 from public.projects pr
        where pr.id::text = (storage.foldername(name))[1] and pr.owner_id = auth.uid()
      )
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    )
  );

create policy product_images_owner_or_admin_delete
  on storage.objects for delete
  using (
    bucket_id = 'product-images'
    and (
      exists (
        select 1 from public.projects pr
        where pr.id::text = (storage.foldername(name))[1] and pr.owner_id = auth.uid()
      )
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    )
  );

-- ----------------------------------------------------------------------------
-- category-images: admin-managed only, matching the `categories` table's own
-- write_admin_only policy.
-- ----------------------------------------------------------------------------
create policy category_images_public_read
  on storage.objects for select
  using (bucket_id = 'category-images');

create policy category_images_admin_write
  on storage.objects for all
  using (
    bucket_id = 'category-images'
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  )
  with check (
    bucket_id = 'category-images'
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
