-- Promotion publication statuses.
create type public.promotion_status as enum (
  'draft',
  'scheduled',
  'active',
  'paused',
  'expired'
);

-- Promotions belong to an establishment, regardless of its category.
create table public.promotions (
  id uuid primary key default gen_random_uuid(),

  establishment_id uuid not null
    references public.establishments(id)
    on delete cascade,

  title text not null,

  slug text not null,

  short_description text,

  description text,

  terms_and_conditions text,

  status public.promotion_status not null default 'draft',

  starts_at timestamptz,

  ends_at timestamptz,

  original_price numeric(12, 2),

  promotional_price numeric(12, 2),

  currency_code text not null default 'ARS',

  discount_percentage numeric(5, 2),

  is_featured boolean not null default false,

  created_at timestamptz not null default now(),

  updated_at timestamptz not null default now(),

  constraint promotions_establishment_slug_unique
    unique (establishment_id, slug),

  constraint promotions_title_not_empty
    check (char_length(trim(title)) > 0),

  constraint promotions_slug_not_empty
    check (char_length(trim(slug)) > 0),

  constraint promotions_date_range_valid
    check (
      starts_at is null
      or ends_at is null
      or ends_at > starts_at
    ),

  constraint promotions_original_price_valid
    check (
      original_price is null
      or original_price >= 0
    ),

  constraint promotions_promotional_price_valid
    check (
      promotional_price is null
      or promotional_price >= 0
    ),

  constraint promotions_price_reduction_valid
    check (
      original_price is null
      or promotional_price is null
      or promotional_price <= original_price
    ),

  constraint promotions_discount_percentage_valid
    check (
      discount_percentage is null
      or discount_percentage between 0 and 100
    )
);

-- Indexes used by dashboard and public promotion listings.
create index promotions_establishment_id_idx
  on public.promotions(establishment_id);

create index promotions_status_idx
  on public.promotions(status);

create index promotions_public_listing_idx
  on public.promotions(status, starts_at, ends_at);

create index promotions_featured_idx
  on public.promotions(is_featured)
  where is_featured = true;

-- Automatically maintain updated_at.
create trigger promotions_set_updated_at
before update on public.promotions
for each row
execute function public.set_updated_at();

-- Protect promotions with Row Level Security.
alter table public.promotions
enable row level security;

-- Visitors can only read currently active promotions
-- belonging to published establishments.
create policy "Anyone can read active promotions"
on public.promotions
for select
to anon, authenticated
using (
  status = 'active'
  and (starts_at is null or starts_at <= now())
  and (ends_at is null or ends_at > now())
  and exists (
    select 1
    from public.establishments
    where establishments.id = promotions.establishment_id
      and establishments.status = 'published'
  )
);

-- Establishment owners and managers can read every promotion,
-- including drafts, scheduled, paused and expired promotions.
create policy "Members can read establishment promotions"
on public.promotions
for select
to authenticated
using (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      promotions.establishment_id
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);

-- Establishment owners and managers can create promotions.
create policy "Members can create establishment promotions"
on public.promotions
for insert
to authenticated
with check (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      promotions.establishment_id
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);

-- Establishment owners and managers can update promotions.
create policy "Members can update establishment promotions"
on public.promotions
for update
to authenticated
using (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      promotions.establishment_id
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
)
with check (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      promotions.establishment_id
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);

-- Establishment owners and managers can delete promotions.
create policy "Members can delete establishment promotions"
on public.promotions
for delete
to authenticated
using (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      promotions.establishment_id
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);