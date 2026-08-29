-- Mercado Pago production subscription flow.
-- Custom-plan accounts are verified first, then move to payment_pending.
-- They become active only after Mercado Pago confirms an approved payment.

alter table public.profiles
  drop constraint if exists profiles_account_status_check;

alter table public.profiles
  add constraint profiles_account_status_check
  check (account_status in ('pending', 'payment_pending', 'active', 'suspended'));

create table if not exists public.mercado_pago_webhook_events (
  event_key text primary key,
  event_type text not null,
  resource_id text,
  action text,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  processing_error text
);

alter table public.mercado_pago_webhook_events enable row level security;
-- Intentionally no authenticated policies. Only the server service-role client writes here.

create table if not exists public.mercado_pago_payments (
  payment_id text primary key,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  status text not null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.mercado_pago_payments enable row level security;
-- Intentionally no authenticated policies. Only the server service-role client writes here.

create or replace function public.attach_mercado_pago_preapproval(
  target_preapproval_id text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user_id uuid;
  target_subscription_id uuid;
begin
  authenticated_user_id := auth.uid();

  if authenticated_user_id is null then
    raise exception 'Authentication required';
  end if;

  if nullif(trim(coalesce(target_preapproval_id, '')), '') is null then
    raise exception 'INVALID_PREAPPROVAL_ID';
  end if;

  if not exists (
    select 1
    from public.profiles as profile
    where profile.id = authenticated_user_id
      and profile.account_status = 'payment_pending'
  ) then
    raise exception 'PAYMENT_NOT_AVAILABLE';
  end if;

  select subscription.id
  into target_subscription_id
  from public.subscriptions as subscription
  where subscription.user_id = authenticated_user_id
    and subscription.status = 'pending'
  order by subscription.created_at desc
  limit 1
  for update;

  if target_subscription_id is null then
    raise exception 'PENDING_SUBSCRIPTION_REQUIRED';
  end if;

  update public.subscriptions
  set
    provider = 'mercado_pago',
    provider_subscription_id = trim(target_preapproval_id),
    updated_at = now()
  where id = target_subscription_id;
end;
$$;

revoke all on function public.attach_mercado_pago_preapproval(text) from public;
grant execute on function public.attach_mercado_pago_preapproval(text) to authenticated;

-- Admin approval now approves identity/ownership verification. New custom-plan accounts
-- then wait for payment instead of becoming active without a confirmed charge.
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
  has_custom_plan boolean;
  target_subscription public.subscriptions%rowtype;
  next_profile_status text;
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
    select 1 from public.profiles where id = target_user_id
  ) then
    raise exception 'PROFILE_NOT_FOUND';
  end if;

  select exists (
    select 1
    from public.account_custom_plans as custom_plan
    where custom_plan.user_id = target_user_id
  ) into has_custom_plan;

  select *
  into target_subscription
  from public.subscriptions
  where user_id = target_user_id
    and status in ('pending', 'active', 'past_due', 'paused')
  order by created_at desc
  limit 1
  for update;

  if target_status = 'suspended' then
    next_profile_status := 'suspended';
  elsif has_custom_plan and coalesce(target_subscription.status, 'pending') <> 'active' then
    next_profile_status := 'payment_pending';
  else
    next_profile_status := 'active';
  end if;

  update public.profiles as target_profile
  set
    account_status = next_profile_status,
    verification_notes = nullif(trim(review_notes), ''),
    verified_at = case
      when target_status = 'active' then coalesce(target_profile.verified_at, now())
      else target_profile.verified_at
    end,
    verified_by = auth.uid(),
    updated_at = now()
  where target_profile.id = target_user_id;

  -- Legacy/manual accounts keep the previous activation behavior.
  if target_subscription.id is not null and not has_custom_plan then
    if target_status = 'active' then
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
    elsif target_status = 'suspended' then
      update public.subscriptions
      set status = 'paused', updated_at = now()
      where id = target_subscription.id;
    end if;
  elsif target_subscription.id is not null and target_status = 'suspended' then
    -- Local access is suspended immediately. The application layer should also pause
    -- the Mercado Pago preapproval when one exists.
    update public.subscriptions
    set status = case when status = 'pending' then 'pending' else 'paused' end,
        updated_at = now()
    where id = target_subscription.id;
  end if;
end;
$$;

revoke all on function public.review_account_approval(uuid, text, text) from public;
grant execute on function public.review_account_approval(uuid, text, text) to authenticated;

-- Keep admin review ordering understandable with the new payment stage.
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
    profile.id,
    coalesce(auth_user.email, '')::text,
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
  inner join auth.users as auth_user on auth_user.id = profile.id
  left join public.account_custom_plans as custom_plan on custom_plan.user_id = profile.id
  where profile.role <> 'admin'
  order by
    case profile.account_status
      when 'pending' then 0
      when 'payment_pending' then 1
      when 'suspended' then 2
      else 3
    end,
    profile.created_at desc;
end;
$$;

revoke all on function public.list_account_approval_requests() from public;
grant execute on function public.list_account_approval_requests() to authenticated;
