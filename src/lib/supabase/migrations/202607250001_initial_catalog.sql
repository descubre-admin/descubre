-- Enable UUID generation.
create extension if not exists pgcrypto;

-- Cities supported by Descubre.
create table public.cities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  province text not null,
  country_code text not null default 'AR',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Main establishment categories.
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon_name text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Generic entity shared by accommodations, restaurants and businesses.
create table public.establishments (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id),
  category_id uuid not null references public.categories(id),
  name text not null,
  slug text not null,
  short_description text,
  description text,
  address text,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  whatsapp text,
  phone text,
  email text,
  website_url text,
  instagram_url text,
  status text not null default 'draft'
    check (
      status in (
        'draft',
        'pending_review',
        'rejected',
        'published',
        'paused',
        'suspended'
      )
    ),
  is_featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint establishments_city_slug_unique
    unique (city_id, slug),

  constraint establishments_coordinates_valid
    check (
      (latitude is null and longitude is null)
      or
      (
        latitude between -90 and 90
        and longitude between -180 and 180
      )
    )
);

-- Accommodation-specific information.
create table public.accommodations (
  establishment_id uuid primary key
    references public.establishments(id)
    on delete cascade,

  price_per_night numeric(12, 2),
  currency_code text not null default 'ARS',
  capacity integer not null
    check (capacity > 0),
  bedrooms integer not null default 0
    check (bedrooms >= 0),
  bathrooms integer not null default 0
    check (bathrooms >= 0),
  distance_to_beach integer
    check (distance_to_beach >= 0),
  has_garage boolean not null default false,
  allows_pets boolean not null default false,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint accommodations_price_valid
    check (
      price_per_night is null
      or price_per_night >= 0
    )
);

-- Useful indexes for public listings.
create index establishments_city_id_idx
  on public.establishments(city_id);

create index establishments_category_id_idx
  on public.establishments(category_id);

create index establishments_status_idx
  on public.establishments(status);

create index establishments_public_listing_idx
  on public.establishments(city_id, category_id, status);

-- Automatically update updated_at.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger cities_set_updated_at
before update on public.cities
for each row
execute function public.set_updated_at();

create trigger categories_set_updated_at
before update on public.categories
for each row
execute function public.set_updated_at();

create trigger establishments_set_updated_at
before update on public.establishments
for each row
execute function public.set_updated_at();

create trigger accommodations_set_updated_at
before update on public.accommodations
for each row
execute function public.set_updated_at();

-- Enable Row Level Security.
alter table public.cities enable row level security;
alter table public.categories enable row level security;
alter table public.establishments enable row level security;
alter table public.accommodations enable row level security;

-- Public catalog policies.
create policy "Anyone can read active cities"
on public.cities
for select
to anon, authenticated
using (is_active = true);

create policy "Anyone can read active categories"
on public.categories
for select
to anon, authenticated
using (is_active = true);

create policy "Anyone can read published establishments"
on public.establishments
for select
to anon, authenticated
using (status = 'published');

create policy "Anyone can read published accommodations"
on public.accommodations
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.establishments
    where establishments.id = accommodations.establishment_id
      and establishments.status = 'published'
  )
);

-- Initial city.
insert into public.cities (
  name,
  slug,
  province
)
values (
  'Reta',
  'reta',
  'Buenos Aires'
);

-- Initial categories.
insert into public.categories (
  name,
  slug,
  description,
  icon_name,
  display_order
)
values
  (
    'Alojamientos',
    'accommodations',
    'Casas, departamentos y cabañas.',
    'BedDouble',
    1
  ),
  (
    'Gastronomía',
    'gastronomy',
    'Restaurantes, bares y cafeterías.',
    'Utensils',
    2
  ),
  (
    'Comercios',
    'businesses',
    'Productos, servicios y comercios locales.',
    'Store',
    3
  ),
  (
    'Promociones',
    'promotions',
    'Ofertas y beneficios disponibles.',
    'Tags',
    4
  );

-- Initial accommodation.
with new_establishment as (
  insert into public.establishments (
    city_id,
    category_id,
    name,
    slug,
    short_description,
    description,
    address,
    whatsapp,
    status,
    published_at
  )
  select
    cities.id,
    categories.id,
    'Casa del Mar',
    'casa-del-mar',
    'Casa familiar cerca de la playa.',
    'Casa amplia y luminosa, ideal para familias que buscan descansar cerca de la playa.',
    'Reta, Buenos Aires',
    '5492983123456',
    'published',
    now()
  from public.cities
  cross join public.categories
  where cities.slug = 'reta'
    and categories.slug = 'accommodations'
  returning id
)
insert into public.accommodations (
  establishment_id,
  price_per_night,
  currency_code,
  capacity,
  bedrooms,
  bathrooms,
  distance_to_beach,
  has_garage,
  allows_pets,
  is_available
)
select
  id,
  85000,
  'ARS',
  6,
  3,
  2,
  250,
  true,
  true,
  true
from new_establishment;