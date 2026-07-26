create table public.amenities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  icon_name text,
  category text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.accommodation_amenities (
  accommodation_id uuid not null
    references public.accommodations(establishment_id)
    on delete cascade,

  amenity_id uuid not null
    references public.amenities(id)
    on delete cascade,

  created_at timestamptz not null default now(),

  primary key (accommodation_id, amenity_id)
);

create index accommodation_amenities_amenity_id_idx
on public.accommodation_amenities (amenity_id);