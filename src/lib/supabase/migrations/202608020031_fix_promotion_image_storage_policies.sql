/*
 * Corrige las políticas de Storage para imágenes de promociones.
 *
 * Admite ambas estructuras de ruta:
 * - histórica: userId/establishmentId/promotionId/file.ext
 * - actual:    establishmentId/promotionId/cover.ext
 *
 * La aplicación actual utiliza la segunda estructura.
 */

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


drop policy if exists "Members can upload promotion files"
  on storage.objects;

drop policy if exists "Members can update promotion files"
  on storage.objects;

drop policy if exists "Members can delete promotion files"
  on storage.objects;

drop policy if exists "Public can read promotion files"
  on storage.objects;


/*
 * Devuelve el establishmentId según la cantidad de carpetas:
 * - 3 carpetas: [userId, establishmentId, promotionId]
 * - 2 carpetas: [establishmentId, promotionId]
 */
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
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id::text = case
      when array_length(storage.foldername(name), 1) = 3
        then (storage.foldername(name))[3]
      when array_length(storage.foldername(name), 1) = 2
        then (storage.foldername(name))[2]
      else null
    end
      and promotions.establishment_id::text = case
        when array_length(storage.foldername(name), 1) = 3
          then (storage.foldername(name))[2]
        when array_length(storage.foldername(name), 1) = 2
          then (storage.foldername(name))[1]
        else null
      end
      and (
        array_length(storage.foldername(name), 1) = 2
        or (storage.foldername(name))[1] = auth.uid()::text
      )
      and establishment_members.user_id = auth.uid()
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
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id::text = case
      when array_length(storage.foldername(name), 1) = 3
        then (storage.foldername(name))[3]
      when array_length(storage.foldername(name), 1) = 2
        then (storage.foldername(name))[2]
      else null
    end
      and promotions.establishment_id::text = case
        when array_length(storage.foldername(name), 1) = 3
          then (storage.foldername(name))[2]
        when array_length(storage.foldername(name), 1) = 2
          then (storage.foldername(name))[1]
        else null
      end
      and (
        array_length(storage.foldername(name), 1) = 2
        or (storage.foldername(name))[1] = auth.uid()::text
      )
      and establishment_members.user_id = auth.uid()
      and establishment_members.role in ('owner', 'manager')
  )
)
with check (
  bucket_id = 'promotion-images'
  and exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id::text = case
      when array_length(storage.foldername(name), 1) = 3
        then (storage.foldername(name))[3]
      when array_length(storage.foldername(name), 1) = 2
        then (storage.foldername(name))[2]
      else null
    end
      and promotions.establishment_id::text = case
        when array_length(storage.foldername(name), 1) = 3
          then (storage.foldername(name))[2]
        when array_length(storage.foldername(name), 1) = 2
          then (storage.foldername(name))[1]
        else null
      end
      and (
        array_length(storage.foldername(name), 1) = 2
        or (storage.foldername(name))[1] = auth.uid()::text
      )
      and establishment_members.user_id = auth.uid()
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
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id::text = case
      when array_length(storage.foldername(name), 1) = 3
        then (storage.foldername(name))[3]
      when array_length(storage.foldername(name), 1) = 2
        then (storage.foldername(name))[2]
      else null
    end
      and promotions.establishment_id::text = case
        when array_length(storage.foldername(name), 1) = 3
          then (storage.foldername(name))[2]
        when array_length(storage.foldername(name), 1) = 2
          then (storage.foldername(name))[1]
        else null
      end
      and (
        array_length(storage.foldername(name), 1) = 2
        or (storage.foldername(name))[1] = auth.uid()::text
      )
      and establishment_members.user_id = auth.uid()
      and establishment_members.role in ('owner', 'manager')
  )
);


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
    where promotions.id::text = case
      when array_length(storage.foldername(name), 1) = 3
        then (storage.foldername(name))[3]
      when array_length(storage.foldername(name), 1) = 2
        then (storage.foldername(name))[2]
      else null
    end
      and promotions.establishment_id::text = case
        when array_length(storage.foldername(name), 1) = 3
          then (storage.foldername(name))[2]
        when array_length(storage.foldername(name), 1) = 2
          then (storage.foldername(name))[1]
        else null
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