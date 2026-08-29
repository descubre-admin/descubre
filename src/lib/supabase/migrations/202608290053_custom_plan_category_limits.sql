-- Connect custom pricing plans with the existing dashboard permission system.
-- Custom plans are received at signup in auth.users.raw_user_meta_data.custom_plan_config.
-- We persist only trusted server-side permissions in account_category_permissions,
-- so changing user metadata later cannot increase publication limits.

create or replace function public.custom_plan_category_limits(plan_config text)
returns table (
  category_slug text,
  max_establishments integer
)
language sql
immutable
set search_path = ''
as $$
  with raw_entries as (
    select regexp_split_to_array(entry_value, ':') as parts
    from unnest(string_to_array(coalesce(plan_config, ''), ',')) as entry_value
    where trim(entry_value) <> ''
  ),
  parsed as (
    select
      parts[1] as module_type,
      case
        when coalesce(parts[2], '') ~ '^[0-9]+$' then parts[2]::integer
        else 0
      end as units
    from raw_entries
    where parts[1] in ('individual', 'complex', 'business', 'service')
  ),
  category_totals as (
    select
      'accommodations'::text as category_slug,
      coalesce(sum(
        case
          when module_type = 'individual' then units
          when module_type = 'complex' then 1
          else 0
        end
      ), 0)::integer as max_establishments
    from parsed

    union all

    select
      'businesses'::text,
      coalesce(sum(case when module_type = 'business' then units else 0 end), 0)::integer
    from parsed

    union all

    select
      'services'::text,
      coalesce(sum(case when module_type = 'service' then units else 0 end), 0)::integer
    from parsed
  )
  select category_totals.category_slug, category_totals.max_establishments
  from category_totals
  where category_totals.max_establishments > 0;
$$;

create or replace function public.sync_custom_plan_category_permissions(
  target_user_id uuid,
  plan_config text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if target_user_id is null or nullif(trim(coalesce(plan_config, '')), '') is null then
    return;
  end if;

  insert into public.account_category_permissions (
    user_id,
    category_slug,
    max_establishments,
    granted_by,
    updated_at
  )
  select
    target_user_id,
    limits.category_slug,
    least(limits.max_establishments, 100),
    null,
    now()
  from public.custom_plan_category_limits(plan_config) as limits
  on conflict (user_id, category_slug)
  do update set
    -- Never reduce an explicit/manual permission during migration or signup sync.
    max_establishments = greatest(
      public.account_category_permissions.max_establishments,
      excluded.max_establishments
    ),
    updated_at = now();
end;
$$;

revoke all on function public.sync_custom_plan_category_permissions(uuid, text) from public;

-- Keep the current signup/profile behavior and additionally persist the custom limits.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    first_name,
    last_name,
    account_status,
    selected_plan_id,
    billing_period
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    'pending',
    case
      when new.raw_user_meta_data ->> 'selected_plan_id' in (
        'accommodation-individual',
        'accommodation-professional',
        'business',
        'services'
      ) then new.raw_user_meta_data ->> 'selected_plan_id'
      else null
    end,
    case
      when new.raw_user_meta_data ->> 'billing_period' in ('monthly', 'annual')
        then new.raw_user_meta_data ->> 'billing_period'
      else null
    end
  );

  perform public.sync_custom_plan_category_permissions(
    new.id,
    new.raw_user_meta_data ->> 'custom_plan_config'
  );

  return new;
end;
$$;

-- Backfill test/users already created with the new custom-plan metadata.
select public.sync_custom_plan_category_permissions(
  auth_user.id,
  auth_user.raw_user_meta_data ->> 'custom_plan_config'
)
from auth.users as auth_user
where nullif(trim(coalesce(auth_user.raw_user_meta_data ->> 'custom_plan_config', '')), '') is not null;
