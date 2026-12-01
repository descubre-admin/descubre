create or replace function public.create_traveler_request(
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
      where r.whatsapp = request_whatsapp and r.created_at > now() - interval '24 hours') >= 10 then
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
