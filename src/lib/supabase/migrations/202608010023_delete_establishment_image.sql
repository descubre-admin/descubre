create or replace function public.delete_establishment_image(
  target_establishment_id uuid,
  target_image_id uuid
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user_id uuid;
  deleted_storage_path text;
  deleted_image_was_cover boolean;
  replacement_image_id uuid;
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

  select
    storage_path,
    is_cover
  into
    deleted_storage_path,
    deleted_image_was_cover
  from public.establishment_images
  where id = target_image_id
    and establishment_id = target_establishment_id
  for update;

  if not found then
    raise exception 'Image not found';
  end if;

  delete from public.establishment_images
  where id = target_image_id
    and establishment_id = target_establishment_id;

  if deleted_image_was_cover then
    select id
    into replacement_image_id
    from public.establishment_images
    where establishment_id = target_establishment_id
    order by
      display_order asc,
      created_at asc,
      id asc
    limit 1
    for update;

    if replacement_image_id is not null then
      update public.establishment_images
      set is_cover = true
      where id = replacement_image_id
        and establishment_id = target_establishment_id;
    end if;
  end if;

  with reordered_images as (
    select
      id,
      row_number() over (
        order by
          display_order asc,
          created_at asc,
          id asc
      ) - 1 as next_display_order
    from public.establishment_images
    where establishment_id = target_establishment_id
  )
  update public.establishment_images as image
  set display_order =
    reordered_images.next_display_order
  from reordered_images
  where image.id = reordered_images.id;

  return deleted_storage_path;
end;
$$;

revoke all
on function public.delete_establishment_image(
  uuid,
  uuid
)
from public;

grant execute
on function public.delete_establishment_image(
  uuid,
  uuid
)
to authenticated;