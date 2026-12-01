begin;

create function public.prepare_crustaceo_menu(menu_id uuid, menu_design jsonb, menu_items jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare added integer;
begin
  perform 1 from public.establishments where id = menu_id for update;
  if not found then raise exception 'BUSINESS_NOT_FOUND'; end if;

  insert into public.business_menu_items (establishment_id, category, name, description, price, display_order)
  select menu_id, item.category, item.name, item.description, item.price, item.display_order
  from jsonb_to_recordset(menu_items) as item(category text, name text, description text, price numeric, display_order integer)
  where not exists (
    select 1 from public.business_menu_items existing
    where existing.establishment_id = menu_id
      and lower(btrim(existing.category)) = lower(btrim(item.category))
      and lower(btrim(existing.name)) = lower(btrim(item.name))
  );
  get diagnostics added = row_count;

  insert into public.business_menu_designs (establishment_id, draft)
  values (menu_id, menu_design)
  on conflict (establishment_id) do nothing;

  return added;
end;
$$;

revoke all on function public.prepare_crustaceo_menu(uuid,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.prepare_crustaceo_menu(uuid,jsonb,jsonb) to service_role;

commit;
