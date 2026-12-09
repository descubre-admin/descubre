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
        if units < 3 then raise exception 'COMPLEX_REQUIRES_THREE_UNITS'; end if;

        if result_complexes >= 2 then raise exception 'COMPLEX_PLAN_LIMIT'; end if;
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

  return price - case when (select count(*) from unnest(string_to_array(plan_config, ',')) as entries(module) where split_part(module, ':', 1) = 'complex') = 2 then 30000 else 0 end;
end;
$$;

create or replace function public.custom_plan_added_annual_value(current_config text, next_config text)
returns integer language plpgsql immutable set search_path = '' as $$
declare
  additional integer;
begin
  perform public.custom_plan_metrics(current_config);
  perform public.custom_plan_metrics(next_config);

  with current_modules as (
    select split_part(module, ':', 1) as category,
           public.custom_plan_annual_price(string_agg(module, ',' order by position)) as price
    from unnest(string_to_array(current_config, ',')) with ordinality as entries(module, position)
    group by split_part(module, ':', 1)
  ), next_modules as (
    select split_part(module, ':', 1) as category,
           public.custom_plan_annual_price(string_agg(module, ',' order by position)) as price
    from unnest(string_to_array(next_config, ',')) with ordinality as entries(module, position)
    group by split_part(module, ':', 1)
  )
  select coalesce(sum(greatest(n.price - coalesce(c.price, 0), 0)), 0)::integer
  into additional
  from next_modules n
  left join current_modules c using (category);

  return additional;
end;
$$;

create or replace function public.enforce_custom_complex_capacity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  establishment uuid;
  plan record;
  used_slots integer;
begin
  if tg_table_name = 'establishments' then
    if new.accommodation_mode <> 'complex' or old.accommodation_mode = 'complex' then
      return new;
    end if;
    establishment := new.id;
  else
    if tg_op = 'UPDATE' and old.establishment_id = new.establishment_id then
      return new;
    end if;
    establishment := new.establishment_id;
  end if;

  -- Lock each owner's plan before counting slots across their establishments.
  for plan in
    select cp.user_id, cp.complex_establishments, cp.complex_units
    from public.account_custom_plans cp
    join public.establishment_members m on m.user_id = cp.user_id
    where m.establishment_id = establishment and m.role = 'owner'
    order by cp.user_id
    for update of cp
  loop
    if tg_table_name = 'establishments' then
      select count(*) into used_slots
      from public.establishments e
      where e.accommodation_mode = 'complex' and exists (
        select 1 from public.establishment_members m
        where m.establishment_id = e.id and m.user_id = plan.user_id and m.role = 'owner'
      );
      if used_slots >= plan.complex_establishments then
        raise exception 'CUSTOM_COMPLEX_COUNT_REACHED';
      end if;
    else
      select count(*) into used_slots
      from public.accommodation_units u
      join public.establishments e on e.id = u.establishment_id
      where e.accommodation_mode = 'complex' and exists (
        select 1 from public.establishment_members m
        where m.establishment_id = e.id and m.user_id = plan.user_id and m.role = 'owner'
      );
      if used_slots >= plan.complex_units then
        raise exception 'CUSTOM_COMPLEX_UNIT_LIMIT_REACHED';
      end if;
    end if;
  end loop;

  return new;
end;
$$;

revoke all on function public.enforce_custom_complex_capacity() from public;

create trigger enforce_custom_complex_count
before update of accommodation_mode on public.establishments
for each row execute function public.enforce_custom_complex_capacity();

create trigger enforce_custom_complex_units
before insert or update of establishment_id on public.accommodation_units
for each row execute function public.enforce_custom_complex_capacity();

commit;
