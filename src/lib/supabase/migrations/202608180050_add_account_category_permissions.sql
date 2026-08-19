-- Additional publication-category permissions per account.
-- Allows an admin to grant (for example) one business to an accommodation account
-- without replacing the account's commercial plan.

create table if not exists public.account_category_permissions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  category_slug text not null check (category_slug in ('accommodations', 'businesses', 'services')),
  max_establishments integer not null default 1 check (max_establishments > 0),
  granted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, category_slug)
);

alter table public.account_category_permissions enable row level security;

drop policy if exists "Users can read own category permissions" on public.account_category_permissions;
create policy "Users can read own category permissions"
on public.account_category_permissions
for select
to authenticated
using (
  user_id = auth.uid()
  or exists (
    select 1 from public.profiles as admin_profile
    where admin_profile.id = auth.uid()
      and admin_profile.role = 'admin'
      and admin_profile.account_status = 'active'
  )
);

create or replace function public.admin_set_account_category_permissions(
  target_user_id uuid,
  target_categories text[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.profiles as admin_profile
    where admin_profile.id = auth.uid()
      and admin_profile.role = 'admin'
      and admin_profile.account_status = 'active'
  ) then
    raise exception 'ADMIN_REQUIRED';
  end if;

  if target_user_id = auth.uid() then
    raise exception 'CANNOT_EDIT_OWN_PERMISSIONS';
  end if;

  if not exists (
    select 1 from public.profiles as target_profile
    where target_profile.id = target_user_id
      and target_profile.role <> 'admin'
  ) then
    raise exception 'PROFILE_NOT_FOUND_OR_ADMIN';
  end if;

  if exists (
    select 1
    from unnest(coalesce(target_categories, '{}'::text[])) as category_slug
    where category_slug not in ('accommodations', 'businesses', 'services')
  ) then
    raise exception 'INVALID_CATEGORY_PERMISSION';
  end if;

  delete from public.account_category_permissions
  where user_id = target_user_id;

  insert into public.account_category_permissions (
    user_id, category_slug, max_establishments, granted_by, updated_at
  )
  select
    target_user_id,
    category_slug,
    1,
    auth.uid(),
    now()
  from (
    select distinct unnest(coalesce(target_categories, '{}'::text[])) as category_slug
  ) as selected_categories;
end;
$$;

revoke all on function public.admin_set_account_category_permissions(uuid, text[]) from public;
grant execute on function public.admin_set_account_category_permissions(uuid, text[]) to authenticated;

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
  additional_permission_limit integer;
  effective_category_limit integer;
  current_owned_count integer;
begin
  authenticated_user_id := auth.uid();

  if authenticated_user_id is null then
    raise exception 'Authentication required';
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

  select permissions.max_establishments
  into additional_permission_limit
  from public.account_category_permissions as permissions
  where permissions.user_id = authenticated_user_id
    and permissions.category_slug = selected_category_slug;

  if selected_category_slug = allowed_category_slug then
    effective_category_limit := plan_limit;
  elsif additional_permission_limit is not null then
    effective_category_limit := additional_permission_limit;
  else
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
    and categories.slug = selected_category_slug;

  if current_owned_count >= effective_category_limit then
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