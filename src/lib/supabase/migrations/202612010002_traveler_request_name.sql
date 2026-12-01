begin;

alter table public.traveler_requests
  add column traveler_name text check (char_length(btrim(traveler_name)) between 1 and 80);

create function public.create_named_traveler_request(
  request_token_hash text, request_arrival date, request_departure date,
  request_guests integer, request_budget integer, request_has_pet boolean,
  request_whatsapp text, request_name text
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if request_name is null or char_length(btrim(request_name)) not between 1 and 80 then
    raise exception 'INVALID_TRAVELER_NAME';
  end if;

  new_id := public.create_traveler_request(
    request_token_hash, request_arrival, request_departure, request_guests,
    request_budget, request_has_pet, request_whatsapp
  );

  update public.traveler_requests set traveler_name = btrim(request_name) where id = new_id;
  return new_id;
end;
$$;

revoke all on function public.create_named_traveler_request(text,date,date,integer,integer,boolean,text,text) from public, anon, authenticated;
grant execute on function public.create_named_traveler_request(text,date,date,integer,integer,boolean,text,text) to service_role;

commit;
