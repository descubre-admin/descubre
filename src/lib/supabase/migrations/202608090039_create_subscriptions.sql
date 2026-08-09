-- Create the commercial subscription model used by Descubre.
-- This migration only stores subscription state. It does NOT yet enforce
-- payment status when creating or publishing establishments.

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references public.profiles(id)
    on delete cascade,

  plan_id text not null
    check (
      plan_id in (
        'accommodation-individual',
        'accommodation-professional',
        'business',
        'services'
      )
    ),

  billing_period text not null
    check (
      billing_period in (
        'monthly',
        'annual'
      )
    ),

  status text not null default 'pending'
    check (
      status in (
        'pending',
        'active',
        'past_due',
        'paused',
        'canceled',
        'expired'
      )
    ),

  -- Snapshot of the price accepted by the user when the subscription
  -- was created. Values are stored in whole Argentine pesos.
  amount_ars integer not null
    check (amount_ars > 0),

  provider text not null default 'mercado_pago'
    check (provider in ('mercado_pago')),

  provider_subscription_id text,
  provider_payer_id text,

  started_at timestamptz,
  current_period_start timestamptz,
  current_period_end timestamptz,
  last_payment_at timestamptz,
  canceled_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint subscriptions_period_dates_check
  check (
    current_period_start is null
    or current_period_end is null
    or current_period_end > current_period_start
  )
);

create trigger subscriptions_set_updated_at
before update on public.subscriptions
for each row
execute function public.set_updated_at();

-- A user can have historical canceled/expired subscriptions, but only one
-- current subscription flow at a time.
create unique index subscriptions_one_current_per_user_idx
on public.subscriptions (user_id)
where status in (
  'pending',
  'active',
  'past_due',
  'paused'
);

create unique index subscriptions_provider_subscription_id_idx
on public.subscriptions (provider_subscription_id)
where provider_subscription_id is not null;

create index subscriptions_user_id_idx
on public.subscriptions (user_id);

create index subscriptions_status_idx
on public.subscriptions (status);

create index subscriptions_current_period_end_idx
on public.subscriptions (current_period_end)
where current_period_end is not null;

alter table public.subscriptions enable row level security;

-- Users may inspect their own subscription state from authenticated UI.
-- They deliberately cannot insert/update/delete rows themselves: payment
-- state will be written later only by trusted server-side payment logic.
create policy "Users can read their own subscriptions"
on public.subscriptions
for select
to authenticated
using (
  user_id = (select auth.uid())
);
