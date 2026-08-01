create table public.promotion_images (
  id uuid primary key default gen_random_uuid(),

  promotion_id uuid not null
    references public.promotions(id)
    on delete cascade,

  storage_path text not null,

  alt_text text,

  created_at timestamptz not null default now(),

  constraint promotion_images_one_image_per_promotion
    unique (promotion_id),

  constraint promotion_images_storage_path_unique
    unique (storage_path)
);

create index promotion_images_promotion_id_idx
  on public.promotion_images(promotion_id);

alter table public.promotion_images
enable row level security;


/*
 * Los visitantes pueden ver la imagen de una promoción
 * cuando la promoción es pública y pertenece a un
 * establecimiento publicado.
 *
 * Los miembros también pueden verla mientras editan
 * promociones en borrador, pausadas o programadas.
 */
create policy "Public and members can read promotion images"
on public.promotion_images
for select
using (
  exists (
    select 1
    from public.promotions
    inner join public.establishments
      on establishments.id =
        promotions.establishment_id
    where promotions.id =
      promotion_images.promotion_id
      and establishments.status =
        'published'
      and (
        (
          promotions.status = 'active'
          and (
            promotions.starts_at is null
            or promotions.starts_at <= now()
          )
        )
        or
        (
          promotions.status = 'scheduled'
          and promotions.starts_at is not null
          and promotions.starts_at <= now()
        )
      )
      and (
        promotions.ends_at is null
        or promotions.ends_at > now()
      )
  )
  or
  exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id =
      promotion_images.promotion_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);


create policy "Members can insert promotion images"
on public.promotion_images
for insert
to authenticated
with check (
  exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id =
      promotion_images.promotion_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);


create policy "Members can update promotion images"
on public.promotion_images
for update
to authenticated
using (
  exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id =
      promotion_images.promotion_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
)
with check (
  exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id =
      promotion_images.promotion_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);


create policy "Members can delete promotion images"
on public.promotion_images
for delete
to authenticated
using (
  exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id =
      promotion_images.promotion_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);


/*
 * Bucket público para imágenes promocionales.
 * Una promoción tendrá como máximo una imagen.
 */
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'promotion-images',
  'promotion-images',
  true,
  5242880,
  array[
    'image/jpeg',
    'image/png',
    'image/webp'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit =
    excluded.file_size_limit,
  allowed_mime_types =
    excluded.allowed_mime_types;


/*
 * Ruta esperada:
 *
 * userId / establishmentId / promotionId / filename
 */
create policy "Members can upload promotion files"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'promotion-images'
  and (storage.foldername(name))[1] =
    (select auth.uid()::text)
  and exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id::text =
      (storage.foldername(name))[3]
      and promotions.establishment_id::text =
        (storage.foldername(name))[2]
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);


create policy "Members can update promotion files"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'promotion-images'
  and (storage.foldername(name))[1] =
    (select auth.uid()::text)
  and exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id::text =
      (storage.foldername(name))[3]
      and promotions.establishment_id::text =
        (storage.foldername(name))[2]
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
)
with check (
  bucket_id = 'promotion-images'
  and (storage.foldername(name))[1] =
    (select auth.uid()::text)
  and exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id::text =
      (storage.foldername(name))[3]
      and promotions.establishment_id::text =
        (storage.foldername(name))[2]
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);


create policy "Members can delete promotion files"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'promotion-images'
  and (storage.foldername(name))[1] =
    (select auth.uid()::text)
  and exists (
    select 1
    from public.promotions
    inner join public.establishment_members
      on establishment_members.establishment_id =
        promotions.establishment_id
    where promotions.id::text =
      (storage.foldername(name))[3]
      and promotions.establishment_id::text =
        (storage.foldername(name))[2]
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);