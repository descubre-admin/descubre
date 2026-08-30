-- Manual bank-transfer payment option.
alter table public.subscriptions drop constraint if exists subscriptions_provider_check;
alter table public.subscriptions
  add constraint subscriptions_provider_check
  check (provider in ('manual', 'mercado_pago', 'bank_transfer'));

create table if not exists public.bank_transfer_payment_requests (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.subscriptions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount_ars integer not null check (amount_ars > 0),
  status text not null default 'pending_review'
    check (status in ('pending_review', 'approved', 'rejected', 'canceled')),
  reported_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id),
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists bank_transfer_one_pending_per_subscription_idx
on public.bank_transfer_payment_requests(subscription_id)
where status = 'pending_review';

alter table public.bank_transfer_payment_requests enable row level security;

drop policy if exists "Users can read own bank transfer requests" on public.bank_transfer_payment_requests;
create policy "Users can read own bank transfer requests"
on public.bank_transfer_payment_requests for select to authenticated
using (
  user_id = auth.uid()
  or exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin' and p.account_status = 'active'
  )
);

create or replace function public.report_bank_transfer_payment()
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid; sub public.subscriptions%rowtype; request_id uuid;
begin
  uid:=auth.uid();
  if uid is null then raise exception 'Authentication required'; end if;

  select * into sub from public.subscriptions
  where user_id=uid and status in ('pending','past_due')
  order by created_at desc limit 1 for update;

  if sub.id is null then raise exception 'PENDING_SUBSCRIPTION_REQUIRED'; end if;

  select id into request_id from public.bank_transfer_payment_requests
  where subscription_id=sub.id and status='pending_review' limit 1;

  if request_id is not null then return request_id; end if;

  insert into public.bank_transfer_payment_requests(subscription_id,user_id,amount_ars)
  values(sub.id,uid,sub.amount_ars) returning id into request_id;

  update public.subscriptions
  set provider='bank_transfer', updated_at=now()
  where id=sub.id;

  return request_id;
end $$;
revoke all on function public.report_bank_transfer_payment() from public;
grant execute on function public.report_bank_transfer_payment() to authenticated;

create or replace function public.review_bank_transfer_payment(
  target_request_id uuid,
  target_status text,
  target_notes text default null
)
returns void language plpgsql security definer set search_path='' as $$
declare req public.bank_transfer_payment_requests%rowtype; sub public.subscriptions%rowtype;
period_start timestamptz; period_end timestamptz;
begin
  if not exists (
    select 1 from public.profiles p
    where p.id=auth.uid() and p.role='admin' and p.account_status='active'
  ) then raise exception 'ADMIN_REQUIRED'; end if;

  if target_status not in ('approved','rejected') then raise exception 'INVALID_REVIEW_STATUS'; end if;

  select * into req from public.bank_transfer_payment_requests
  where id=target_request_id and status='pending_review' for update;
  if req.id is null then raise exception 'TRANSFER_REQUEST_NOT_PENDING'; end if;

  select * into sub from public.subscriptions where id=req.subscription_id for update;
  if sub.id is null then raise exception 'SUBSCRIPTION_NOT_FOUND'; end if;

  update public.bank_transfer_payment_requests
  set status=target_status, reviewed_at=now(), reviewed_by=auth.uid(),
      review_notes=nullif(trim(target_notes),''),
      updated_at=now()
  where id=req.id;

  if target_status='approved' then
    period_start:=now();
    period_end:=case when sub.billing_period='annual'
      then period_start+interval '1 year'
      else period_start+interval '1 month' end;

    update public.subscriptions
    set provider='bank_transfer', status='active',
        started_at=coalesce(started_at,period_start),
        current_period_start=period_start,
        current_period_end=period_end,
        last_payment_at=period_start,
        updated_at=now()
    where id=sub.id;

    update public.profiles
    set account_status='active', updated_at=now()
    where id=sub.user_id and account_status='payment_pending';
  end if;
end $$;
revoke all on function public.review_bank_transfer_payment(uuid,text,text) from public;
grant execute on function public.review_bank_transfer_payment(uuid,text,text) to authenticated;
