-- Accommodation complexes and their independently bookable units.
-- This is additive: existing accommodation publications remain individual.

alter table public.establishments
add column if not exists accommodation_mode text not null default 'individual';

alter table public.establishments
drop constraint if exists establishments_accommodation_mode_valid;

alter table public.establishments
add constraint establishments_accommodation_mode_valid
check (accommodation_mode in ('individual', 'complex'));

create table if not exists public.accommodation_units (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  name text not null,
  unit_type text not null default 'cabin'
    check (unit_type in ('cabin', 'apartment', 'house', 'room', 'other')),
  description text,
  price_per_night numeric(12,2),
  currency_code text not null default 'ARS',
  capacity integer not null check (capacity > 0),
  bedrooms integer not null default 0 check (bedrooms >= 0),
  bathrooms integer not null default 0 check (bathrooms >= 0),
  minimum_nights integer not null default 1 check (minimum_nights > 0),
  has_garage boolean not null default false,
  allows_pets boolean not null default false,
  is_available boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint accommodation_units_name_length check (char_length(trim(name)) between 1 and 120),
  constraint accommodation_units_price_valid check (price_per_night is null or price_per_night >= 0)
);

create index if not exists accommodation_units_establishment_idx
  on public.accommodation_units(establishment_id, display_order, created_at);

create table if not exists public.accommodation_unit_amenities (
  unit_id uuid not null references public.accommodation_units(id) on delete cascade,
  amenity_id uuid not null references public.amenities(id) on delete cascade,
  primary key (unit_id, amenity_id)
);

create trigger accommodation_units_set_updated_at
before update on public.accommodation_units
for each row
execute function public.set_updated_at();

alter table public.accommodation_units enable row level security;
alter table public.accommodation_unit_amenities enable row level security;

create policy "Members can manage accommodation units"
on public.accommodation_units
for all
to authenticated
using (
  exists (
    select 1 from public.establishment_members m
    where m.establishment_id = accommodation_units.establishment_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'manager')
  )
)
with check (
  exists (
    select 1 from public.establishment_members m
    where m.establishment_id = accommodation_units.establishment_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'manager')
  )
);

create policy "Anyone can read published accommodation units"
on public.accommodation_units
for select
to anon, authenticated
using (
  exists (
    select 1 from public.establishments e
    where e.id = accommodation_units.establishment_id
      and e.status = 'published'
      and e.accommodation_mode = 'complex'
  )
);

create policy "Members can manage accommodation unit amenities"
on public.accommodation_unit_amenities
for all
to authenticated
using (
  exists (
    select 1
    from public.accommodation_units u
    join public.establishment_members m on m.establishment_id = u.establishment_id
    where u.id = accommodation_unit_amenities.unit_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'manager')
  )
)
with check (
  exists (
    select 1
    from public.accommodation_units u
    join public.establishment_members m on m.establishment_id = u.establishment_id
    where u.id = accommodation_unit_amenities.unit_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'manager')
  )
);

create policy "Anyone can read published accommodation unit amenities"
on public.accommodation_unit_amenities
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.accommodation_units u
    join public.establishments e on e.id = u.establishment_id
    where u.id = accommodation_unit_amenities.unit_id
      and e.status = 'published'
      and e.accommodation_mode = 'complex'
  )
);

create or replace function public.set_accommodation_mode(
  target_establishment_id uuid,
  target_mode text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if target_mode not in ('individual', 'complex') then
    raise exception 'Invalid accommodation mode';
  end if;

  if not exists (
    select 1 from public.establishment_members m
    where m.establishment_id = target_establishment_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'manager')
  ) then
    raise exception 'Not authorized';
  end if;

  if not exists (
    select 1 from public.establishments e
    join public.categories c on c.id = e.category_id
    where e.id = target_establishment_id
      and c.slug = 'accommodations'
  ) then
    raise exception 'Establishment is not an accommodation';
  end if;

  update public.establishments
  set accommodation_mode = target_mode
  where id = target_establishment_id;
end;
$$;

revoke all on function public.set_accommodation_mode(uuid, text) from public;
grant execute on function public.set_accommodation_mode(uuid, text) to authenticated;
