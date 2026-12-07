create or replace function public.update_business_menu_names_and_prices(menu_id uuid, changes jsonb)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  changed integer;
begin
  update public.business_menu_items as item
  set name = case when change.value ? 'name' then change.value->>'name' else item.name end,
      price = case when change.value ? 'price' then (change.value->>'price')::numeric else item.price end,
      updated_at = pg_catalog.now()
  from pg_catalog.jsonb_array_elements(changes) as change(value)
  where item.establishment_id = menu_id
    and item.id = (change.value->>'id')::uuid;

  get diagnostics changed = row_count;
  if changed <> pg_catalog.jsonb_array_length(changes) then
    raise exception 'One or more menu items no longer exist';
  end if;
  return changed;
end;
$$;

revoke all on function public.update_business_menu_names_and_prices(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.update_business_menu_names_and_prices(uuid, jsonb) to service_role;
