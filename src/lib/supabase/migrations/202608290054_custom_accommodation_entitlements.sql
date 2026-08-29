-- Fine-grained accommodation entitlements for custom plans.
-- Legacy accounts remain on the previous plan rules because this RPC returns
-- no row unless the account was created with custom_plan_config metadata.

create or replace function public.get_custom_accommodation_entitlement(
  target_user_id uuid
)
returns table (
  individual_establishments integer,
  complex_establishments integer,
  complex_units integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid;
  plan_config text;
begin
  caller_id := auth.uid();

  if caller_id is null then
    raise exception 'Authentication required';
  end if;

  if caller_id <> target_user_id and not exists (
    select 1
    from public.profiles as admin_profile
    where admin_profile.id = caller_id
      and admin_profile.role = 'admin'
      and admin_profile.account_status = 'active'
  ) then
    raise exception 'ACCESS_DENIED';
  end if;

  select auth_user.raw_user_meta_data ->> 'custom_plan_config'
  into plan_config
  from auth.users as auth_user
  where auth_user.id = target_user_id;

  if nullif(trim(coalesce(plan_config, '')), '') is null then
    return;
  end if;

  return query
  with raw_entries as (
    select regexp_split_to_array(entry_value, ':') as parts
    from unnest(string_to_array(plan_config, ',')) as entry_value
    where trim(entry_value) <> ''
  ),
  parsed as (
    select
      parts[1] as module_type,
      case when coalesce(parts[2], '') ~ '^[0-9]+$' then parts[2]::integer else 0 end as units
    from raw_entries
  )
  select
    coalesce(sum(case when module_type = 'individual' then units else 0 end), 0)::integer,
    coalesce(sum(case when module_type = 'complex' then 1 else 0 end), 0)::integer,
    coalesce(sum(case when module_type = 'complex' then units else 0 end), 0)::integer
  from parsed;
end;
$$;

revoke all on function public.get_custom_accommodation_entitlement(uuid) from public;
grant execute on function public.get_custom_accommodation_entitlement(uuid) to authenticated;
