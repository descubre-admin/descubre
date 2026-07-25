create or replace function public.set_establishment_cover_image(
  target_establishment_id uuid,
  target_image_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user_id uuid;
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

  if not exists (
    select 1
    from public.establishment_images
    where id = target_image_id
      and establishment_id = target_establishment_id
  ) then
    raise exception 'Image not found';
  end if;

  update public.establishment_images
  set is_cover = false
  where establishment_id = target_establishment_id
    and is_cover = true;

  update public.establishment_images
  set is_cover = true
  where id = target_image_id
    and establishment_id = target_establishment_id;
end;
$$;

revoke all
on function public.set_establishment_cover_image(
  uuid,
  uuid
)
from public;

grant execute
on function public.set_establishment_cover_image(
  uuid,
  uuid
)
to authenticated;