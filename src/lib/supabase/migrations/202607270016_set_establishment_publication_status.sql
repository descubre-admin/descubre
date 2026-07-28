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