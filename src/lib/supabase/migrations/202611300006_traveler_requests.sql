begin;

create table public.traveler_requests (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  arrival date not null,
  departure date not null,
  guests integer not null check (guests between 1 and 50),
  budget integer not null check (budget between 1 and 100000000),
  has_pet boolean not null,
  whatsapp text not null check (whatsapp ~ '^[1-9][0-9]{9,14}$'),
  contact_limit integer not null default 3 check (contact_limit between 3 and 12),
  contacts_used integer not null default 0 check (contacts_used between 0 and contact_limit),
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  check (departure > arrival and departure - arrival <= 90)
);

create index traveler_requests_active_idx on public.traveler_requests (arrival, created_at desc) where closed_at is null;
create index traveler_requests_whatsapp_idx on public.traveler_requests (whatsapp, created_at desc);

create table public.traveler_request_claims (
  request_id uuid not null references public.traveler_requests(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  nightly_price integer not null check (nightly_price > 0),
  created_at timestamptz not null default now(),
  primary key (request_id, owner_id)
);
create index traveler_request_claims_owner_idx on public.traveler_request_claims (owner_id, request_id);

alter table public.traveler_requests enable row level security;
alter table public.traveler_request_claims enable row level security;
revoke all on public.traveler_requests, public.traveler_request_claims from public, anon, authenticated;
grant select, update on public.traveler_requests to service_role;
grant select on public.traveler_request_claims to service_role;

create function public.create_traveler_request(
  request_token_hash text, request_arrival date, request_departure date,
  request_guests integer, request_budget integer, request_has_pet boolean, request_whatsapp text
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if request_arrival < (now() at time zone 'America/Argentina/Buenos_Aires')::date
    or request_arrival > (now() at time zone 'America/Argentina/Buenos_Aires')::date + 365 then
    raise exception 'INVALID_TRAVEL_DATES';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(request_whatsapp, 0));
  if (select count(*) from public.traveler_requests r
      where r.whatsapp = request_whatsapp and r.created_at > now() - interval '24 hours') >= 3 then
    raise exception 'TRAVEL_REQUEST_LIMIT';
  end if;

  insert into public.traveler_requests
    (token_hash, arrival, departure, guests, budget, has_pet, whatsapp)
  values
    (request_token_hash, request_arrival, request_departure, request_guests, request_budget, request_has_pet, request_whatsapp)
  returning id into new_id;

  return new_id;
end;
$$;

create function public.manage_traveler_request(request_token_hash text, request_operation text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare item public.traveler_requests%rowtype;
begin
  select * into item from public.traveler_requests r
    where r.token_hash = request_token_hash for update;
  if item.id is null or item.closed_at is not null
    or item.arrival < (now() at time zone 'America/Argentina/Buenos_Aires')::date then
    return false;
  end if;

  if request_operation = 'close' then
    update public.traveler_requests set closed_at = now() where id = item.id;
  elsif request_operation = 'more' and item.contact_limit < 12
    and item.contacts_used >= item.contact_limit then
    update public.traveler_requests set contact_limit = item.contact_limit + 3 where id = item.id;
  else
    return false;
  end if;
  return true;
end;
$$;

create function public.claim_traveler_request(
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

revoke all on function public.create_traveler_request(text,date,date,integer,integer,boolean,text) from public, anon, authenticated;
revoke all on function public.manage_traveler_request(text,text) from public, anon, authenticated;
revoke all on function public.claim_traveler_request(uuid,uuid,uuid,integer) from public, anon, authenticated;
grant execute on function public.create_traveler_request(text,date,date,integer,integer,boolean,text) to service_role;
grant execute on function public.manage_traveler_request(text,text) to service_role;
grant execute on function public.claim_traveler_request(uuid,uuid,uuid,integer) to service_role;

commit;
