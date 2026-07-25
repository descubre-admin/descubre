create or replace function public.update_establishment_draft(
  target_establishment_id uuid,
  establishment_name text,
  establishment_short_description text,
  establishment_description text,
  establishment_address text,
  establishment_whatsapp text,
  accommodation_price_per_night numeric default null,
  accommodation_capacity integer default null,
  accommodation_bedrooms integer default null,
  accommodation_bathrooms integer default null,
  accommodation_distance_to_beach_meters integer default null,
  accommodation_has_garage boolean default false,
  accommodation_allows_pets boolean default false,
  accommodation_is_available boolean default true
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user_id uuid;
  selected_category_slug text;
begin
  authenticated_user_id := auth.uid();

  if authenticated_user_id is null then
    raise exception 'Authentication required';
  end if;

  /*
   * Confirmamos que el usuario pertenece al establecimiento.
   * Puede editarlo tanto un owner como un manager.
   */
  if not exists (
    select 1
    from public.establishment_members
    where establishment_id = target_establishment_id
      and user_id = authenticated_user_id
      and role in ('owner', 'manager')
  ) then
    raise exception 'You cannot edit this establishment';
  end if;

  if trim(establishment_name) = '' then
    raise exception 'Establishment name is required';
  end if;

  select categories.slug
  into selected_category_slug
  from public.establishments
  inner join public.categories
    on categories.id = establishments.category_id
  where establishments.id = target_establishment_id;

  if selected_category_slug is null then
    raise exception 'Establishment not found';
  end if;

  if selected_category_slug = 'accommodations' then
    if accommodation_capacity is null
      or accommodation_capacity <= 0
    then
      raise exception 'Accommodation capacity is required';
    end if;

    if accommodation_bedrooms is null
      or accommodation_bedrooms < 0
    then
      raise exception 'Invalid number of bedrooms';
    end if;

    if accommodation_bathrooms is null
      or accommodation_bathrooms < 0
    then
      raise exception 'Invalid number of bathrooms';
    end if;

    if accommodation_price_per_night is not null
      and accommodation_price_per_night < 0
    then
      raise exception 'Invalid accommodation price';
    end if;

    if accommodation_distance_to_beach_meters is not null
      and accommodation_distance_to_beach_meters < 0
    then
      raise exception 'Invalid distance to beach';
    end if;
  end if;

  update public.establishments
  set
    name = trim(establishment_name),
    short_description =
      nullif(trim(establishment_short_description), ''),
    description =
      nullif(trim(establishment_description), ''),
    address =
      nullif(trim(establishment_address), ''),
    whatsapp =
      nullif(trim(establishment_whatsapp), ''),
    updated_at = now()
  where id = target_establishment_id;

  if selected_category_slug = 'accommodations' then
    insert into public.accommodations (
      establishment_id,
      price_per_night,
      capacity,
      bedrooms,
      bathrooms,
      distance_to_beach_meters,
      has_garage,
      allows_pets,
      is_available
    )
    values (
      target_establishment_id,
      accommodation_price_per_night,
      accommodation_capacity,
      accommodation_bedrooms,
      accommodation_bathrooms,
      accommodation_distance_to_beach_meters,
      accommodation_has_garage,
      accommodation_allows_pets,
      accommodation_is_available
    )
    on conflict (establishment_id)
    do update set
      price_per_night =
        excluded.price_per_night,
      capacity =
        excluded.capacity,
      bedrooms =
        excluded.bedrooms,
      bathrooms =
        excluded.bathrooms,
      distance_to_beach_meters =
        excluded.distance_to_beach_meters,
      has_garage =
        excluded.has_garage,
      allows_pets =
        excluded.allows_pets,
      is_available =
        excluded.is_available;
  end if;

  return target_establishment_id;
end;
$$;

revoke all
on function public.update_establishment_draft(
  uuid,
  text,
  text,
  text,
  text,
  text,
  numeric,
  integer,
  integer,
  integer,
  integer,
  boolean,
  boolean,
  boolean
)
from public;

grant execute
on function public.update_establishment_draft(
  uuid,
  text,
  text,
  text,
  text,
  text,
  numeric,
  integer,
  integer,
  integer,
  integer,
  boolean,
  boolean,
  boolean
)
to authenticated;