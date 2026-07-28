/*
 * Reemplazamos la primera versión del calendario.
 * Todavía no tiene datos, por lo que podemos recrearla
 * correctamente vinculada al alojamiento.
 */

drop table if exists public.accommodation_blocked_periods cascade;

create extension if not exists btree_gist;

/*
 * Períodos en los que un alojamiento no está disponible.
 */
create table public.accommodation_blocked_periods (
  id uuid primary key default gen_random_uuid(),

  accommodation_id uuid not null
    references public.accommodations(establishment_id)
    on delete cascade,

  start_date date not null,

  end_date date not null,

  note text,

  created_by uuid not null
    default auth.uid()
    references auth.users(id)
    on delete restrict,

  created_at timestamptz not null default now(),

  updated_at timestamptz not null default now(),

  constraint accommodation_blocked_periods_valid_dates
    check (end_date >= start_date),

  constraint accommodation_blocked_periods_note_length
    check (
      note is null
      or char_length(trim(note)) between 1 and 300
    )
);

/*
 * Evita dos bloqueos superpuestos para el mismo alojamiento.
 * Los corchetes indican que ambas fechas están incluidas.
 */
alter table public.accommodation_blocked_periods
add constraint accommodation_blocked_periods_no_overlap
exclude using gist (
  accommodation_id with =,
  daterange(start_date, end_date, '[]') with &&
);

/*
 * Índice principal para cargar el calendario de un alojamiento.
 */
create index accommodation_blocked_periods_accommodation_id_idx
  on public.accommodation_blocked_periods (
    accommodation_id,
    start_date,
    end_date
  );

/*
 * Reutilizamos la función set_updated_at existente.
 */
create trigger accommodation_blocked_periods_set_updated_at
before update on public.accommodation_blocked_periods
for each row
execute function public.set_updated_at();

alter table public.accommodation_blocked_periods
enable row level security;

/*
 * Los propietarios y administradores pueden consultar
 * el calendario de sus alojamientos.
 */
create policy "Members can read accommodation blocked periods"
on public.accommodation_blocked_periods
for select
to authenticated
using (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      accommodation_blocked_periods.accommodation_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);

/*
 * Los propietarios y administradores pueden crear bloqueos.
 */
create policy "Members can insert accommodation blocked periods"
on public.accommodation_blocked_periods
for insert
to authenticated
with check (
  created_by = (select auth.uid())
  and exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      accommodation_blocked_periods.accommodation_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);

/*
 * Los propietarios y administradores pueden modificar bloqueos.
 */
create policy "Members can update accommodation blocked periods"
on public.accommodation_blocked_periods
for update
to authenticated
using (
  created_by = (select auth.uid())
  and exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      accommodation_blocked_periods.accommodation_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
)
with check (
  created_by = (select auth.uid())
  and exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      accommodation_blocked_periods.accommodation_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);

/*
 * Los propietarios y administradores pueden eliminar bloqueos.
 */
create policy "Members can delete accommodation blocked periods"
on public.accommodation_blocked_periods
for delete
to authenticated
using (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      accommodation_blocked_periods.accommodation_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);