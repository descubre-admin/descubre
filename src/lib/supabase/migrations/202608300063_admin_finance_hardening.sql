-- Finance/admin hardening after adding bank transfers.
create index if not exists subscriptions_user_created_idx
on public.subscriptions(user_id, created_at desc);

create index if not exists bank_transfer_status_reported_idx
on public.bank_transfer_payment_requests(status, reported_at desc);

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

  if sub.user_id <> req.user_id then raise exception 'TRANSFER_SUBSCRIPTION_MISMATCH'; end if;
  if sub.status not in ('pending','past_due') then raise exception 'SUBSCRIPTION_NOT_PAYABLE'; end if;
  if sub.amount_ars <> req.amount_ars then raise exception 'TRANSFER_AMOUNT_MISMATCH'; end if;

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
