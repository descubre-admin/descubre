-- Final consistency pass for custom plans.
-- - Plan-derived category permissions may shrink when the customer reduces a plan.
-- - Explicit admin permissions (granted_by not null) are preserved.
-- - Custom plan quantities are no longer silently capped at 100.
-- - Admin account review exposes the protected custom plan and server-calculated prices.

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

  -- Remove only permissions that came from the custom plan itself and are no
  -- longer present. Explicit admin grants use granted_by and remain untouched.
  delete from public.account_category_permissions as permission
  where permission.user_id = target_user_id
    and permission.granted_by is null
    and not exists (
      select 1
      from public.custom_plan_category_limits(plan_config) as limits
      where limits.category_slug = permission.category_slug
    );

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
    limits.max_establishments,
    null,
    now()
  from public.custom_plan_category_limits(plan_config) as limits
  on conflict (user_id, category_slug)
  do update set
    max_establishments = case
      -- Plan-derived permission: match the contracted plan exactly, including decreases.
      when public.account_category_permissions.granted_by is null
        then excluded.max_establishments
      -- Explicit admin override: never reduce it implicitly.
      else greatest(
        public.account_category_permissions.max_establishments,
        excluded.max_establishments
      )
    end,
    updated_at = now();
end;
$$;

revoke all on function public.sync_custom_plan_category_permissions(uuid, text) from public;

-- Repair plan-derived permissions for existing protected custom-plan accounts.
select public.sync_custom_plan_category_permissions(cp.user_id, cp.config)
from public.account_custom_plans as cp;

-- Return the real protected custom-plan request to administrators before approval.
drop function if exists public.list_account_approval_requests();

create function public.list_account_approval_requests()
returns table (
  user_id uuid,
  email text,
  first_name text,
  last_name text,
  account_status text,
  selected_plan_id text,
  billing_period text,
  custom_plan_config text,
  custom_plan_monthly_price_ars integer,
  custom_plan_annual_price_ars integer,
  verification_notes text,
  verified_at timestamptz,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.profiles as admin_profile
    where admin_profile.id = auth.uid()
      and admin_profile.role = 'admin'
      and admin_profile.account_status = 'active'
  ) then
    raise exception 'ADMIN_REQUIRED';
  end if;

  return query
  select
    profile.id as user_id,
    coalesce(auth_user.email, '')::text as email,
    profile.first_name,
    profile.last_name,
    profile.account_status,
    profile.selected_plan_id,
    profile.billing_period,
    custom_plan.config,
    custom_plan.monthly_price_ars,
    custom_plan.annual_price_ars,
    profile.verification_notes,
    profile.verified_at,
    profile.created_at
  from public.profiles as profile
  inner join auth.users as auth_user
    on auth_user.id = profile.id
  left join public.account_custom_plans as custom_plan
    on custom_plan.user_id = profile.id
  where profile.role <> 'admin'
  order by
    case profile.account_status
      when 'pending' then 0
      when 'suspended' then 1
      else 2
    end,
    profile.created_at desc;
end;
$$;

revoke all on function public.list_account_approval_requests() from public;
grant execute on function public.list_account_approval_requests() to authenticated;

-- Defense in depth: pending/suspended authenticated accounts must not be able
-- to bypass the application service and create establishments by invoking SQL/RPC directly.
create or replace function public.require_active_account_for_establishment_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid;
  caller_status text;
begin
  caller_id := auth.uid();

  -- Migrations / trusted backend jobs without an authenticated user are not blocked here.
  if caller_id is null then
    return new;
  end if;

  select profile.account_status
  into caller_status
  from public.profiles as profile
  where profile.id = caller_id;

  if caller_status is distinct from 'active' then
    raise exception 'ACCOUNT_NOT_ACTIVE';
  end if;

  return new;
end;
$$;

revoke all on function public.require_active_account_for_establishment_insert() from public;

drop trigger if exists establishments_require_active_account on public.establishments;
create trigger establishments_require_active_account
before insert on public.establishments
for each row
execute function public.require_active_account_for_establishment_insert();
