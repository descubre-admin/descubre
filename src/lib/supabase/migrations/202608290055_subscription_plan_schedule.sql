-- Subscription lifecycle and scheduled custom-plan changes.
-- All plan changes take effect at the next renewal date.

alter table public.subscriptions
  add column if not exists next_custom_plan_config text,
  add column if not exists next_billing_period text
    check (next_billing_period is null or next_billing_period in ('monthly', 'annual')),
  add column if not exists next_amount_ars integer
    check (next_amount_ars is null or next_amount_ars > 0),
  add column if not exists change_effective_at timestamptz,
  add column if not exists cancel_at_period_end boolean not null default false;

create index if not exists subscriptions_change_effective_at_idx
on public.subscriptions (change_effective_at)
where change_effective_at is not null;

-- Existing active rows without explicit dates get a conservative lifecycle baseline.
-- Payment integration may later replace these dates with provider-authoritative values.
update public.subscriptions
set
  started_at = coalesce(started_at, created_at),
  current_period_start = coalesce(current_period_start, started_at, created_at),
  current_period_end = coalesce(
    current_period_end,
    case
      when billing_period = 'annual' then coalesce(current_period_start, started_at, created_at) + interval '1 year'
      else coalesce(current_period_start, started_at, created_at) + interval '1 month'
    end
  )
where status = 'active';
