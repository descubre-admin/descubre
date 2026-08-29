-- Harden custom-plan authority.
-- 1) Current commercial configuration lives in a protected public table.
-- 2) user_metadata is used only as one-time signup transport.
-- 3) prices are calculated inside PostgreSQL, never trusted from the browser.
-- 4) custom accommodation entitlements read the protected table.

create table if not exists public.account_custom_plans (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  config text not null,
  billing_period text not null check (billing_period in ('monthly', 'annual')),
  monthly_price_ars integer not null check (monthly_price_ars > 0),
  annual_price_ars integer not null check (annual_price_ars > 0),
  individual_establishments integer not null default 0 check (individual_establishments >= 0),
  complex_establishments integer not null default 0 check (complex_establishments >= 0),
  complex_units integer not null default 0 check (complex_units >= 0),
  businesses integer not null default 0 check (businesses >= 0),
  services integer not null default 0 check (services >= 0),
  plan_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.account_custom_plans enable row level security;

drop policy if exists "Users can read own custom plan" on public.account_custom_plans;
create policy "Users can read own custom plan"
on public.account_custom_plans
for select
to authenticated
using (
  user_id = auth.uid()
  or exists (
    select 1
    from public.profiles as admin_profile
    where admin_profile.id = auth.uid()
      and admin_profile.role = 'admin'
      and admin_profile.account_status = 'active'
  )
);

-- No INSERT/UPDATE/DELETE policies are intentionally granted to authenticated users.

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

    if module_type = any(seen) then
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

revoke all on function public.custom_plan_metrics(text) from public;

create or replace function public.store_current_custom_plan(
  target_user_id uuid,
  target_plan_config text,
  target_billing_period text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  metrics record;
begin
  if target_user_id is null then raise exception 'INVALID_USER'; end if;
  if target_billing_period not in ('monthly', 'annual') then
    raise exception 'INVALID_BILLING_PERIOD';
  end if;

  select * into metrics
  from public.custom_plan_metrics(target_plan_config);

  insert into public.account_custom_plans (
    user_id,
    config,
    billing_period,
    monthly_price_ars,
    annual_price_ars,
    individual_establishments,
    complex_establishments,
    complex_units,
    businesses,
    services,
    updated_at
  )
  values (
    target_user_id,
    target_plan_config,
    target_billing_period,
    metrics.monthly_price_ars,
    metrics.monthly_price_ars * 8,
    metrics.individual_establishments,
    metrics.complex_establishments,
    metrics.complex_units,
    metrics.businesses,
    metrics.services,
    now()
  )
  on conflict (user_id)
  do update set
    config = excluded.config,
    billing_period = excluded.billing_period,
    monthly_price_ars = excluded.monthly_price_ars,
    annual_price_ars = excluded.annual_price_ars,
    individual_establishments = excluded.individual_establishments,
    complex_establishments = excluded.complex_establishments,
    complex_units = excluded.complex_units,
    businesses = excluded.businesses,
    services = excluded.services,
    updated_at = now();

  -- Keep the existing category-permission layer synchronized.
  perform public.sync_custom_plan_category_permissions(
    target_user_id,
    target_plan_config
  );
end;
$$;

revoke all on function public.store_current_custom_plan(uuid, text, text) from public;

-- Signup trigger: metadata is only transport during the trusted creation transaction.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  signup_config text;
  signup_billing text;
begin
  signup_config := new.raw_user_meta_data ->> 'custom_plan_config';
  signup_billing := new.raw_user_meta_data ->> 'billing_period';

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
      when signup_billing in ('monthly', 'annual') then signup_billing
      else null
    end
  );

  if nullif(trim(coalesce(signup_config, '')), '') is not null
    and signup_billing in ('monthly', 'annual')
  then
    perform public.store_current_custom_plan(
      new.id,
      signup_config,
      signup_billing
    );
  end if;

  return new;
end;
$$;

-- Conservative backfill for custom accounts already created before this migration.
-- The derived category limits must not exceed the server permissions already
-- persisted by migration 053. This prevents edited metadata from granting more capacity.
do $$
declare
  auth_user record;
  metrics record;
  current_accommodations integer;
  current_businesses integer;
  current_services integer;
  derived_accommodations integer;
begin
  for auth_user in
    select
      u.id,
      u.raw_user_meta_data ->> 'custom_plan_config' as config,
      u.raw_user_meta_data ->> 'billing_period' as billing
    from auth.users u
    where nullif(trim(coalesce(u.raw_user_meta_data ->> 'custom_plan_config', '')), '') is not null
      and u.raw_user_meta_data ->> 'billing_period' in ('monthly', 'annual')
      and not exists (
        select 1 from public.account_custom_plans cp where cp.user_id = u.id
      )
  loop
    begin
      select * into metrics from public.custom_plan_metrics(auth_user.config);

      select coalesce(max(max_establishments), 0) into current_accommodations
      from public.account_category_permissions
      where user_id = auth_user.id and category_slug = 'accommodations';

      select coalesce(max(max_establishments), 0) into current_businesses
      from public.account_category_permissions
      where user_id = auth_user.id and category_slug = 'businesses';

      select coalesce(max(max_establishments), 0) into current_services
      from public.account_category_permissions
      where user_id = auth_user.id and category_slug = 'services';

      derived_accommodations :=
        metrics.individual_establishments + metrics.complex_establishments;

      if derived_accommodations <= current_accommodations
        and metrics.businesses <= current_businesses
        and metrics.services <= current_services
      then
        perform public.store_current_custom_plan(
          auth_user.id,
          auth_user.config,
          auth_user.billing
        );
      end if;
    exception when others then
      -- Invalid or unverifiable historical metadata is intentionally ignored.
      null;
    end;
  end loop;
end;
$$;

-- Fine-grained accommodation entitlement now reads only protected server data.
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

  return query
  select
    cp.individual_establishments,
    cp.complex_establishments,
    cp.complex_units
  from public.account_custom_plans cp
  where cp.user_id = target_user_id;
end;
$$;

revoke all on function public.get_custom_accommodation_entitlement(uuid) from public;
grant execute on function public.get_custom_accommodation_entitlement(uuid) to authenticated;

-- Remove the old RPC that trusted an amount supplied by the caller.
drop function if exists public.schedule_custom_plan_change(text, text, integer);

-- Hardened scheduler: validates config and calculates the amount server-side.
create or replace function public.schedule_custom_plan_change(
  target_plan_config text,
  target_billing_period text
)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user_id uuid;
  target_subscription public.subscriptions%rowtype;
  effective_at timestamptz;
  metrics record;
  calculated_amount integer;
  used_individual integer := 0;
  used_complexes integer := 0;
  used_complex_units integer := 0;
  used_businesses integer := 0;
  used_services integer := 0;
begin
  authenticated_user_id := auth.uid();

  if authenticated_user_id is null then
    raise exception 'Authentication required';
  end if;

  if target_billing_period not in ('monthly', 'annual') then
    raise exception 'INVALID_BILLING_PERIOD';
  end if;

  select * into metrics
  from public.custom_plan_metrics(target_plan_config);

  calculated_amount :=
    case
      when target_billing_period = 'annual'
        then metrics.monthly_price_ars * 8
      else metrics.monthly_price_ars
    end;

  select * into target_subscription
  from public.subscriptions
  where user_id = authenticated_user_id
    and status in ('active', 'past_due', 'paused')
  order by created_at desc
  limit 1
  for update;

  if target_subscription.id is null then
    raise exception 'ACTIVE_SUBSCRIPTION_REQUIRED';
  end if;

  if target_subscription.current_period_end is null then
    raise exception 'RENEWAL_DATE_REQUIRED';
  end if;

  -- A current protected plan is required for self-service changes.
  if not exists (
    select 1
    from public.account_custom_plans cp
    where cp.user_id = authenticated_user_id
  ) then
    raise exception 'CUSTOM_PLAN_REQUIRED';
  end if;

  effective_at := target_subscription.current_period_end;

  select
    count(*) filter (
      where categories.slug = 'accommodations'
        and establishments.accommodation_mode <> 'complex'
    )::integer,
    count(*) filter (
      where categories.slug = 'accommodations'
        and establishments.accommodation_mode = 'complex'
    )::integer,
    count(*) filter (where categories.slug = 'businesses')::integer,
    count(*) filter (where categories.slug = 'services')::integer
  into
    used_individual,
    used_complexes,
    used_businesses,
    used_services
  from public.establishment_members members
  join public.establishments establishments
    on establishments.id = members.establishment_id
  join public.categories categories
    on categories.id = establishments.category_id
  where members.user_id = authenticated_user_id
    and members.role = 'owner';

  select count(units.id)::integer
  into used_complex_units
  from public.establishment_members members
  join public.establishments establishments
    on establishments.id = members.establishment_id
  join public.categories categories
    on categories.id = establishments.category_id
  left join public.accommodation_units units
    on units.establishment_id = establishments.id
  where members.user_id = authenticated_user_id
    and members.role = 'owner'
    and categories.slug = 'accommodations'
    and establishments.accommodation_mode = 'complex';

  if used_individual > metrics.individual_establishments
    or used_complexes > metrics.complex_establishments
    or used_complex_units > metrics.complex_units
    or used_businesses > metrics.businesses
    or used_services > metrics.services
  then
    raise exception 'PLAN_USAGE_CONFLICT';
  end if;

  update public.subscriptions
  set
    next_custom_plan_config = target_plan_config,
    next_billing_period = target_billing_period,
    next_amount_ars = calculated_amount,
    change_effective_at = effective_at,
    updated_at = now()
  where id = target_subscription.id;

  return effective_at;
end;
$$;

revoke all on function public.schedule_custom_plan_change(text, text) from public;
grant execute on function public.schedule_custom_plan_change(text, text) to authenticated;
