/*
 * Pre-launch fix for promotion image reads.
 *
 * The promotion-images bucket is private and images are served with signed URLs.
 * Historical policies tied reads to the uploader id in the first path segment,
 * which can prevent legitimate managed/public views from obtaining a signed URL.
 *
 * This helper authorizes:
 * - active owners/managers of the establishment, regardless of who uploaded it;
 * - anonymous/authenticated visitors only when the related promotion is currently
 *   public and its establishment is published.
 */

create or replace function public.can_read_promotion_storage_object(
  object_name text
)
returns boolean
language sql
stable
security definer
set search_path = public, storage
as $$
  with path_parts as (
    select
      (storage.foldername(object_name))[2] as establishment_id_text,
      (storage.foldername(object_name))[3] as promotion_id_text
  )
  select exists (
    select 1
    from path_parts
    join public.promotions as promotion
      on promotion.id::text = path_parts.promotion_id_text
     and promotion.establishment_id::text = path_parts.establishment_id_text
    join public.establishments as establishment
      on establishment.id = promotion.establishment_id
    where
      (
        auth.uid() is not null
        and exists (
          select 1
          from public.establishment_members as membership
          join public.profiles as actor_profile
            on actor_profile.id = auth.uid()
          where membership.establishment_id = promotion.establishment_id
            and membership.user_id = auth.uid()
            and membership.role in ('owner', 'manager')
            and actor_profile.account_status = 'active'
        )
      )
      or
      (
        establishment.status = 'published'
        and promotion.status in ('active', 'scheduled')
        and (promotion.starts_at is null or promotion.starts_at <= now())
        and (promotion.ends_at is null or promotion.ends_at > now())
      )
  );
$$;

revoke all
on function public.can_read_promotion_storage_object(text)
from public;

grant execute
on function public.can_read_promotion_storage_object(text)
to anon, authenticated;

drop policy if exists "Members can read promotion files"
on storage.objects;

drop policy if exists "Authorized users can read promotion files"
on storage.objects;

create policy "Authorized users can read promotion files"
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'promotion-images'
  and public.can_read_promotion_storage_object(name)
);
