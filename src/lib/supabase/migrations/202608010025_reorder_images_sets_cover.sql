create or replace function public.reorder_establishment_images(
  target_establishment_id uuid,
  ordered_image_ids uuid[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user_id uuid;
  current_image_count integer;
  submitted_image_count integer;
  submitted_unique_count integer;
  valid_image_count integer;
  first_image_id uuid;
begin
  authenticated_user_id := auth.uid();

  if authenticated_user_id is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.establishment_members
    where establishment_id = target_establishment_id
      and user_id = authenticated_user_id
      and role in ('owner', 'manager')
  ) then
    raise exception 'You cannot manage this establishment';
  end if;

  if ordered_image_ids is null then
    raise exception 'Image order is required';
  end if;

  select count(*)
  into current_image_count
  from public.establishment_images
  where establishment_id = target_establishment_id;

  submitted_image_count :=
    coalesce(
      array_length(ordered_image_ids, 1),
      0
    );

  select count(distinct image_id)
  into submitted_unique_count
  from unnest(ordered_image_ids) as image_id;

  select count(*)
  into valid_image_count
  from public.establishment_images
  where establishment_id = target_establishment_id
    and id = any(ordered_image_ids);

  if submitted_image_count <> current_image_count then
    raise exception
      'The submitted image list is incomplete';
  end if;

  if submitted_unique_count <> submitted_image_count then
    raise exception
      'The submitted image list contains duplicates';
  end if;

  if valid_image_count <> current_image_count then
    raise exception
      'One or more images do not belong to this establishment';
  end if;

  with reordered_images as (
    select
      image_id,
      image_position - 1 as next_display_order
    from unnest(ordered_image_ids)
      with ordinality as ordered_image(
        image_id,
        image_position
      )
  )
  update public.establishment_images as image
  set display_order =
    reordered_images.next_display_order
  from reordered_images
  where image.id = reordered_images.image_id
    and image.establishment_id =
      target_establishment_id;

  update public.establishment_images
  set is_cover = false
  where establishment_id =
    target_establishment_id;

  first_image_id :=
    ordered_image_ids[1];

  if first_image_id is not null then
    update public.establishment_images
    set is_cover = true
    where id = first_image_id
      and establishment_id =
        target_establishment_id;
  end if;
end;
$$;

revoke all
on function public.reorder_establishment_images(
  uuid,
  uuid[]
)
from public;

grant execute
on function public.reorder_establishment_images(
  uuid,
  uuid[]
)
to authenticated;