-- ============================================================================
-- Let a customer edit the rating/comment of her own review after posting.
-- ----------------------------------------------------------------------------
-- Deliberately NOT done via a column grant + RLS policy: this table already
-- grants seller-only columns (is_hidden_by_seller, seller_reply,
-- seller_replied_at) to `authenticated` for the seller's own moderation UPDATE.
-- Postgres column grants are additive across policies — if a customer's own
-- UPDATE passed RLS via a new "own row" policy, she would also be able to set
-- those seller-only columns on her own review in the same statement, since
-- grants aren't scoped per-policy. A SECURITY DEFINER RPC avoids that
-- entirely: it runs as the table owner, touches exactly the two columns it is
-- told to, and needs no new grant or RLS policy on the table at all.
-- ============================================================================

create function public.customer_edit_review(
  p_review_type public.review_target_type,
  p_review_id uuid,
  p_rating smallint,
  p_comment text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  is_mine boolean;
begin
  if p_rating < 1 or p_rating > 5 then
    raise exception 'rating must be between 1 and 5';
  end if;

  if p_review_type = 'project' then
    select exists (
      select 1 from public.project_reviews where id = p_review_id and customer_id = auth.uid()
    ) into is_mine;
    if not is_mine then
      raise exception 'not authorized to edit this review';
    end if;
    update public.project_reviews
    set rating = p_rating, comment = p_comment
    where id = p_review_id;
  else
    select exists (
      select 1 from public.product_reviews where id = p_review_id and customer_id = auth.uid()
    ) into is_mine;
    if not is_mine then
      raise exception 'not authorized to edit this review';
    end if;
    update public.product_reviews
    set rating = p_rating, comment = p_comment
    where id = p_review_id;
  end if;
end;
$$;

grant execute on function public.customer_edit_review(public.review_target_type, uuid, smallint, text) to authenticated;
