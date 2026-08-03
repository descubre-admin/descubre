/*
 * Fix promotion image Storage RLS using a SECURITY DEFINER helper.
 *
 * Expected object path:
 * userId / establishmentId / promotionId / filename
 */

create or replace function public.can_manage_promotion_storage_object(
  object_name text
)
returns boolean
language sql
stable
security definer
set search_path = public, storage
as $$
  select exists (
    select 1
    from public.promotions as promotion
    inner join public.establishment_members as membership
      on membership.establishment_id = promotion.establishment_id
    where membership.user_id = auth.uid()
      and membership.role in ('owner', 'manager')
      and (storage.foldername(object_name))[1] = auth.uid()::text
      and promotion.establishment_id::text =
        (storage.foldername(object_name))[2]
      and promotion.id::text =
        (storage.foldername(object_name))[3]
  );
$$;

revoke all
on function public.can_manage_promotion_storage_object(text)
from public;

grant execute
on function public.can_manage_promotion_storage_object(text)
to authenticated;

update storage.buckets
set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array[
    'image/jpeg',
    'image/png',
    'image/webp'
  ]
where id = 'promotion-images';

drop policy if exists "Members can read promotion files"
  on storage.objects;
drop policy if exists "Members can upload promotion files"
  on storage.objects;
drop policy if exists "Members can update promotion files"
  on storage.objects;
drop policy if exists "Members can delete promotion files"
  on storage.objects;

create policy "Members can read promotion files"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'promotion-images'
  and public.can_manage_promotion_storage_object(name)
);

create policy "Members can upload promotion files"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'promotion-images'
  and public.can_manage_promotion_storage_object(name)
);

create policy "Members can update promotion files"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'promotion-images'
  and public.can_manage_promotion_storage_object(name)
)
with check (
  bucket_id = 'promotion-images'
  and public.can_manage_promotion_storage_object(name)
);

create policy "Members can delete promotion files"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'promotion-images'
  and public.can_manage_promotion_storage_object(name)
);