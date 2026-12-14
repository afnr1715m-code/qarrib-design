-- ============================================================================
-- Fix: deleting a product with images was impossible.
-- ----------------------------------------------------------------------------
-- enforce_product_image_count() (migration 4) blocks any DELETE on
-- product_images that would leave a product with 0 images. But deleting a
-- product itself cascades (ON DELETE CASCADE) into deleting its
-- product_images rows one by one — and that same check fired on the last
-- image row, aborting the whole product DELETE with "a product must keep at
-- least 1 image". Confirmed directly: a product with 2 images could not be
-- deleted at all.
--
-- Fix: once the parent product row no longer exists (true only mid-cascade,
-- since the FK cascade trigger runs after the product row is gone), skip the
-- minimum-count check. A normal standalone image deletion on a still-live
-- product is unaffected and still enforces "at least 1 image".
-- ============================================================================

create or replace function public.enforce_product_image_count()
returns trigger
language plpgsql
as $$
declare
  affected_product uuid;
  current_count integer;
begin
  affected_product := coalesce(new.product_id, old.product_id);

  select count(*) into current_count
  from public.product_images
  where product_id = affected_product
    and id is distinct from (case when tg_op = 'DELETE' then old.id else null end);

  if tg_op = 'INSERT' and current_count >= 3 then
    raise exception 'a product may have at most 3 images';
  end if;

  if tg_op = 'DELETE' and current_count < 1
     and exists (select 1 from public.products where id = affected_product) then
    raise exception 'a product must keep at least 1 image';
  end if;

  return coalesce(new, old);
end;
$$;
