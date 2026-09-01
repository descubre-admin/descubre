create table if not exists public.business_catalog_offers (
  id uuid primary key default gen_random_uuid(),
  catalog_item_id uuid not null unique references public.business_catalog_items(id) on delete cascade,
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  offer_price numeric(12,2) not null check (offer_price >= 0),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create index if not exists business_catalog_offers_active_idx
  on public.business_catalog_offers(is_active, starts_at, ends_at);
create index if not exists business_catalog_offers_establishment_idx
  on public.business_catalog_offers(establishment_id);

alter table public.business_catalog_offers enable row level security;

drop policy if exists "business_catalog_offers_manage_members" on public.business_catalog_offers;
create policy "business_catalog_offers_manage_members" on public.business_catalog_offers
for all to authenticated
using (exists (
  select 1 from public.establishment_members em
  where em.establishment_id = business_catalog_offers.establishment_id
    and em.user_id = auth.uid()
    and em.role in ('owner','manager')
))
with check (exists (
  select 1 from public.establishment_members em
  where em.establishment_id = business_catalog_offers.establishment_id
    and em.user_id = auth.uid()
    and em.role in ('owner','manager')
));

drop policy if exists "business_catalog_offers_public_read" on public.business_catalog_offers;
create policy "business_catalog_offers_public_read" on public.business_catalog_offers
for select to anon, authenticated
using (
  is_active = true
  and starts_at <= now()
  and ends_at >= now()
);
