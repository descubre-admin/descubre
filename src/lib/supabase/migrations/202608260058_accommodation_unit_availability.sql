-- Availability calendar for independently bookable units inside accommodation complexes.

create extension if not exists btree_gist;

create table if not exists public.accommodation_unit_blocked_periods (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.accommodation_units(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  note text,
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint accommodation_unit_blocked_periods_valid_dates check (end_date >= start_date),
  constraint accommodation_unit_blocked_periods_note_length check (
    note is null or char_length(trim(note)) between 1 and 300
  )
);

alter table public.accommodation_unit_blocked_periods
  drop constraint if exists accommodation_unit_blocked_periods_no_overlap;

alter table public.accommodation_unit_blocked_periods
add constraint accommodation_unit_blocked_periods_no_overlap
exclude using gist (
  unit_id with =,
  daterange(start_date, end_date, '[]') with &&
);

create index if not exists accommodation_unit_blocked_periods_unit_idx
  on public.accommodation_unit_blocked_periods(unit_id, start_date, end_date);

create trigger accommodation_unit_blocked_periods_set_updated_at
before update on public.accommodation_unit_blocked_periods
for each row execute function public.set_updated_at();

alter table public.accommodation_unit_blocked_periods enable row level security;

create policy "Members can manage accommodation unit blocked periods"
on public.accommodation_unit_blocked_periods
for all
to authenticated
using (
  exists (
    select 1
    from public.accommodation_units u
    join public.establishment_members m on m.establishment_id = u.establishment_id
    where u.id = accommodation_unit_blocked_periods.unit_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'manager')
  )
)
with check (
  created_by = (select auth.uid())
  and exists (
    select 1
    from public.accommodation_units u
    join public.establishment_members m on m.establishment_id = u.establishment_id
    where u.id = accommodation_unit_blocked_periods.unit_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'manager')
  )
);

create policy "Anyone can read published accommodation unit availability"
on public.accommodation_unit_blocked_periods
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.accommodation_units u
    join public.establishments e on e.id = u.establishment_id
    where u.id = accommodation_unit_blocked_periods.unit_id
      and e.status = 'published'
      and e.accommodation_mode = 'complex'
  )
);
