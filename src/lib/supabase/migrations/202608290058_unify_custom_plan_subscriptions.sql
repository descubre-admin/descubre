-- Unify new custom-plan accounts around real subscription rows.
-- Until Mercado Pago is connected, manually approved accounts use provider='manual'.
-- New custom accounts start with a pending subscription; approval starts the paid period.

alter table public.subscriptions
  drop constraint if exists subscriptions_provider_check;

alter table public.subscriptions
  add constraint subscriptions_provider_check
  check (provider in ('manual', 'mercado_pago'));

-- Signup: create profile + protected custom plan + pending subscription.
-- user_metadata remains only one-time transport into protected server tables.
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
