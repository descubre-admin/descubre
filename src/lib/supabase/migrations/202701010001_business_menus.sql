-- Varias cartas por negocio (por ejemplo, Salón y Rotisería) con el mismo QR.
--
-- La carta principal usa el mismo id que su negocio. Así, el código publicado
-- antes de este cambio, que no conoce las cartas, sigue leyendo y guardando igual.
begin;

create table public.business_menus (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  name text not null default 'Salón' check (char_length(btrim(name)) between 2 and 40),
  button_label text not null default 'Comer en el salón' check (char_length(btrim(button_label)) between 2 and 40),
  is_visible boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (id, establishment_id)
);

create index business_menus_establishment_idx on public.business_menus(establishment_id, display_order);

alter table public.business_menus enable row level security;
revoke all on public.business_menus from public, anon, authenticated;
grant select, insert, update, delete on public.business_menus to service_role;

-- Lo que ya está cargado pasa a ser la carta principal de cada negocio.
insert into public.business_menus (id, establishment_id)
select establishment_id, establishment_id from public.business_menu_items
union
select establishment_id, establishment_id from public.business_menu_files
union
select establishment_id, establishment_id from public.business_menu_designs;

alter table public.business_menu_items add column menu_id uuid;
alter table public.business_menu_files add column menu_id uuid;
alter table public.business_menu_designs add column menu_id uuid;

update public.business_menu_items set menu_id = establishment_id;
update public.business_menu_files set menu_id = establishment_id;
update public.business_menu_designs set menu_id = establishment_id;

-- Sin carta indicada, se usa la principal y se la crea si hace falta.
create function public.set_default_business_menu()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.menu_id := coalesce(new.menu_id, new.establishment_id);
  if new.menu_id = new.establishment_id then
    insert into public.business_menus (id, establishment_id)
    values (new.establishment_id, new.establishment_id)
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;

revoke all on function public.set_default_business_menu() from public, anon, authenticated;

create trigger business_menu_items_default_menu before insert on public.business_menu_items
  for each row execute function public.set_default_business_menu();
create trigger business_menu_files_default_menu before insert on public.business_menu_files
  for each row execute function public.set_default_business_menu();
create trigger business_menu_designs_default_menu before insert on public.business_menu_designs
  for each row execute function public.set_default_business_menu();

alter table public.business_menu_items
  alter column menu_id set not null,
  add constraint business_menu_items_menu_fkey foreign key (menu_id, establishment_id)
    references public.business_menus(id, establishment_id) on delete cascade;
create index business_menu_items_menu_idx on public.business_menu_items(menu_id, category, display_order);

alter table public.business_menu_files
  drop constraint business_menu_files_pkey,
  add constraint business_menu_files_pkey primary key (menu_id),
  add constraint business_menu_files_menu_fkey foreign key (menu_id, establishment_id)
    references public.business_menus(id, establishment_id) on delete cascade;
create index business_menu_files_establishment_idx on public.business_menu_files(establishment_id);

alter table public.business_menu_designs
  drop constraint business_menu_designs_pkey,
  add constraint business_menu_designs_pkey primary key (menu_id),
  add constraint business_menu_designs_menu_fkey foreign key (menu_id, establishment_id)
    references public.business_menus(id, establishment_id) on delete cascade;
create index business_menu_designs_establishment_idx on public.business_menu_designs(establishment_id);

-- Los platos de una carta oculta solo los ve quien administra el negocio.
create function public.is_business_menu_visible(target_menu_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.business_menus where id = target_menu_id and is_visible);
$$;

revoke all on function public.is_business_menu_visible(uuid) from public;
grant execute on function public.is_business_menu_visible(uuid) to anon, authenticated, service_role;

drop policy if exists "business_menu_items_public_read" on public.business_menu_items;
create policy "business_menu_items_public_read"
on public.business_menu_items
for select
to anon, authenticated
using (
  public.is_business_menu_visible(menu_id)
  and exists (
    select 1
    from public.establishments e
    where e.id = business_menu_items.establishment_id
      and e.status = 'published'
  )
);

-- En estas funciones, menu_id pasa a ser la carta. Para la principal es el id del negocio.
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
  where item.menu_id = $1
    and item.id = (change.value->>'id')::uuid;

  get diagnostics changed = row_count;
  if changed <> pg_catalog.jsonb_array_length(changes) then
    raise exception 'One or more menu items no longer exist';
  end if;
  return changed;
end;
$$;

create or replace function public.replace_business_menu_file(menu_id uuid, new_paths text[])
returns text[]
language plpgsql
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  owner_id uuid := coalesce((select menus.establishment_id from public.business_menus as menus where menus.id = $1), $1);
  previous_paths text[];
begin
  perform 1 from public.establishments where id = owner_id for update;
  if not found then
    raise exception 'Business not found';
  end if;

  select files.paths into previous_paths from public.business_menu_files as files where files.menu_id = $1;
  insert into public.business_menu_files (menu_id, establishment_id, paths, is_active)
    values ($1, owner_id, new_paths, true)
    on conflict (menu_id) do update set paths = excluded.paths, is_active = true;
  return coalesce(previous_paths, array[]::text[]);
end;
$$;

create or replace function public.publish_business_menu_file_revision(
  menu_id uuid, new_paths text[], expected_path text, new_prices jsonb
)
returns text[]
language plpgsql
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  owner_id uuid := coalesce((select menus.establishment_id from public.business_menus as menus where menus.id = $1), $1);
  previous public.business_menu_files%rowtype;
  base_path text;
  cleanup text[];
begin
  perform 1 from public.establishments where id = owner_id for update;
  if not found then raise exception 'Business not found'; end if;

  select * into previous from public.business_menu_files as files where files.menu_id = $1;
  if expected_path is not null then
    if previous.paths[1] is distinct from expected_path or expected_path not like '%.pdf'
      or cardinality(new_paths) <> 1 or new_paths[1] not like '%.pdf' then
      raise exception 'MENU_PDF_CHANGED';
    end if;
    base_path := coalesce(previous.base_pdf_path, previous.paths[1]);
  end if;

  insert into public.business_menu_files (menu_id, establishment_id, paths, is_active, base_pdf_path, pdf_prices)
    values ($1, owner_id, new_paths, true, base_path, coalesce(new_prices, '{}'::jsonb))
    on conflict (menu_id) do update set paths = excluded.paths, is_active = true,
      base_pdf_path = excluded.base_pdf_path, pdf_prices = excluded.pdf_prices;

  select coalesce(array_agg(distinct path), array[]::text[]) into cleanup
    from unnest(coalesce(previous.paths, array[]::text[]) || array[previous.base_pdf_path]) as stored(path)
    where path is not null and path is distinct from base_path;
  return cleanup;
end;
$$;

-- Carga inicial de Crustáceo: siempre trabaja sobre la carta principal.
create or replace function public.prepare_crustaceo_menu(menu_id uuid, menu_design jsonb, menu_items jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare added integer;
begin
  perform 1 from public.establishments where id = $1 for update;
  if not found then raise exception 'BUSINESS_NOT_FOUND'; end if;

  insert into public.business_menu_items (establishment_id, category, name, description, price, display_order)
  select $1, item.category, item.name, item.description, item.price, item.display_order
  from jsonb_to_recordset(menu_items) as item(category text, name text, description text, price numeric, display_order integer)
  where not exists (
    select 1 from public.business_menu_items existing
    where existing.menu_id = $1
      and lower(btrim(existing.category)) = lower(btrim(item.category))
      and lower(btrim(existing.name)) = lower(btrim(item.name))
  );
  get diagnostics added = row_count;

  insert into public.business_menu_designs (establishment_id, draft)
  values ($1, menu_design)
  on conflict (menu_id) do nothing;

  return added;
end;
$$;

notify pgrst, 'reload schema';

commit;
