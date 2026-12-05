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
    update public.traveler_request_claims
      set nightly_price = offered_price
      where traveler_request_claims.request_id = item.id
        and traveler_request_claims.owner_id = acting_owner;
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
