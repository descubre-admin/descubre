alter table public.accommodations
add column minimum_nights integer not null default 1;

alter table public.accommodations
add constraint accommodations_minimum_nights_check
check (minimum_nights >= 1);