begin;

create or replace function public.custom_plan_metrics(plan_config text)
returns table (
  monthly_price_ars integer,
  individual_establishments integer,
  complex_establishments integer,
  complex_units integer,
  businesses integer,
  services integer
)
language plpgsql
immutable
set search_path = ''
as $$
declare
  entry text;
  parts text[];
  module_type text;
  units integer;
  detail text;
  seen text[] := '{}';
  result_monthly integer := 0;
  result_individual integer := 0;
  result_complexes integer := 0;
  result_complex_units integer := 0;
  result_businesses integer := 0;
  result_services integer := 0;
begin
  if nullif(trim(coalesce(plan_config, '')), '') is null then
    raise exception 'INVALID_PLAN_CONFIG';
  end if;

  foreach entry in array string_to_array(plan_config, ',')
  loop
    parts := regexp_split_to_array(entry, ':');

    if array_length(parts, 1) not between 2 and 3 then
      raise exception 'INVALID_PLAN_CONFIG';
    end if;

    module_type := parts[1];
    detail := case when array_length(parts, 1) = 3 then parts[3] else null end;

    if module_type not in ('individual', 'complex', 'business', 'service') then
      raise exception 'INVALID_PLAN_MODULE';
    end if;

    if module_type <> 'complex' and module_type = any(seen) then
      raise exception 'DUPLICATE_PLAN_MODULE';
    end if;
    seen := array_append(seen, module_type);

    if coalesce(parts[2], '') !~ '^[0-9]+$' then
      raise exception 'INVALID_PLAN_UNITS';
    end if;

    units := parts[2]::integer;
    if units not between 1 and 999 then
      raise exception 'INVALID_PLAN_UNITS';
    end if;

    case module_type
      when 'individual' then
        if detail is null then detail := 'different'; end if;
        if detail not in ('same', 'different') then
          raise exception 'INVALID_INDIVIDUAL_LOCATION';
        end if;
        if detail = 'same' and units >= 3 then
          raise exception 'THREE_SAME_LOCATION_REQUIRES_COMPLEX';
        end if;

        result_individual := result_individual + units;
        result_monthly := result_monthly +
          case
            when units <= 1 then 7000
            when detail = 'same' then 10000
            else units * 7000
          end;

      when 'complex' then
        if detail is not null then raise exception 'INVALID_COMPLEX_DETAIL'; end if;
        if units < 2 then raise exception 'COMPLEX_REQUIRES_TWO_UNITS'; end if;

        result_complexes := result_complexes + 1;
        result_complex_units := result_complex_units + units;
        result_monthly := result_monthly + 12000 + greatest(units - 3, 0) * 1500;

      when 'business' then
        if detail is null then detail := 'different'; end if;
        if detail not in ('same-brand', 'different') then
          raise exception 'INVALID_BUSINESS_RELATION';
        end if;

        result_businesses := result_businesses + units;
        result_monthly := result_monthly +
          case
            when units <= 1 then 6000
            when detail = 'same-brand' then 6000 + (units - 1) * 3000
            else units * 6000
          end;

      when 'service' then
        if detail is null then detail := 'different'; end if;
        if detail not in ('same-provider', 'different') then
          raise exception 'INVALID_SERVICE_RELATION';
        end if;

        result_services := result_services + units;
        result_monthly := result_monthly +
          case
            when units <= 1 then 4000
            when detail = 'same-provider' then 4000 + (units - 1) * 2000
            else units * 4000
          end;
    end case;
  end loop;

  if result_monthly <= 0 then
    raise exception 'INVALID_PLAN_CONFIG';
  end if;

  return query select
    result_monthly,
    result_individual,
    result_complexes,
    result_complex_units,
    result_businesses,
    result_services;
end;
$$;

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
      case when units = 2 and parts[3] = 'same' then 100000 else units * 60000 end
    when 'complex' then
      (case when units <= 3 then 100000 else 150000 + greatest(units - 5, 0) * 20000 end)
      * (case when position = first_complex_position then 100 else 90 end) / 100
    when 'business' then units * 100000
    when 'service' then
      case when parts[3] = 'same-provider' then 45000 + (units - 1) * 20000 else units * 45000 end
  end)::integer
  into price
  from (
    select parts, parts[2]::integer as units, position,
      min(position) filter (where parts[1] = 'complex') over () as first_complex_position
    from unnest(string_to_array(plan_config, ',')) with ordinality as entry(value, position)
    cross join lateral (select string_to_array(entry.value, ':') as parts) as parsed
  ) as modules;

  return price;
end;
$$;

do $$
begin
  if public.custom_plan_annual_price('individual:1:different') <> 60000
    or public.custom_plan_annual_price('individual:2:different') <> 120000
    or public.custom_plan_annual_price('individual:2:same') <> 100000
    or public.custom_plan_annual_price('complex:2') <> 100000
    or public.custom_plan_annual_price('complex:4') <> 150000
    or public.custom_plan_annual_price('complex:5') <> 150000
    or public.custom_plan_annual_price('complex:6') <> 170000
    or public.custom_plan_annual_price('complex:2,complex:3') <> 190000
    or public.custom_plan_annual_price('business:1:different,complex:3,complex:5,complex:2,service:1:different') <> 470000
  then
    raise exception 'Unexpected annual accommodation tariff';
  end if;
end;
$$;

commit;
