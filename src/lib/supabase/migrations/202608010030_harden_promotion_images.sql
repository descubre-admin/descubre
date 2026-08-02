/*
 * Endurece el almacenamiento de imágenes de promociones:
 * - el bucket deja de ser público;
 * - cualquier owner/manager autorizado puede administrar la imagen;
 * - admite tanto las rutas históricas
 *   userId/establishmentId/promotionId/file
 *   como las nuevas rutas estables
 *   establishmentId/promotionId/cover.ext;
 * - los visitantes sólo pueden leer archivos de promociones realmente públicas.
 */

update storage.buckets
set public = false
where id = 'promotion-images';

drop policy if exists "Members can upload promotion files"
  on storage.objects;
drop policy if exists "Members can update promotion files"
  on storage.objects;
drop policy if exists "Members can delete promotion files"
  on storage.objects;
drop policy if exists "Public can read promotion files"
  on storage.objects;

create policy "Public can read promotion files"
on storage.objects
for select
using (
  bucket_id = 'promotion-images'
  and exists (
    select 1
    from public.promotions
    inner join public.establishments
      on establishments.id = promotions.establishment_id
    where promotions.id::text = coalesce(
      (storage.foldername(name))[3],
      (storage.foldername(name))[2]
    )
      and promotions.establishment_id::text = case
        when array_length(storage.foldername(name), 1) >= 3
          then (storage.foldername(name))[2]
        else (storage.foldername(name))[1]
      end
      and establishments.status = 'published'
      and promotions.status in ('active', 'scheduled')
      and (
        promotions.starts_at is null
        or promotions.starts_at <= now()
      )
      and (
        promotions.ends_at is null
        or promotions.ends_at > now()
      )
  )
);

create policy "Members can upload promotion files"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'promotion-images'
  and exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id = promotions.establishment_id
    where promotions.id::text = coalesce(
      (storage.foldername(name))[3],
      (storage.foldername(name))[2]
    )
      and promotions.establishment_id::text = case
        when array_length(storage.foldername(name), 1) >= 3
          then (storage.foldername(name))[2]
        else (storage.foldername(name))[1]
      end
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);

create policy "Members can update promotion files"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'promotion-images'
  and exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id = promotions.establishment_id
    where promotions.id::text = coalesce(
      (storage.foldername(name))[3],
      (storage.foldername(name))[2]
    )
      and promotions.establishment_id::text = case
        when array_length(storage.foldername(name), 1) >= 3
          then (storage.foldername(name))[2]
        else (storage.foldername(name))[1]
      end
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
)
with check (
  bucket_id = 'promotion-images'
  and exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id = promotions.establishment_id
    where promotions.id::text = coalesce(
      (storage.foldername(name))[3],
      (storage.foldername(name))[2]
    )
      and promotions.establishment_id::text = case
        when array_length(storage.foldername(name), 1) >= 3
          then (storage.foldername(name))[2]
        else (storage.foldername(name))[1]
      end
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);

create policy "Members can delete promotion files"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'promotion-images'
  and exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id = promotions.establishment_id
    where promotions.id::text = coalesce(
      (storage.foldername(name))[3],
      (storage.foldername(name))[2]
    )
      and promotions.establishment_id::text = case
        when array_length(storage.foldername(name), 1) >= 3
          then (storage.foldername(name))[2]
        else (storage.foldername(name))[1]
      end
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);
