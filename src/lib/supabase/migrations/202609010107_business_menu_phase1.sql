create table if not exists public.business_menu_items (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  category text not null default 'Otros',
  name text not null check (char_length(name) between 2 and 120),
  description text,
  price numeric(12,2),
  image_path text,
  is_available boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists business_menu_items_establishment_idx
  on public.business_menu_items(establishment_id, category, display_order);

alter table public.business_menu_items enable row level security;

drop policy if exists "business_menu_items_manage_members" on public.business_menu_items;
create policy "business_menu_items_manage_members" on public.business_menu_items
for all to authenticated
using (exists (
  select 1 from public.establishment_members em
  where em.establishment_id = business_menu_items.establishment_id
    and em.user_id = auth.uid()
    and em.role in ('owner','manager')
))
with check (exists (
  select 1 from public.establishment_members em
  where em.establishment_id = business_menu_items.establishment_id
    and em.user_id = auth.uid()
    and em.role in ('owner','manager')
));

drop policy if exists "business_menu_items_public_read" on public.business_menu_items;
create policy "business_menu_items_public_read" on public.business_menu_items
for select to anon, authenticated
using (true);

insert into storage.buckets (id, name, public)
values ('business-menu-images', 'business-menu-images', true)
on conflict (id) do update set public = true;

drop policy if exists "business_menu_images_public_read" on storage.objects;
create policy "business_menu_images_public_read" on storage.objects
for select to public using (bucket_id = 'business-menu-images');

drop policy if exists "business_menu_images_member_insert" on storage.objects;
create policy "business_menu_images_member_insert" on storage.objects
for insert to authenticated with check (
  bucket_id = 'business-menu-images'
  and exists (
    select 1 from public.establishment_members em
    where em.establishment_id::text = (storage.foldername(name))[1]
      and em.user_id = auth.uid()
      and em.role in ('owner','manager')
  )
);

drop policy if exists "business_menu_images_member_update" on storage.objects;
create policy "business_menu_images_member_update" on storage.objects
for update to authenticated using (
  bucket_id = 'business-menu-images'
  and exists (
    select 1 from public.establishment_members em
    where em.establishment_id::text = (storage.foldername(name))[1]
      and em.user_id = auth.uid()
      and em.role in ('owner','manager')
  )
);
