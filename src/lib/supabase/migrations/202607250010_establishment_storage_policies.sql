/*
 * Los archivos del bucket público pueden consultarse,
 * pero solamente usuarios autenticados pueden subirlos.
 */
create policy "Members can upload establishment files"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'establishment-images'
  and (storage.foldername(name))[1] =
    (select auth.uid()::text)
  and exists (
    select 1
    from public.establishment_members
    where establishment_members.user_id =
      (select auth.uid())
      and establishment_members.establishment_id::text =
        (storage.foldername(name))[2]
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);

create policy "Members can update establishment files"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'establishment-images'
  and (storage.foldername(name))[1] =
    (select auth.uid()::text)
  and exists (
    select 1
    from public.establishment_members
    where establishment_members.user_id =
      (select auth.uid())
      and establishment_members.establishment_id::text =
        (storage.foldername(name))[2]
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
)
with check (
  bucket_id = 'establishment-images'
  and (storage.foldername(name))[1] =
    (select auth.uid()::text)
  and exists (
    select 1
    from public.establishment_members
    where establishment_members.user_id =
      (select auth.uid())
      and establishment_members.establishment_id::text =
        (storage.foldername(name))[2]
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);

create policy "Members can delete establishment files"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'establishment-images'
  and (storage.foldername(name))[1] =
    (select auth.uid()::text)
  and exists (
    select 1
    from public.establishment_members
    where establishment_members.user_id =
      (select auth.uid())
      and establishment_members.establishment_id::text =
        (storage.foldername(name))[2]
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);