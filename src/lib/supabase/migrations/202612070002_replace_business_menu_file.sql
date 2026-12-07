create or replace function public.replace_business_menu_file(menu_id uuid, new_paths text[])
returns text[]
language plpgsql
security invoker
set search_path = ''
as $$
declare
  previous_paths text[];
begin
  perform 1 from public.establishments where id = menu_id for update;
  if not found then
    raise exception 'Business not found';
  end if;

  select files.paths into previous_paths from public.business_menu_files as files
    where establishment_id = menu_id;
  insert into public.business_menu_files (establishment_id, paths, is_active)
    values (menu_id, new_paths, true)
    on conflict (establishment_id) do update set paths = excluded.paths, is_active = true;
  return coalesce(previous_paths, array[]::text[]);
end;
$$;

revoke all on function public.replace_business_menu_file(uuid, text[]) from public, anon, authenticated;
grant execute on function public.replace_business_menu_file(uuid, text[]) to service_role;
