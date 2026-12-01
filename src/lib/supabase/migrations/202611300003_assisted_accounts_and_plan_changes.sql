begin;

-- Reserve internal login addresses for accounts created using Auth Admin.
create or replace function public.guard_assisted_username()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  username text;
begin
  if tg_op = 'UPDATE' then
    if lower(old.email) like '%@usuarios.descubre.invalid'
      and new.email is distinct from old.email then
      raise exception 'ASSISTED_USERNAME_IS_FIXED';
    end if;
  end if;

  if lower(new.email) like '%@usuarios.descubre.invalid' then
    username := split_part(lower(new.email), '@', 1);
    if username !~ '^[a-z0-9][a-z0-9_-]{2,31}$'
      or (new.raw_app_meta_data ->> 'assisted_username') is distinct from username then
      raise exception 'ASSISTED_USERNAME_RESERVED';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_assisted_username on auth.users;
create trigger guard_assisted_username
before insert or update of email on auth.users
for each row execute function public.guard_assisted_username();

-- Compute increases per category so a removed module cannot offset an addition.
create or replace function public.custom_plan_added_annual_value(current_config text, next_config text)
returns integer language plpgsql immutable set search_path = '' as $$
declare
  additional integer;
begin
  perform public.custom_plan_metrics(current_config);
  perform public.custom_plan_metrics(next_config);

  with current_modules as (
    select split_part(module, ':', 1) as category,
           public.custom_plan_annual_price(module) as price
    from unnest(string_to_array(current_config, ',')) as entries(module)
  ), next_modules as (
    select split_part(module, ':', 1) as category,
           public.custom_plan_annual_price(module) as price
    from unnest(string_to_array(next_config, ',')) as entries(module)
  )
  select coalesce(sum(greatest(n.price - coalesce(c.price, 0), 0)), 0)::integer
  into additional
  from next_modules n
  left join current_modules c using (category);

  return additional;
end;
$$;

revoke all on function public.custom_plan_added_annual_value(text, text) from public;

do $$
begin
  if public.custom_plan_added_annual_value('business:1:same-brand,service:1:different', 'business:2:same-brand') <> 30000
    or public.custom_plan_added_annual_value('individual:1:same,service:1:different', 'individual:2:same') <> 40000
    or public.custom_plan_added_annual_value('complex:3,service:1:different', 'complex:4') <> 20000 then
    raise exception 'UNEXPECTED_ANNUAL_PLAN_INCREASE';
  end if;
end;
$$;

commit;
