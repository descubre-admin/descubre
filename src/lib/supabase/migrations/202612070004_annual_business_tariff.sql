begin;

create or replace function public.custom_plan_annual_price(plan_config text)
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
  price integer;
begin
  -- Reuse the canonical validator for modules, quantities, and relations.
  perform public.custom_plan_metrics(plan_config);

  select sum(case parts[1]
    when 'individual' then
      case when units = 2 and parts[3] = 'same' then 120000 else units * 80000 end
    when 'complex' then 150000 + (units - 3) * 20000
    when 'business' then units * 100000
    when 'service' then
      case when parts[3] = 'same-provider' then 45000 + (units - 1) * 20000 else units * 45000 end
  end)::integer
  into price
  from unnest(string_to_array(plan_config, ',')) as entry(value)
  cross join lateral (select string_to_array(trim(entry.value), ':') as parts) as parsed
  cross join lateral (select parts[2]::integer as units) as quantity
  where trim(entry.value) <> '';

  return price;
end;
$$;

revoke all on function public.custom_plan_annual_price(text) from public;

do $$
begin
  if public.custom_plan_annual_price('business:1:different') <> 100000
    or public.custom_plan_annual_price('business:2:same-brand') <> 200000
    or public.custom_plan_annual_price('business:2:different,individual:1:different,service:1:different') <> 325000 then
    raise exception 'Unexpected annual business tariff';
  end if;
end;
$$;

commit;
