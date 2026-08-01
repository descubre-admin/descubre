create table if not exists public.business_hour_periods (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  opens_at time not null,
  closes_at time not null,
  created_at timestamptz not null default now(),
  constraint business_hour_periods_valid_range check (opens_at < closes_at)
);

create index if not exists business_hour_periods_establishment_day_idx
  on public.business_hour_periods(establishment_id, day_of_week, opens_at);

alter table public.business_hour_periods enable row level security;

drop policy if exists "Public can read published business hours"
  on public.business_hour_periods;
create policy "Public can read published business hours"
  on public.business_hour_periods
  for select
  using (
    exists (
      select 1
      from public.establishments
      where establishments.id = business_hour_periods.establishment_id
        and establishments.status = 'published'
    )
    or exists (
      select 1
      from public.establishment_members
      where establishment_members.establishment_id = business_hour_periods.establishment_id
        and establishment_members.user_id = auth.uid()
    )
  );

drop function if exists public.replace_business_hours(uuid, jsonb);
create or replace function public.replace_business_hours(
  target_establishment_id uuid,
  periods jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  period jsonb;
  selected_category_slug text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.establishment_members
    where establishment_id = target_establishment_id
      and user_id = auth.uid()
      and role in ('owner', 'manager')
  ) then
    raise exception 'You cannot edit this establishment';
  end if;

  select categories.slug
  into selected_category_slug
  from public.establishments
  join public.categories on categories.id = establishments.category_id
  where establishments.id = target_establishment_id;

  if selected_category_slug = 'accommodations' then
    raise exception 'Business hours are not available for accommodations';
  end if;

  delete from public.business_hour_periods
  where establishment_id = target_establishment_id;

  for period in select * from jsonb_array_elements(coalesce(periods, '[]'::jsonb))
  loop
    insert into public.business_hour_periods (
      establishment_id,
      day_of_week,
      opens_at,
      closes_at
    ) values (
      target_establishment_id,
      (period ->> 'dayOfWeek')::smallint,
      (period ->> 'opensAt')::time,
      (period ->> 'closesAt')::time
    );
  end loop;
end;
$$;

revoke all on function public.replace_business_hours(uuid, jsonb) from public;
grant execute on function public.replace_business_hours(uuid, jsonb) to authenticated;
