drop function if exists public.create_establishment_draft(
  text,
  text,
  uuid,
  uuid,
  text,
  text,
  text,
  text
);

create or replace function public.create_establishment_draft(
  establishment_name text,
  establishment_slug text,
  establishment_city_id uuid,
  establishment_category_id uuid,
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
  new_establishment_id uuid;
  selected_category_slug text;
begin
  authenticated_user_id := auth.uid();

  if authenticated_user_id is null then
    raise exception 'Authentication required';
  end if;

  if trim(establishment_name) = '' then
    raise exception 'Establishment name is required';
  end if;

  if trim(establishment_slug) = '' then
    raise exception 'Establishment slug is required';
  end if;

  if not exists (
    select 1
    from public.cities
    where id = establishment_city_id
      and is_active = true
  ) then
    raise exception 'Invalid city';
  end if;

  select slug
  into selected_category_slug
  from public.categories
  where id = establishment_category_id
    and is_active = true;

  if selected_category_slug is null then
    raise exception 'Invalid category';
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
      raise exception 'Accommodation bedrooms are required';
    end if;

    if accommodation_bathrooms is null
      or accommodation_bathrooms < 0
    then
      raise exception 'Accommodation bathrooms are required';
    end if;

    if accommodation_price_per_night is not null
      and accommodation_price_per_night < 0
    then
      raise exception 'Invalid accommodation price';
    end if;
  end if;

  insert into public.establishments (
    city_id,
    category_id,
    name,
    slug,
    short_description,
    description,
    address,
    whatsapp,
    status
  )
  values (
    establishment_city_id,
    establishment_category_id,
    trim(establishment_name),
    trim(establishment_slug),
    nullif(trim(establishment_short_description), ''),
    nullif(trim(establishment_description), ''),
    nullif(trim(establishment_address), ''),
    nullif(trim(establishment_whatsapp), ''),
    'draft'
  )
  returning id into new_establishment_id;

  insert into public.establishment_members (
    establishment_id,
    user_id,
    role
  )
  values (
    new_establishment_id,
    authenticated_user_id,
    'owner'
  );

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
      new_establishment_id,
      accommodation_price_per_night,
      accommodation_capacity,
      accommodation_bedrooms,
      accommodation_bathrooms,
      accommodation_distance_to_beach_meters,
      accommodation_has_garage,
      accommodation_allows_pets,
      accommodation_is_available
    );
  end if;

  return new_establishment_id;
end;
$$;

revoke all
on function public.create_establishment_draft(
  text,
  text,
  uuid,
  uuid,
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
on function public.create_establishment_draft(
  text,
  text,
  uuid,
  uuid,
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