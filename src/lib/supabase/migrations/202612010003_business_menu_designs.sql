begin;

create table public.business_menu_designs (
  establishment_id uuid primary key references public.establishments(id) on delete cascade,
  draft jsonb not null check (jsonb_typeof(draft) = 'object'),
  published jsonb check (jsonb_typeof(published) = 'object')
);

alter table public.business_menu_designs enable row level security;
revoke all on public.business_menu_designs from public, anon, authenticated;
grant select, insert, update on public.business_menu_designs to service_role;

create function public.update_business_menu_prices(menu_id uuid, changes jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  updated integer;
begin
  if jsonb_typeof(changes) is distinct from 'array' or jsonb_array_length(changes) not between 1 and 400 then
    raise exception 'INVALID_MENU_PRICES';
  end if;
  if exists (
    select 1 from jsonb_to_recordset(changes) as entry(id uuid, price numeric)
    where entry.id is null or entry.price < 0 or entry.price > 99999999.99
  ) then
    raise exception 'INVALID_MENU_PRICES';
  end if;
  update public.business_menu_items as item
    set price = entry.price, updated_at = now()
    from jsonb_to_recordset(changes) as entry(id uuid, price numeric)
    where item.establishment_id = menu_id and item.id = entry.id;
  get diagnostics updated = row_count;
  if updated <> jsonb_array_length(changes) then
    raise exception 'INVALID_MENU_ITEMS';
  end if;
end;
$$;

revoke all on function public.update_business_menu_prices(uuid,jsonb) from public, anon, authenticated;
grant execute on function public.update_business_menu_prices(uuid,jsonb) to service_role;

commit;
