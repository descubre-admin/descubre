create table if not exists public.business_flyers (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 120),
  starts_at date,
  ends_at date,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.business_flyer_items (
  id uuid primary key default gen_random_uuid(),
  flyer_id uuid not null references public.business_flyers(id) on delete cascade,
  catalog_item_id uuid not null references public.business_catalog_items(id) on delete cascade,
  regular_price numeric(12,2),
  offer_price numeric(12,2),
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (flyer_id, catalog_item_id)
);

create index if not exists business_flyers_establishment_idx on public.business_flyers(establishment_id, created_at desc);
create index if not exists business_flyer_items_flyer_idx on public.business_flyer_items(flyer_id, display_order);

alter table public.business_flyers enable row level security;
alter table public.business_flyer_items enable row level security;

drop policy if exists "business_flyers_manage_members" on public.business_flyers;
create policy "business_flyers_manage_members" on public.business_flyers
for all to authenticated
using (exists (
  select 1 from public.establishment_members em
  where em.establishment_id = business_flyers.establishment_id
    and em.user_id = auth.uid()
    and em.role in ('owner','manager')
))
with check (exists (
  select 1 from public.establishment_members em
  where em.establishment_id = business_flyers.establishment_id
    and em.user_id = auth.uid()
    and em.role in ('owner','manager')
));

drop policy if exists "business_flyer_items_manage_members" on public.business_flyer_items;
create policy "business_flyer_items_manage_members" on public.business_flyer_items
for all to authenticated
using (exists (
  select 1 from public.business_flyers f
  join public.establishment_members em on em.establishment_id = f.establishment_id
  where f.id = business_flyer_items.flyer_id
    and em.user_id = auth.uid()
    and em.role in ('owner','manager')
))
with check (exists (
  select 1 from public.business_flyers f
  join public.establishment_members em on em.establishment_id = f.establishment_id
  where f.id = business_flyer_items.flyer_id
    and em.user_id = auth.uid()
    and em.role in ('owner','manager')
));

drop policy if exists "business_flyers_public_published" on public.business_flyers;
create policy "business_flyers_public_published" on public.business_flyers
for select to anon, authenticated
using (status = 'published');

drop policy if exists "business_flyer_items_public_published" on public.business_flyer_items;
create policy "business_flyer_items_public_published" on public.business_flyer_items
for select to anon, authenticated
using (exists (
  select 1 from public.business_flyers f
  where f.id = business_flyer_items.flyer_id and f.status = 'published'
));
