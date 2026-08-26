-- Images that belong to a specific accommodation unit inside a complex.
-- Files reuse the existing public establishment-images bucket, but metadata is
-- kept separate so complex-wide photos and unit photos never get mixed.

create table if not exists public.accommodation_unit_images (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.accommodation_units(id) on delete cascade,
  storage_path text not null unique,
  alt_text text,
  display_order integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists accommodation_unit_images_unit_idx
  on public.accommodation_unit_images(unit_id, display_order, created_at);

create unique index if not exists accommodation_unit_images_one_cover_idx
  on public.accommodation_unit_images(unit_id)
  where is_cover = true;

alter table public.accommodation_unit_images enable row level security;

drop policy if exists "Members can manage accommodation unit images" on public.accommodation_unit_images;
create policy "Members can manage accommodation unit images"
on public.accommodation_unit_images
for all
to authenticated
using (
  exists (
    select 1
    from public.accommodation_units u
    join public.establishment_members m on m.establishment_id = u.establishment_id
    where u.id = accommodation_unit_images.unit_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'manager')
  )
)
with check (
  exists (
    select 1
    from public.accommodation_units u
    join public.establishment_members m on m.establishment_id = u.establishment_id
    where u.id = accommodation_unit_images.unit_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'manager')
  )
);

drop policy if exists "Anyone can read published accommodation unit images" on public.accommodation_unit_images;
create policy "Anyone can read published accommodation unit images"
on public.accommodation_unit_images
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.accommodation_units u
    join public.establishments e on e.id = u.establishment_id
    where u.id = accommodation_unit_images.unit_id
      and e.status = 'published'
      and e.accommodation_mode = 'complex'
  )
);
