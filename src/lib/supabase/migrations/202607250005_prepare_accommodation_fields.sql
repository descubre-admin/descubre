alter table public.accommodations
add column if not exists price_per_night numeric(12, 2);

alter table public.accommodations
add column if not exists capacity integer;

alter table public.accommodations
add column if not exists bedrooms integer;

alter table public.accommodations
add column if not exists bathrooms integer;

alter table public.accommodations
add column if not exists distance_to_beach_meters integer;

alter table public.accommodations
add column if not exists has_garage boolean
not null default false;

alter table public.accommodations
add column if not exists allows_pets boolean
not null default false;

alter table public.accommodations
add column if not exists is_available boolean
not null default true;