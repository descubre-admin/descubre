/*
 * Catálogo simple para comercios.
 * Permite publicar productos o servicios destacados con foto y precio opcionales.
 */
create table public.business_catalog_items (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  name text not null,
  description text,
  price numeric(12, 2),
  currency_code text not null default 'ARS',
  image_path text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint business_catalog_name_not_empty check (char_length(trim(name)) > 0),
  constraint business_catalog_name_length check (char_length(name) <= 120),
  constraint business_catalog_description_length check (description is null or char_length(description) <= 500),
  constraint business_catalog_price_valid check (price is null or price >= 0),
  constraint business_catalog_currency_valid check (currency_code in ('ARS', 'USD')),
  constraint business_catalog_display_order_valid check (display_order >= 0)
);

create index business_catalog_establishment_idx
  on public.business_catalog_items(establishment_id, display_order, created_at);

create trigger business_catalog_items_set_updated_at
before update on public.business_catalog_items
for each row execute function public.set_updated_at();

alter table public.business_catalog_items enable row level security;

create policy "Anyone can read active business catalog items"
on public.business_catalog_items
for select
to anon, authenticated
using (
  is_active = true
  and exists (
    select 1
    from public.establishments
    inner join public.categories on categories.id = establishments.category_id
    where establishments.id = business_catalog_items.establishment_id
      and establishments.status = 'published'
      and categories.slug = 'businesses'
  )
  or exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id = business_catalog_items.establishment_id
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);

create policy "Members can create business catalog items"
on public.business_catalog_items
for insert
to authenticated
with check (
  exists (
    select 1
    from public.establishment_members
    inner join public.establishments on establishments.id = establishment_members.establishment_id
    inner join public.categories on categories.id = establishments.category_id
    where establishment_members.establishment_id = business_catalog_items.establishment_id
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
      and categories.slug = 'businesses'
  )
);

create policy "Members can update business catalog items"
on public.business_catalog_items
for update
to authenticated
using (
  exists (
    select 1 from public.establishment_members
    where establishment_members.establishment_id = business_catalog_items.establishment_id
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
)
with check (
  exists (
    select 1 from public.establishment_members
    where establishment_members.establishment_id = business_catalog_items.establishment_id
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);

create policy "Members can delete business catalog items"
on public.business_catalog_items
for delete
to authenticated
using (
  exists (
    select 1 from public.establishment_members
    where establishment_members.establishment_id = business_catalog_items.establishment_id
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'business-catalog-images',
  'business-catalog-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

/* Ruta: establishmentId / itemId / cover.ext */
create policy "Members can upload business catalog images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'business-catalog-images'
  and exists (
    select 1
    from public.business_catalog_items
    inner join public.establishment_members
      on establishment_members.establishment_id = business_catalog_items.establishment_id
    where business_catalog_items.id::text = (storage.foldername(name))[2]
      and business_catalog_items.establishment_id::text = (storage.foldername(name))[1]
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);

create policy "Members can update business catalog images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'business-catalog-images'
  and exists (
    select 1
    from public.business_catalog_items
    inner join public.establishment_members
      on establishment_members.establishment_id = business_catalog_items.establishment_id
    where business_catalog_items.id::text = (storage.foldername(name))[2]
      and business_catalog_items.establishment_id::text = (storage.foldername(name))[1]
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
)
with check (
  bucket_id = 'business-catalog-images'
  and exists (
    select 1
    from public.business_catalog_items
    inner join public.establishment_members
      on establishment_members.establishment_id = business_catalog_items.establishment_id
    where business_catalog_items.id::text = (storage.foldername(name))[2]
      and business_catalog_items.establishment_id::text = (storage.foldername(name))[1]
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);

create policy "Members can delete business catalog images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'business-catalog-images'
  and exists (
    select 1
    from public.business_catalog_items
    inner join public.establishment_members
      on establishment_members.establishment_id = business_catalog_items.establishment_id
    where business_catalog_items.id::text = (storage.foldername(name))[2]
      and business_catalog_items.establishment_id::text = (storage.foldername(name))[1]
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);
