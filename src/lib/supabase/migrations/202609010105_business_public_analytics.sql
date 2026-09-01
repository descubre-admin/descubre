create table if not exists public.business_public_events (
  id bigint generated always as identity primary key,
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  event_type text not null check (event_type in ('catalog_view','whatsapp_click','flyer_view')),
  flyer_id uuid references public.business_flyers(id) on delete set null,
  catalog_item_id uuid references public.business_catalog_items(id) on delete set null,
  event_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists business_public_events_establishment_date_idx
  on public.business_public_events(establishment_id, event_date desc);
create index if not exists business_public_events_type_idx
  on public.business_public_events(establishment_id, event_type, event_date desc);

alter table public.business_public_events enable row level security;

drop policy if exists "Business members read public analytics" on public.business_public_events;
create policy "Business members read public analytics"
on public.business_public_events
for select
to authenticated
using (
  exists (
    select 1
    from public.establishment_members em
    where em.establishment_id = business_public_events.establishment_id
      and em.user_id = auth.uid()
      and em.role in ('owner','manager')
  )
);

create or replace function public.track_public_business_event(
  target_establishment_id uuid,
  target_event_type text,
  target_flyer_id uuid default null,
  target_catalog_item_id uuid default null
)
returns void
language plpgsql
security definer
set search_path=''
as $$
begin
  if target_event_type not in ('catalog_view','whatsapp_click','flyer_view') then
    raise exception 'INVALID_EVENT_TYPE';
  end if;

  if not exists (
    select 1 from public.establishments e
    where e.id = target_establishment_id and e.status = 'published'
  ) then
    return;
  end if;

  if target_event_type = 'flyer_view' and (
    target_flyer_id is null or not exists (
      select 1 from public.business_flyers f
      where f.id = target_flyer_id
        and f.establishment_id = target_establishment_id
        and f.status = 'published'
    )
  ) then
    return;
  end if;

  if target_catalog_item_id is not null and not exists (
    select 1 from public.business_catalog_items i
    where i.id = target_catalog_item_id
      and i.establishment_id = target_establishment_id
      and i.is_active = true
  ) then
    return;
  end if;

  insert into public.business_public_events(
    establishment_id, event_type, flyer_id, catalog_item_id
  ) values (
    target_establishment_id,
    target_event_type,
    target_flyer_id,
    target_catalog_item_id
  );
end;
$$;

revoke all on function public.track_public_business_event(uuid,text,uuid,uuid) from public;
grant execute on function public.track_public_business_event(uuid,text,uuid,uuid) to anon,authenticated;
