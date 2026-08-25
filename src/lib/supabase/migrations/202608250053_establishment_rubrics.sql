create table if not exists public.establishment_rubrics (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  name text not null,
  slug text not null,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (category_id, slug)
);

create table if not exists public.establishment_rubric_links (
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  rubric_id uuid not null references public.establishment_rubrics(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (establishment_id, rubric_id)
);

create index if not exists establishment_rubrics_category_idx
  on public.establishment_rubrics(category_id, is_active, display_order);
create index if not exists establishment_rubric_links_rubric_idx
  on public.establishment_rubric_links(rubric_id, establishment_id);

alter table public.establishment_rubrics enable row level security;
alter table public.establishment_rubric_links enable row level security;

drop trigger if exists establishment_rubrics_set_updated_at on public.establishment_rubrics;
create trigger establishment_rubrics_set_updated_at
before update on public.establishment_rubrics
for each row execute function public.set_updated_at();

create policy "Anyone can read active establishment rubrics"
on public.establishment_rubrics for select
to anon, authenticated
using (is_active = true);

create policy "Anyone can read published establishment rubric links"
on public.establishment_rubric_links for select
to anon, authenticated
using (
  exists (
    select 1 from public.establishments e
    where e.id = establishment_rubric_links.establishment_id
      and e.status = 'published'
  )
  or exists (
    select 1 from public.establishment_members em
    where em.establishment_id = establishment_rubric_links.establishment_id
      and em.user_id = auth.uid()
  )
);

create or replace function public.replace_establishment_rubrics(
  target_establishment_id uuid,
  target_rubric_ids uuid[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_category_id uuid;
  rubric_count integer;
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if not exists (
    select 1 from public.establishment_members em
    where em.establishment_id = target_establishment_id
      and em.user_id = auth.uid()
  ) and not exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  ) then
    raise exception 'ESTABLISHMENT_ACCESS_DENIED';
  end if;

  select e.category_id into target_category_id
  from public.establishments e
  where e.id = target_establishment_id;

  if target_category_id is null then
    raise exception 'ESTABLISHMENT_NOT_FOUND';
  end if;

  rubric_count := coalesce(array_length(target_rubric_ids, 1), 0);
  if rubric_count < 1 or rubric_count > 5 then
    raise exception 'INVALID_RUBRIC_COUNT';
  end if;

  if (
    select count(*)
    from public.establishment_rubrics r
    where r.id = any(target_rubric_ids)
      and r.category_id = target_category_id
      and r.is_active = true
  ) <> rubric_count then
    raise exception 'INVALID_RUBRIC_SELECTION';
  end if;

  delete from public.establishment_rubric_links
  where establishment_id = target_establishment_id;

  insert into public.establishment_rubric_links(establishment_id, rubric_id)
  select target_establishment_id, rubric_id
  from unnest(target_rubric_ids) as rubric_id
  on conflict do nothing;
end;
$$;

grant execute on function public.replace_establishment_rubrics(uuid, uuid[]) to authenticated;

insert into public.establishment_rubrics(category_id, name, slug, display_order)
select c.id, v.name, v.slug, v.display_order
from public.categories c
join (values
  ('accommodations','Casa','casa',10),
  ('accommodations','Departamento','departamento',20),
  ('accommodations','Cabaña','cabana',30),
  ('accommodations','Complejo de cabañas','complejo-cabanas',40),
  ('accommodations','Camping','camping',50),
  ('accommodations','Apart hotel','apart-hotel',60),
  ('accommodations','Hostel','hostel',70),
  ('businesses','Panadería','panaderia',10),
  ('businesses','Almacén','almacen',20),
  ('businesses','Despensa','despensa',30),
  ('businesses','Kiosco','kiosco',40),
  ('businesses','Supermercado','supermercado',50),
  ('businesses','Ferretería','ferreteria',60),
  ('businesses','Carnicería','carniceria',70),
  ('businesses','Verdulería','verduleria',80),
  ('businesses','Heladería','heladeria',90),
  ('businesses','Indumentaria','indumentaria',100),
  ('businesses','Regalería','regaleria',110),
  ('businesses','Farmacia','farmacia',120),
  ('businesses','Veterinaria','veterinaria',130),
  ('services','Electricista','electricista',10),
  ('services','Plomero','plomero',20),
  ('services','Gasista','gasista',30),
  ('services','Remis / Traslados','remis-traslados',40),
  ('services','Jardinería','jardineria',50),
  ('services','Mantenimiento','mantenimiento',60),
  ('services','Limpieza','limpieza',70),
  ('services','Delivery','delivery',80),
  ('services','Construcción','construccion',90),
  ('services','Mecánica','mecanica',100),
  ('services','Alquiler de equipos','alquiler-equipos',110),
  ('services','Fotografía','fotografia',120)
) as v(category_slug,name,slug,display_order)
  on c.slug = v.category_slug
on conflict (category_id, slug) do update
set name = excluded.name,
    display_order = excluded.display_order,
    is_active = true;
