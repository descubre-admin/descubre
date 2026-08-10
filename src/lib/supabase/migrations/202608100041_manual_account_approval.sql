-- Manual account approval for the Descubre MVP.
-- New accounts start pending and can only create/publish after an admin review.

alter table public.profiles
  drop constraint if exists profiles_account_status_check;

alter table public.profiles
  add constraint profiles_account_status_check
  check (account_status in ('pending', 'active', 'suspended'));

alter table public.profiles
  alter column account_status set default 'pending';

alter table public.profiles
  add column if not exists verification_notes text,
  add column if not exists verified_at timestamptz,
  add column if not exists verified_by uuid references public.profiles(id) on delete set null;

-- Existing accounts keep their current status. Only users created after this
-- migration start as pending.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    first_name,
    last_name,
    account_status,
    selected_plan_id,
    billing_period
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    'pending',
    case
      when new.raw_user_meta_data ->> 'selected_plan_id' in (
        'accommodation-individual',
        'accommodation-professional',
        'business',
        'services'
      ) then new.raw_user_meta_data ->> 'selected_plan_id'
      else null
    end,
    case
      when new.raw_user_meta_data ->> 'billing_period' in ('monthly', 'annual')
        then new.raw_user_meta_data ->> 'billing_period'
      else null
    end
  );

  return new;
end;
$$;

-- Commercial/security fields are controlled only by trusted server functions.
create or replace function public.protect_profile_system_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() = old.id then
    if new.role is distinct from old.role
      or new.account_status is distinct from old.account_status
      or new.selected_plan_id is distinct from old.selected_plan_id
      or new.billing_period is distinct from old.billing_period
      or new.verification_notes is distinct from old.verification_notes
      or new.verified_at is distinct from old.verified_at
      or new.verified_by is distinct from old.verified_by
    then
      raise exception 'PROFILE_SYSTEM_FIELDS_READ_ONLY';
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.list_account_approval_requests()
returns table (
  user_id uuid,
  email text,
  first_name text,
  last_name text,
  account_status text,
  selected_plan_id text,
  billing_period text,
  verification_notes text,
  verified_at timestamptz,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and account_status = 'active'
  ) then
    raise exception 'ADMIN_REQUIRED';
  end if;

  return query
  select
    profiles.id,
    coalesce(users.email, '')::text,
    profiles.first_name,
    profiles.last_name,
    profiles.account_status,
    profiles.selected_plan_id,
    profiles.billing_period,
    profiles.verification_notes,
    profiles.verified_at,
    profiles.created_at
  from public.profiles as profiles
  inner join auth.users as users on users.id = profiles.id
  where profiles.role <> 'admin'
  order by
    case profiles.account_status when 'pending' then 0 when 'suspended' then 1 else 2 end,
    profiles.created_at desc;
end;
$$;

revoke all on function public.list_account_approval_requests() from public;
grant execute on function public.list_account_approval_requests() to authenticated;

create or replace function public.review_account_approval(
  target_user_id uuid,
  target_status text,
  review_notes text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and account_status = 'active'
  ) then
    raise exception 'ADMIN_REQUIRED';
  end if;

  if target_status not in ('active', 'suspended') then
    raise exception 'INVALID_ACCOUNT_STATUS';
  end if;

  if target_user_id = auth.uid() then
    raise exception 'CANNOT_REVIEW_OWN_ACCOUNT';
  end if;

  if not exists (select 1 from public.profiles where id = target_user_id) then
    raise exception 'PROFILE_NOT_FOUND';
  end if;

  update public.profiles
  set
    account_status = target_status,
    verification_notes = nullif(trim(review_notes), ''),
    verified_at = case when target_status = 'active' then now() else null end,
    verified_by = auth.uid(),
    updated_at = now()
  where id = target_user_id;
end;
$$;

revoke all on function public.review_account_approval(uuid, text, text) from public;
grant execute on function public.review_account_approval(uuid, text, text) to authenticated;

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
  selected_plan_id text;
  allowed_category_slug text;
  plan_limit integer;
  current_owned_count integer;
begin
  authenticated_user_id := auth.uid();

  if authenticated_user_id is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.profiles
    where id = authenticated_user_id
      and account_status = 'active'
  ) then
    raise exception 'ACCOUNT_NOT_ACTIVE';
  end if;

  -- Serialize establishment creation per user so concurrent requests
  -- cannot bypass plan limits.
  perform pg_advisory_xact_lock(
    hashtextextended(authenticated_user_id::text, 0)
  );

  select subscriptions.plan_id
  into selected_plan_id
  from public.subscriptions
  where subscriptions.user_id = authenticated_user_id
    and subscriptions.status = 'active'
  order by subscriptions.created_at desc
  limit 1;

  if selected_plan_id is null then
    select profiles.selected_plan_id
    into selected_plan_id
    from public.profiles
    where profiles.id = authenticated_user_id;
  end if;

  if selected_plan_id is null then
    raise exception 'PLAN_REQUIRED';
  end if;

  case selected_plan_id
    when 'accommodation-individual' then
      allowed_category_slug := 'accommodations';
      plan_limit := 1;
    when 'accommodation-professional' then
      allowed_category_slug := 'accommodations';
      plan_limit := 5;
    when 'business' then
      allowed_category_slug := 'businesses';
      plan_limit := 1;
    when 'services' then
      allowed_category_slug := 'services';
      plan_limit := 1;
    else
      raise exception 'PLAN_CREATION_NOT_ALLOWED';
  end case;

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

  if selected_category_slug <> allowed_category_slug then
    raise exception 'PLAN_CATEGORY_NOT_ALLOWED';
  end if;

  select count(*)::integer
  into current_owned_count
  from public.establishment_members as members
  inner join public.establishments as establishments
    on establishments.id = members.establishment_id
  inner join public.categories as categories
    on categories.id = establishments.category_id
  where members.user_id = authenticated_user_id
    and members.role = 'owner'
    and categories.slug = allowed_category_slug;

  if current_owned_count >= plan_limit then
    raise exception 'PLAN_LIMIT_REACHED';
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

create or replace function public.set_establishment_publication_status(
  target_establishment_id uuid,
  target_status text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user_id uuid;
  current_status text;
  selected_category_slug text;
begin
  authenticated_user_id := auth.uid();

  if authenticated_user_id is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.profiles
    where id = authenticated_user_id
      and account_status = 'active'
  ) then
    raise exception 'ACCOUNT_NOT_ACTIVE';
  end if;

  if target_establishment_id is null then
    raise exception 'Establishment ID is required';
  end if;

  if target_status not in (
    'draft',
    'published'
  ) then
    raise exception 'Invalid publication status';
  end if;

  if not exists (
    select 1
    from public.establishment_members
    where establishment_id =
      target_establishment_id
      and user_id =
        authenticated_user_id
      and role in (
        'owner',
        'manager'
      )
  ) then
    raise exception
      'You cannot manage this establishment';
  end if;

  select
    establishments.status,
    categories.slug
  into
    current_status,
    selected_category_slug
  from public.establishments
  inner join public.categories
    on categories.id =
      establishments.category_id
  inner join public.cities
    on cities.id =
      establishments.city_id
  where establishments.id =
    target_establishment_id
    and categories.is_active = true
    and cities.is_active = true;

  if current_status is null then
    raise exception
      'Establishment not found';
  end if;

  if current_status = target_status then
    return current_status;
  end if;

  /*
   * Para el MVP solamente permitimos:
   *
   * draft -> published
   * published -> draft
   */
  if target_status = 'published'
    and current_status <> 'draft'
  then
    raise exception
      'Only draft establishments can be published';
  end if;

  if target_status = 'draft'
    and current_status <> 'published'
  then
    raise exception
      'Only published establishments can be unpublished';
  end if;

  /*
   * Las siguientes validaciones solamente se ejecutan
   * cuando el usuario intenta publicar.
   */
  if target_status = 'published' then
    if not exists (
      select 1
      from public.establishments
      where id = target_establishment_id
        and nullif(trim(name), '') is not null
    ) then
      raise exception
        'Establishment name is required';
    end if;

    if selected_category_slug =
      'accommodations'
    then
      if not exists (
        select 1
        from public.accommodations
        where establishment_id =
          target_establishment_id
          and capacity is not null
          and capacity > 0
          and bedrooms is not null
          and bedrooms >= 0
          and bathrooms is not null
          and bathrooms >= 0
          and minimum_nights is not null
          and minimum_nights >= 1
          and (
            price_per_night is null
            or price_per_night >= 0
          )
          and (
            distance_to_beach_meters
              is null
            or distance_to_beach_meters
              >= 0
          )
      ) then
        raise exception
          'Accommodation information is incomplete';
      end if;
    end if;

    if not exists (
      select 1
      from public.establishment_images
      where establishment_id =
        target_establishment_id
    ) then
      raise exception
        'At least one image is required';
    end if;

    if not exists (
      select 1
      from public.establishment_images
      where establishment_id =
        target_establishment_id
        and is_cover = true
    ) then
      raise exception
        'A cover image is required';
    end if;
  end if;

  update public.establishments
  set
    status = target_status,
    published_at = case
      when target_status = 'published'
        then now()
      else null
    end,
    updated_at = now()
  where id = target_establishment_id;

  return target_status;
end;
$$;

revoke all
on function public.set_establishment_publication_status(
  uuid,
  text
)
from public;

grant execute
on function public.set_establishment_publication_status(
  uuid,
  text
)
to authenticated;