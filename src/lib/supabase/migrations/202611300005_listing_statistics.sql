begin;

create table public.listing_daily_statistics (
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  day date not null,
  views bigint not null default 0 check (views >= 0),
  whatsapp_clicks bigint not null default 0 check (whatsapp_clicks >= 0),
  primary key (establishment_id, day)
);

alter table public.listing_daily_statistics enable row level security;
revoke all on table public.listing_daily_statistics from public, anon, authenticated;

create function public.track_public_listing_event(
  target_establishment_id uuid,
  target_event_type text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
begin
  if target_event_type is null or target_event_type not in ('listing_view', 'listing_whatsapp_click') then
    raise exception 'INVALID_LISTING_EVENT';
  end if;

  if actor is not null and (
    exists (select 1 from public.profiles p where p.id = actor and p.role = 'admin')
    or exists (
      select 1 from public.establishment_members m
      where m.establishment_id = target_establishment_id and m.user_id = actor
    )
  ) then
    return;
  end if;

  insert into public.listing_daily_statistics as stats (establishment_id, day, views, whatsapp_clicks)
  select e.id, (now() at time zone 'America/Argentina/Buenos_Aires')::date,
         case when target_event_type = 'listing_view' then 1 else 0 end,
         case when target_event_type = 'listing_whatsapp_click' then 1 else 0 end
  from public.establishments e
  where e.id = target_establishment_id and e.status = 'published'
    and (target_event_type <> 'listing_whatsapp_click' or nullif(trim(e.whatsapp), '') is not null)
  on conflict (establishment_id, day) do update
  set views = stats.views + excluded.views,
      whatsapp_clicks = stats.whatsapp_clicks + excluded.whatsapp_clicks;
end;
$$;

create function public.get_my_listing_statistics()
returns table (
  establishment_id uuid,
  name text,
  views bigint,
  whatsapp_clicks bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select e.id, e.name::text, coalesce(sum(s.views), 0)::bigint,
         coalesce(sum(s.whatsapp_clicks), 0)::bigint
  from public.establishments e
  left join public.listing_daily_statistics s
    on s.establishment_id = e.id
    and s.day between (now() at time zone 'America/Argentina/Buenos_Aires')::date - 29
                  and (now() at time zone 'America/Argentina/Buenos_Aires')::date
  where exists (
    select 1 from public.establishment_members m
    where m.establishment_id = e.id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'manager')
  )
  group by e.id, e.name
  order by e.name, e.id;
$$;

revoke all on function public.track_public_listing_event(uuid, text) from public;
grant execute on function public.track_public_listing_event(uuid, text) to anon, authenticated;
revoke all on function public.get_my_listing_statistics() from public, anon;
grant execute on function public.get_my_listing_statistics() to authenticated;

commit;
