-- Make account suspension effective across the whole management surface.
-- This migration is intentionally forward-only and preserves all previous
-- public/dashboard work.

create or replace function public.enforce_active_account_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  actor_user_id uuid;
begin
  actor_user_id := auth.uid();

  -- Service-role / maintenance operations do not carry an auth.uid().
  if actor_user_id is null then
    if tg_op = 'DELETE' then
      return old;
    end if;

    return new;
  end if;

  if not exists (
    select 1
    from public.profiles as actor_profile
    where actor_profile.id = actor_user_id
      and actor_profile.account_status = 'active'
  ) then
    raise exception 'ACCOUNT_NOT_ACTIVE';
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;

  return new;
end;
$$;

-- A trigger protects direct RLS writes and SECURITY DEFINER RPCs alike.
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'establishments',
    'establishment_members',
    'accommodations',
    'accommodation_amenities',
    'accommodation_blocked_periods',
    'establishment_images',
    'business_hour_periods',
    'promotions',
    'promotion_images'
  ]
  loop
    if to_regclass('public.' || table_name) is not null then
      execute format(
        'drop trigger if exists enforce_active_account_mutation on public.%I',
        table_name
      );
      execute format(
        'create trigger enforce_active_account_mutation before insert or update or delete on public.%I for each row execute function public.enforce_active_account_mutation()',
        table_name
      );
    end if;
  end loop;
end;
$$;

-- Storage writes need their own restrictive guard because storage.objects is
-- outside the public schema triggers above. Public reads remain unchanged.
drop policy if exists "Active accounts can insert managed files" on storage.objects;
create policy "Active accounts can insert managed files"
on storage.objects
as restrictive
for insert
to authenticated
with check (
  bucket_id not in ('establishment-images', 'promotion-images')
  or exists (
    select 1
    from public.profiles as actor_profile
    where actor_profile.id = auth.uid()
      and actor_profile.account_status = 'active'
  )
);

drop policy if exists "Active accounts can update managed files" on storage.objects;
create policy "Active accounts can update managed files"
on storage.objects
as restrictive
for update
to authenticated
using (
  bucket_id not in ('establishment-images', 'promotion-images')
  or exists (
    select 1
    from public.profiles as actor_profile
    where actor_profile.id = auth.uid()
      and actor_profile.account_status = 'active'
  )
)
with check (
  bucket_id not in ('establishment-images', 'promotion-images')
  or exists (
    select 1
    from public.profiles as actor_profile
    where actor_profile.id = auth.uid()
      and actor_profile.account_status = 'active'
  )
);

drop policy if exists "Active accounts can delete managed files" on storage.objects;
create policy "Active accounts can delete managed files"
on storage.objects
as restrictive
for delete
to authenticated
using (
  bucket_id not in ('establishment-images', 'promotion-images')
  or exists (
    select 1
    from public.profiles as actor_profile
    where actor_profile.id = auth.uid()
      and actor_profile.account_status = 'active'
  )
);

-- Strengthen manual approval/suspension:
-- * admins cannot review another admin;
-- * suspension immediately removes published listings from the public site;
-- * original verification date/admin are preserved when suspending.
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
declare
  existing_status text;
  existing_role text;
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

  if target_status not in ('active', 'suspended') then
    raise exception 'INVALID_ACCOUNT_STATUS';
  end if;

  if target_user_id = auth.uid() then
    raise exception 'CANNOT_REVIEW_OWN_ACCOUNT';
  end if;

  select target_profile.account_status, target_profile.role
  into existing_status, existing_role
  from public.profiles as target_profile
  where target_profile.id = target_user_id;

  if existing_status is null then
    raise exception 'PROFILE_NOT_FOUND';
  end if;

  if existing_role = 'admin' then
    raise exception 'ADMIN_ACCOUNT_CANNOT_BE_REVIEWED';
  end if;

  update public.profiles as target_profile
  set
    account_status = target_status,
    verification_notes = nullif(trim(review_notes), ''),
    verified_at = case
      when target_status = 'active'
        then coalesce(target_profile.verified_at, now())
      else target_profile.verified_at
    end,
    verified_by = case
      when target_status = 'active'
        then coalesce(target_profile.verified_by, auth.uid())
      else target_profile.verified_by
    end,
    updated_at = now()
  where target_profile.id = target_user_id;

  if target_status = 'suspended' then
    update public.establishments as establishment
    set
      status = 'suspended',
      published_at = null,
      updated_at = now()
    where establishment.status = 'published'
      and exists (
        select 1
        from public.establishment_members as membership
        where membership.establishment_id = establishment.id
          and membership.user_id = target_user_id
          and membership.role = 'owner'
      );
  end if;
end;
$$;

revoke all on function public.review_account_approval(uuid, text, text) from public;
grant execute on function public.review_account_approval(uuid, text, text) to authenticated;

-- After an account is reactivated, an establishment suspended because of that
-- account can be returned to draft for manual review/republication. It is never
-- auto-published again.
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
    from public.profiles as actor_profile
    where actor_profile.id = authenticated_user_id
      and actor_profile.account_status = 'active'
  ) then
    raise exception 'ACCOUNT_NOT_ACTIVE';
  end if;

  if target_establishment_id is null then
    raise exception 'Establishment ID is required';
  end if;

  if target_status not in ('draft', 'published') then
    raise exception 'Invalid publication status';
  end if;

  if not exists (
    select 1
    from public.establishment_members as membership
    where membership.establishment_id = target_establishment_id
      and membership.user_id = authenticated_user_id
      and membership.role in ('owner', 'manager')
  ) then
    raise exception 'You cannot manage this establishment';
  end if;

  select establishment.status, category.slug
  into current_status, selected_category_slug
  from public.establishments as establishment
  inner join public.categories as category
    on category.id = establishment.category_id
  inner join public.cities as city
    on city.id = establishment.city_id
  where establishment.id = target_establishment_id
    and category.is_active = true
    and city.is_active = true;

  if current_status is null then
    raise exception 'Establishment not found';
  end if;

  if current_status = target_status then
    return current_status;
  end if;

  if target_status = 'published' and current_status <> 'draft' then
    raise exception 'Only draft establishments can be published';
  end if;

  if target_status = 'draft' and current_status not in ('published', 'suspended') then
    raise exception 'Only published or suspended establishments can return to draft';
  end if;

  if target_status = 'published' then
    if not exists (
      select 1
      from public.establishments as establishment
      where establishment.id = target_establishment_id
        and nullif(trim(establishment.name), '') is not null
    ) then
      raise exception 'Establishment name is required';
    end if;

    if selected_category_slug = 'accommodations' then
      if not exists (
        select 1
        from public.accommodations as accommodation
        where accommodation.establishment_id = target_establishment_id
          and accommodation.capacity is not null
          and accommodation.capacity > 0
          and accommodation.bedrooms is not null
          and accommodation.bedrooms >= 0
          and accommodation.bathrooms is not null
          and accommodation.bathrooms >= 0
          and accommodation.minimum_nights is not null
          and accommodation.minimum_nights >= 1
          and (accommodation.price_per_night is null or accommodation.price_per_night >= 0)
          and (
            accommodation.distance_to_beach_meters is null
            or accommodation.distance_to_beach_meters >= 0
          )
      ) then
        raise exception 'Accommodation information is incomplete';
      end if;
    end if;

    if not exists (
      select 1
      from public.establishment_images as image
      where image.establishment_id = target_establishment_id
    ) then
      raise exception 'At least one image is required';
    end if;

    if not exists (
      select 1
      from public.establishment_images as image
      where image.establishment_id = target_establishment_id
        and image.is_cover = true
    ) then
      raise exception 'A cover image is required';
    end if;
  end if;

  update public.establishments as establishment
  set
    status = target_status,
    published_at = case when target_status = 'published' then now() else null end,
    updated_at = now()
  where establishment.id = target_establishment_id;

  return target_status;
end;
$$;

revoke all on function public.set_establishment_publication_status(uuid, text) from public;
grant execute on function public.set_establishment_publication_status(uuid, text) to authenticated;
