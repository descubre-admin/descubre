begin;

alter table public.cities add column is_public boolean not null default true;

create function public.require_public_city_for_establishment()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'published' and not exists (
    select 1 from public.cities city
    where city.id = new.city_id and city.is_active and city.is_public
  ) then
    raise exception 'ESTABLISHMENT_CITY_NOT_PUBLIC';
  end if;
  return new;
end;
$$;

revoke all on function public.require_public_city_for_establishment() from public, anon, authenticated;

create trigger require_public_city_for_establishment
before insert or update of status, city_id on public.establishments
for each row execute function public.require_public_city_for_establishment();

create or replace function public.create_local_traveler_request(
  request_token_hash text, request_arrival date, request_departure date,
  request_guests integer, request_budget integer, request_has_pet boolean,
  request_whatsapp text, request_name text, request_city_slug text
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if not exists (
    select 1 from public.cities where slug = request_city_slug and is_active and is_public
  ) then
    raise exception 'INVALID_TRAVEL_CITY';
  end if;

  new_id := public.create_named_traveler_request(
    request_token_hash, request_arrival, request_departure, request_guests,
    request_budget, request_has_pet, request_whatsapp, request_name
  );

  update public.traveler_requests set city_slug = request_city_slug where id = new_id;
  return new_id;
end;
$$;

commit;
