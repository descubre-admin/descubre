create table if not exists public.accommodation_portfolio_items (
  portfolio_user_id uuid not null references public.accommodation_portfolios(user_id) on delete cascade,
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  display_order integer not null default 0,
  is_featured boolean not null default false,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (portfolio_user_id, establishment_id)
);

alter table public.accommodation_portfolio_items enable row level security;

drop policy if exists "Portfolio owners manage their item settings" on public.accommodation_portfolio_items;
create policy "Portfolio owners manage their item settings"
on public.accommodation_portfolio_items
for all
to authenticated
using (portfolio_user_id = auth.uid())
with check (
  portfolio_user_id = auth.uid()
  and exists (
    select 1
    from public.establishment_members em
    where em.establishment_id = accommodation_portfolio_items.establishment_id
      and em.user_id = auth.uid()
      and em.role = 'owner'
  )
);

create unique index if not exists accommodation_portfolio_one_featured_idx
on public.accommodation_portfolio_items(portfolio_user_id)
where is_featured = true;

create index if not exists accommodation_portfolio_items_order_idx
on public.accommodation_portfolio_items(portfolio_user_id, display_order, establishment_id);

create table if not exists public.accommodation_portfolio_events (
  id bigint generated always as identity primary key,
  portfolio_user_id uuid not null references public.accommodation_portfolios(user_id) on delete cascade,
  portfolio_slug text not null,
  event_type text not null check (event_type in ('view','property_click','whatsapp_click','share')),
  establishment_id uuid references public.establishments(id) on delete set null,
  event_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists accommodation_portfolio_events_owner_date_idx
on public.accommodation_portfolio_events(portfolio_user_id, event_date desc);
create index if not exists accommodation_portfolio_events_type_idx
on public.accommodation_portfolio_events(portfolio_user_id, event_type, event_date desc);

alter table public.accommodation_portfolio_events enable row level security;

drop policy if exists "Portfolio owners read their analytics" on public.accommodation_portfolio_events;
create policy "Portfolio owners read their analytics"
on public.accommodation_portfolio_events
for select
to authenticated
using (portfolio_user_id = auth.uid());

drop function if exists public.get_public_portfolio_accommodation_ids(text);

create function public.get_public_portfolio_accommodation_ids(target_slug text)
returns table (
  establishment_id uuid,
  display_order integer,
  is_featured boolean
)
language sql stable security definer set search_path='' as $$
  select
    e.id,
    coalesce(i.display_order, 100000),
    coalesce(i.is_featured, false)
  from public.accommodation_portfolios p
  join public.establishment_members em
    on em.user_id = p.user_id
   and em.role = 'owner'
  join public.establishments e
    on e.id = em.establishment_id
  join public.categories c
    on c.id = e.category_id
  left join public.accommodation_portfolio_items i
    on i.portfolio_user_id = p.user_id
   and i.establishment_id = e.id
  where p.slug = target_slug
    and p.is_public = true
    and e.status = 'published'
    and c.slug = 'accommodations'
    and coalesce(i.is_visible, true) = true
  order by coalesce(i.is_featured, false) desc,
           coalesce(i.display_order, 100000),
           e.created_at desc;
$$;

revoke all on function public.get_public_portfolio_accommodation_ids(text) from public;
grant execute on function public.get_public_portfolio_accommodation_ids(text) to anon, authenticated;

create or replace function public.track_public_portfolio_event(
  target_slug text,
  target_event_type text,
  target_establishment_id uuid default null
)
returns void
language plpgsql security definer set search_path='' as $$
declare owner_id uuid;
begin
  if target_event_type not in ('view','property_click','whatsapp_click','share') then
    raise exception 'INVALID_EVENT_TYPE';
  end if;

  select p.user_id into owner_id
  from public.accommodation_portfolios p
  join public.profiles pr on pr.id=p.user_id
  where p.slug=target_slug
    and p.is_public=true
    and pr.account_status='active'
  limit 1;

  if owner_id is null then
    return;
  end if;

  if target_establishment_id is not null and not exists (
    select 1
    from public.establishment_members em
    where em.user_id=owner_id
      and em.establishment_id=target_establishment_id
      and em.role='owner'
  ) then
    return;
  end if;

  insert into public.accommodation_portfolio_events(
    portfolio_user_id, portfolio_slug, event_type, establishment_id
  ) values (
    owner_id, target_slug, target_event_type, target_establishment_id
  );
end $$;

revoke all on function public.track_public_portfolio_event(text,text,uuid) from public;
grant execute on function public.track_public_portfolio_event(text,text,uuid) to anon,authenticated;
