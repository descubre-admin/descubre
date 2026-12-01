begin;

alter table public.traveler_request_claims
  add column outcome text check (outcome in ('replied', 'booked', 'not_booked'));

create table public.traveler_request_notices (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  request_id uuid not null references public.traveler_requests(id) on delete cascade,
  created_at timestamptz not null default now(),
  seen_at timestamptz,
  primary key (owner_id, request_id)
);
create index traveler_request_notices_unread_idx
  on public.traveler_request_notices(owner_id, created_at desc) where seen_at is null;

create table public.traveler_push_subscriptions (
  endpoint text primary key,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  p256dh text not null,
  auth_key text not null
);
create index traveler_push_subscriptions_owner_idx on public.traveler_push_subscriptions(owner_id);

alter table public.traveler_request_notices enable row level security;
alter table public.traveler_push_subscriptions enable row level security;
revoke all on public.traveler_request_notices, public.traveler_push_subscriptions from public, anon, authenticated;
grant select, insert, update on public.traveler_request_notices to service_role;
grant select, insert, update, delete on public.traveler_push_subscriptions to service_role;
grant update (outcome) on public.traveler_request_claims to service_role;

create or replace function public.claim_traveler_request(
  request_id uuid, acting_owner uuid, listing_id uuid, offered_price integer
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  item public.traveler_requests%rowtype;
  existing public.traveler_request_claims%rowtype;
begin
  if not exists (
    select 1 from public.establishment_members m
    join public.establishments e on e.id = m.establishment_id
    join public.profiles p on p.id = m.user_id
    where m.establishment_id = listing_id and m.user_id = acting_owner
      and m.role = 'owner' and e.status = 'published' and p.account_status = 'active'
  ) then return null; end if;

  select * into item from public.traveler_requests where id = request_id for update;
  if item.id is null or item.closed_at is not null
    or item.arrival < (now() at time zone 'America/Argentina/Buenos_Aires')::date
    or offered_price is null or offered_price < 1 or offered_price > item.budget then
    return null;
  end if;

  select c.* into existing from public.traveler_request_claims c
  where c.request_id = item.id and c.owner_id = acting_owner;
  if existing.request_id is not null then
    if existing.establishment_id <> listing_id then return null; end if;
    update public.traveler_request_claims as c set nightly_price = offered_price
    where c.request_id = item.id and c.owner_id = acting_owner;
  else
    if item.contacts_used >= item.contact_limit then
      return null;
    end if;
    insert into public.traveler_request_claims (request_id, owner_id, establishment_id, nightly_price)
      values (item.id, acting_owner, listing_id, offered_price);
    update public.traveler_requests set contacts_used = contacts_used + 1 where id = item.id;
  end if;

  return jsonb_build_object('whatsapp', item.whatsapp);
end;
$$;

commit;
