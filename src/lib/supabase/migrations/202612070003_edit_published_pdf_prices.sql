alter table public.business_menu_files
  add column if not exists base_pdf_path text,
  add column if not exists pdf_prices jsonb not null default '{}'::jsonb;

create or replace function public.publish_business_menu_file_revision(
  menu_id uuid, new_paths text[], expected_path text, new_prices jsonb
)
returns text[]
language plpgsql
security invoker
set search_path = ''
as $$
declare
  previous public.business_menu_files%rowtype;
  base_path text;
  cleanup text[];
begin
  perform 1 from public.establishments where id = menu_id for update;
  if not found then raise exception 'Business not found'; end if;

  select * into previous from public.business_menu_files where establishment_id = menu_id;
  if expected_path is not null then
    if previous.paths[1] is distinct from expected_path or expected_path not like '%.pdf'
      or cardinality(new_paths) <> 1 or new_paths[1] not like '%.pdf' then
      raise exception 'MENU_PDF_CHANGED';
    end if;
    base_path := coalesce(previous.base_pdf_path, previous.paths[1]);
  end if;

  insert into public.business_menu_files (establishment_id, paths, is_active, base_pdf_path, pdf_prices)
    values (menu_id, new_paths, true, base_path, coalesce(new_prices, '{}'::jsonb))
    on conflict (establishment_id) do update set paths = excluded.paths, is_active = true,
      base_pdf_path = excluded.base_pdf_path, pdf_prices = excluded.pdf_prices;

  select coalesce(array_agg(distinct path), array[]::text[]) into cleanup
    from unnest(coalesce(previous.paths, array[]::text[]) || array[previous.base_pdf_path]) as stored(path)
    where path is not null and path is distinct from base_path;
  return cleanup;
end;
$$;

revoke all on function public.publish_business_menu_file_revision(uuid, text[], text, jsonb)
  from public, anon, authenticated;
grant execute on function public.publish_business_menu_file_revision(uuid, text[], text, jsonb)
  to service_role;
