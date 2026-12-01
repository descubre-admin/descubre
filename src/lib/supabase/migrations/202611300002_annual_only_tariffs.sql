-- Annual tariffs for new signups and plan changes.
-- Existing subscriptions and scheduled amounts are preserved.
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
    when 'business' then
      case when parts[3] = 'same-brand' then 65000 + (units - 1) * 30000 else units * 65000 end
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
    public.custom_plan_annual_price(target_plan_config),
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

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  signup_config text;
  signup_billing text;
  compatibility_plan_id text;
  protected_plan public.account_custom_plans%rowtype;
  selected_amount integer;
begin
  signup_config := new.raw_user_meta_data ->> 'custom_plan_config';
  signup_billing := new.raw_user_meta_data ->> 'billing_period';

  if nullif(trim(coalesce(signup_config, '')), '') is not null
    and signup_billing is distinct from 'annual' then
    raise exception 'ANNUAL_BILLING_REQUIRED';
  end if;

  compatibility_plan_id :=
    case
      when new.raw_user_meta_data ->> 'selected_plan_id' in (
        'accommodation-individual',
        'accommodation-professional',
        'business',
        'services'
      ) then new.raw_user_meta_data ->> 'selected_plan_id'
      else null
    end;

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
    compatibility_plan_id,
    case when signup_billing in ('monthly', 'annual') then signup_billing else null end
  );

  if nullif(trim(coalesce(signup_config, '')), '') is not null
    and signup_billing in ('monthly', 'annual')
    and compatibility_plan_id is not null
  then
    perform public.store_current_custom_plan(
      new.id,
      signup_config,
      signup_billing
    );

    select *
    into protected_plan
    from public.account_custom_plans
    where user_id = new.id;

    selected_amount :=
      case
        when signup_billing = 'annual' then protected_plan.annual_price_ars
        else protected_plan.monthly_price_ars
      end;

    insert into public.subscriptions (
      user_id,
      plan_id,
      billing_period,
      status,
      amount_ars,
      provider
    )
    values (
      new.id,
      compatibility_plan_id,
      signup_billing,
      'pending',
      selected_amount,
      'manual'
    );
  end if;

  return new;
end;
$$;

-- Approval now becomes the authoritative start of the subscription period.
-- Suspending an account pauses the manual subscription without changing dates.
create or replace function public.review_account_approval(
  target_user_id uuid,
  target_status text,
  review_notes text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_subscription public.subscriptions%rowtype;
  period_start timestamptz;
  period_end timestamptz;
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

  if target_status not in ('active', 'suspended') then
    raise exception 'INVALID_ACCOUNT_STATUS';
  end if;

  if target_user_id = auth.uid() then
    raise exception 'CANNOT_REVIEW_OWN_ACCOUNT';
  end if;

  if not exists (
    select 1
    from public.profiles as target_profile
    where target_profile.id = target_user_id
  ) then
    raise exception 'PROFILE_NOT_FOUND';
  end if;

  update public.profiles as target_profile
  set
    account_status = target_status,
    verification_notes = nullif(trim(review_notes), ''),
    verified_at = case
      when target_status = 'active' then coalesce(target_profile.verified_at, now())
      else target_profile.verified_at
    end,
    verified_by = auth.uid(),
    updated_at = now()
  where target_profile.id = target_user_id;

  select *
  into target_subscription
  from public.subscriptions
  where user_id = target_user_id
    and provider = 'manual'
    and status in ('pending', 'active', 'past_due', 'paused')
  order by created_at desc
  limit 1
  for update;

  if target_subscription.id is not null then
    if target_status = 'active' then
      -- Start dates only once. Re-approval/resume does not reset a paid cycle.
      period_start := coalesce(
        target_subscription.current_period_start,
        target_subscription.started_at,
        now()
      );

      period_end := coalesce(
        target_subscription.current_period_end,
        case
          when target_subscription.billing_period = 'annual'
            then period_start + interval '1 year'
          else period_start + interval '1 month'
        end
      );

      update public.subscriptions
      set
        status = 'active',
        started_at = coalesce(started_at, period_start),
        current_period_start = period_start,
        current_period_end = period_end,
        updated_at = now()
      where id = target_subscription.id;
    else
      update public.subscriptions
      set
        status = 'paused',
        updated_at = now()
      where id = target_subscription.id;
    end if;
  end if;
end;
$$;

revoke all on function public.review_account_approval(uuid, text, text) from public;
grant execute on function public.review_account_approval(uuid, text, text) to authenticated;

-- Backfill custom-plan accounts created during development that have a protected
-- plan but no subscription row yet. Active accounts get a cycle anchored to their
-- actual verification date when available; pending accounts remain undated.
insert into public.subscriptions (
  user_id,
  plan_id,
  billing_period,
  status,
  amount_ars,
  provider,
  started_at,
  current_period_start,
  current_period_end
)
select
  cp.user_id,
  p.selected_plan_id,
  cp.billing_period,
  case
    when p.account_status = 'active' then 'active'
    when p.account_status = 'suspended' then 'paused'
    else 'pending'
  end,
  case
    when cp.billing_period = 'annual' then cp.annual_price_ars
    else cp.monthly_price_ars
  end,
  'manual',
  case when p.account_status = 'active'
    then coalesce(p.verified_at, cp.created_at)
    else null
  end,
  case when p.account_status = 'active'
    then coalesce(p.verified_at, cp.created_at)
    else null
  end,
  case
    when p.account_status <> 'active' then null
    when cp.billing_period = 'annual'
      then coalesce(p.verified_at, cp.created_at) + interval '1 year'
    else coalesce(p.verified_at, cp.created_at) + interval '1 month'
  end
from public.account_custom_plans cp
join public.profiles p on p.id = cp.user_id
where p.selected_plan_id in (
    'accommodation-individual',
    'accommodation-professional',
    'business',
    'services'
  )
  and not exists (
    select 1
    from public.subscriptions s
    where s.user_id = cp.user_id
      and s.status in ('pending', 'active', 'past_due', 'paused')
  );

create or replace function public.custom_plan_added_annual_value(current_config text, next_config text)
returns integer language plpgsql immutable set search_path = '' as $$
declare c record; n record; v integer := 0; d integer;
begin
  select * into c from public.custom_plan_metrics(current_config);
  select * into n from public.custom_plan_metrics(next_config);
  if n.individual_establishments >= c.individual_establishments
    and n.complex_establishments >= c.complex_establishments
    and n.complex_units >= c.complex_units
    and n.businesses >= c.businesses
    and n.services >= c.services
  then return greatest(public.custom_plan_annual_price(next_config)-public.custom_plan_annual_price(current_config),0); end if;
  d:=greatest(n.individual_establishments-c.individual_establishments,0); v:=v+d*80000;
  d:=greatest(n.businesses-c.businesses,0); v:=v+d*65000;
  d:=greatest(n.services-c.services,0); v:=v+d*45000;
  if n.complex_establishments>c.complex_establishments then
    v:=v+150000+greatest(n.complex_units-c.complex_units-3,0)*20000;
  elsif n.complex_units>c.complex_units then
    v:=v+(n.complex_units-c.complex_units)*20000;
  end if;
  return greatest(v,0);
end $$;
revoke all on function public.custom_plan_added_annual_value(text,text) from public;

create or replace function public.quote_custom_plan_change(target_plan_config text,target_billing_period text)
returns table(change_kind text,amount_due_now_ars integer,next_amount_ars integer,current_period_end timestamptz,remaining_ratio numeric,billing_period_changes boolean)
language plpgsql security definer set search_path='' as $$
declare uid uuid; cp public.account_custom_plans%rowtype; sub public.subscriptions%rowtype; n record;
inc boolean; dec boolean; ratio numeric; added integer; due integer:=0; next_amount integer; kind text; billing_change boolean;
begin
 uid:=auth.uid(); if uid is null then raise exception 'Authentication required'; end if;
 if target_billing_period is distinct from 'annual' then raise exception 'INVALID_BILLING_PERIOD'; end if;
 select * into cp from public.account_custom_plans where user_id=uid;
 if cp.user_id is null then raise exception 'CUSTOM_PLAN_REQUIRED'; end if;
 select * into sub from public.subscriptions where user_id=uid and status='active' order by created_at desc limit 1;
 if sub.id is null then raise exception 'ACTIVE_SUBSCRIPTION_REQUIRED'; end if;
 if sub.current_period_start is null or sub.current_period_end is null then raise exception 'SUBSCRIPTION_PERIOD_REQUIRED'; end if;
 select * into n from public.custom_plan_metrics(target_plan_config);
 inc:=n.individual_establishments>cp.individual_establishments or n.complex_establishments>cp.complex_establishments or n.complex_units>cp.complex_units or n.businesses>cp.businesses or n.services>cp.services;
 dec:=n.individual_establishments<cp.individual_establishments or n.complex_establishments<cp.complex_establishments or n.complex_units<cp.complex_units or n.businesses<cp.businesses or n.services<cp.services;
 kind:=case when inc and dec then 'mixed' when inc then 'upgrade' when dec then 'downgrade' else 'same' end;
 billing_change:=target_billing_period<>cp.billing_period;
 next_amount:=public.custom_plan_annual_price(target_plan_config);
 ratio:=least(greatest(extract(epoch from (sub.current_period_end-now()))/greatest(extract(epoch from (sub.current_period_end-sub.current_period_start)),1),0),1);
 if inc and not billing_change then
   added:=public.custom_plan_added_annual_value(cp.config,target_plan_config);
   due:=round(added*ratio)::integer;
 end if;
 return query select kind,greatest(due,0),next_amount,sub.current_period_end,ratio,billing_change;
end $$;
revoke all on function public.quote_custom_plan_change(text,text) from public;
grant execute on function public.quote_custom_plan_change(text,text) to authenticated;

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

  if target_billing_period is distinct from 'annual' then
    raise exception 'INVALID_BILLING_PERIOD';
  end if;

  select * into metrics
  from public.custom_plan_metrics(target_plan_config);

  calculated_amount := public.custom_plan_annual_price(target_plan_config);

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

do $$
begin
  if exists (
    select 1
    from (values
      ('individual:1:different', 80000),
      ('individual:2:same', 120000),
      ('individual:2:different', 160000),
      ('complex:3', 150000),
      ('complex:4', 170000),
      ('business:1:different', 65000),
      ('business:2:same-brand', 95000),
      ('business:2:different', 130000),
      ('service:1:different', 45000),
      ('service:2:same-provider', 65000),
      ('service:2:different', 90000),
      ('individual:1:different,complex:4,business:2:same-brand,service:2:same-provider', 410000)
    ) as cases(config, expected)
    where public.custom_plan_annual_price(config) is distinct from expected
  ) then
    raise exception 'UNEXPECTED_ANNUAL_PRICE';
  end if;
end;
$$;

commit;
