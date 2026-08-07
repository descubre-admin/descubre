alter table public.establishments
  add column if not exists latitude double precision,
  add column if not exists longitude double precision;

alter table public.establishments
  drop constraint if exists establishments_latitude_valid,
  drop constraint if exists establishments_longitude_valid;

alter table public.establishments
  add constraint establishments_latitude_valid
    check (latitude is null or latitude between -90 and 90),
  add constraint establishments_longitude_valid
    check (longitude is null or longitude between -180 and 180);

drop function if exists public.create_establishment_draft(
  text,
  text,
  uuid,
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
  integer,
  boolean,
  boolean,
  boolean,
  uuid[]
);

drop function if exists public.create_establishment_draft(
  text,
  text,
  uuid,
  uuid,
  text,
  text,
  text,
  text,
  double precision,
  double precision,
  numeric,
  integer,
  integer,
  integer,
  integer,
  integer,
  boolean,
  boolean,
  boolean,
  uuid[]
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
  establishment_instagram_url text,
  establishment_latitude double precision default null,
  establishment_longitude double precision default null,
  accommodation_price_per_night numeric default null,
  accommodation_capacity integer default null,
  accommodation_bedrooms integer default null,
  accommodation_bathrooms integer default null,
  accommodation_minimum_nights integer default 1,
  accommodation_distance_to_beach_meters integer default null,
  accommodation_has_garage boolean default false,
  accommodation_allows_pets boolean default false,
  accommodation_is_available boolean default true,
  accommodation_amenity_ids uuid[] default '{}'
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

  if (establishment_latitude is null) <>
    (establishment_longitude is null)
  then
    raise exception 'Latitude and longitude must be provided together';
  end if;

  if establishment_latitude is not null
    and establishment_latitude not between -90 and 90
  then
    raise exception 'Invalid latitude';
  end if;

  if establishment_longitude is not null
    and establishment_longitude not between -180 and 180
  then
    raise exception 'Invalid longitude';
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

    if accommodation_minimum_nights is null
      or accommodation_minimum_nights < 1
    then
      raise exception 'Invalid minimum nights';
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

  insert into public.establishments (
    city_id,
    category_id,
    name,
    slug,
    short_description,
    description,
    address,
    whatsapp,
    instagram_url,
    latitude,
    longitude,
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
    nullif(trim(establishment_instagram_url), ''),
    establishment_latitude,
    establishment_longitude,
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
      minimum_nights,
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
      accommodation_minimum_nights,
      accommodation_distance_to_beach_meters,
      accommodation_has_garage,
      accommodation_allows_pets,
      accommodation_is_available
    );

    insert into public.accommodation_amenities (
      accommodation_id,
      amenity_id
    )
    select
      new_establishment_id,
      amenity_id
    from unnest(
      coalesce(
        accommodation_amenity_ids,
        '{}'::uuid[]
      )
    ) as amenity_id
    inner join public.amenities
      on amenities.id = amenity_id
      and amenities.is_active = true
    on conflict do nothing;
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
  text,
  double precision,
  double precision,
  numeric,
  integer,
  integer,
  integer,
  integer,
  integer,
  boolean,
  boolean,
  boolean,
  uuid[]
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
  text,
  double precision,
  double precision,
  numeric,
  integer,
  integer,
  integer,
  integer,
  integer,
  boolean,
  boolean,
  boolean,
  uuid[]
)
to authenticated;


drop function if exists public.update_establishment_draft(
  uuid,
  text,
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
  integer,
  boolean,
  boolean,
  boolean,
  uuid[]
);

drop function if exists public.update_establishment_draft(
  uuid,
  text,
  text,
  text,
  text,
  text,
  double precision,
  double precision,
  numeric,
  integer,
  integer,
  integer,
  integer,
  integer,
  boolean,
  boolean,
  boolean,
  uuid[]
);

create or replace function public.update_establishment_draft(
  target_establishment_id uuid,
  establishment_name text,
  establishment_short_description text,
  establishment_description text,
  establishment_address text,
  establishment_whatsapp text,
  establishment_instagram_url text,
  establishment_latitude double precision default null,
  establishment_longitude double precision default null,
  accommodation_price_per_night numeric default null,
  accommodation_capacity integer default null,
  accommodation_bedrooms integer default null,
  accommodation_bathrooms integer default null,
  accommodation_minimum_nights integer default 1,
  accommodation_distance_to_beach_meters integer default null,
  accommodation_has_garage boolean default false,
  accommodation_allows_pets boolean default false,
  accommodation_is_available boolean default true,
  accommodation_amenity_ids uuid[] default '{}'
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

  if not exists (
    select 1
    from public.establishment_members
    where establishment_id =
      target_establishment_id
      and user_id =
        authenticated_user_id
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
    on categories.id =
      establishments.category_id
  where establishments.id =
    target_establishment_id;

  if selected_category_slug is null then
    raise exception 'Establishment not found';
  end if;

  if (establishment_latitude is null) <>
    (establishment_longitude is null)
  then
    raise exception 'Latitude and longitude must be provided together';
  end if;

  if establishment_latitude is not null
    and establishment_latitude not between -90 and 90
  then
    raise exception 'Invalid latitude';
  end if;

  if establishment_longitude is not null
    and establishment_longitude not between -180 and 180
  then
    raise exception 'Invalid longitude';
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

    if accommodation_minimum_nights is null
      or accommodation_minimum_nights < 1
    then
      raise exception 'Invalid minimum nights';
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
    name =
      trim(establishment_name),
    short_description =
      nullif(
        trim(establishment_short_description),
        ''
      ),
    description =
      nullif(
        trim(establishment_description),
        ''
      ),
    address =
      nullif(
        trim(establishment_address),
        ''
      ),
    whatsapp =
      nullif(
        trim(establishment_whatsapp),
        ''
      ),
    instagram_url =
      nullif(
        trim(establishment_instagram_url),
        ''
      ),
    latitude = establishment_latitude,
    longitude = establishment_longitude,
    updated_at = now()
  where id =
    target_establishment_id;

  if selected_category_slug = 'accommodations' then
    insert into public.accommodations (
      establishment_id,
      price_per_night,
      capacity,
      bedrooms,
      bathrooms,
      minimum_nights,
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
      accommodation_minimum_nights,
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
      minimum_nights =
        excluded.minimum_nights,
      distance_to_beach_meters =
        excluded.distance_to_beach_meters,
      has_garage =
        excluded.has_garage,
      allows_pets =
        excluded.allows_pets,
      is_available =
        excluded.is_available;

    delete from public.accommodation_amenities
    where accommodation_id =
      target_establishment_id;

    insert into public.accommodation_amenities (
      accommodation_id,
      amenity_id
    )
    select
      target_establishment_id,
      amenity_id
    from unnest(
      coalesce(
        accommodation_amenity_ids,
        '{}'::uuid[]
      )
    ) as amenity_id
    inner join public.amenities
      on amenities.id = amenity_id
      and amenities.is_active = true
    on conflict do nothing;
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
  text,
  double precision,
  double precision,
  numeric,
  integer,
  integer,
  integer,
  integer,
  integer,
  boolean,
  boolean,
  boolean,
  uuid[]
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
  text,
  double precision,
  double precision,
  numeric,
  integer,
  integer,
  integer,
  integer,
  integer,
  boolean,
  boolean,
  boolean,
  uuid[]
)
to authenticated;