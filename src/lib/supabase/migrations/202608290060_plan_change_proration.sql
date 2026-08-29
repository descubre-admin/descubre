-- Prorated custom-plan changes. Server is authoritative for quote and amount.
create or replace function public.custom_plan_added_monthly_value(current_config text, next_config text)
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
  then return greatest(n.monthly_price_ars-c.monthly_price_ars,0); end if;
  d:=greatest(n.individual_establishments-c.individual_establishments,0); v:=v+d*7000;
  d:=greatest(n.businesses-c.businesses,0); v:=v+d*6000;
  d:=greatest(n.services-c.services,0); v:=v+d*4000;
  if n.complex_establishments>c.complex_establishments then
    v:=v+12000+greatest(n.complex_units-c.complex_units-3,0)*1500;
  elsif n.complex_units>c.complex_units then
    v:=v+(n.complex_units-c.complex_units)*1500;
  end if;
  return greatest(v,0);
end $$;
revoke all on function public.custom_plan_added_monthly_value(text,text) from public;

create or replace function public.quote_custom_plan_change(target_plan_config text,target_billing_period text)
returns table(change_kind text,amount_due_now_ars integer,next_amount_ars integer,current_period_end timestamptz,remaining_ratio numeric,billing_period_changes boolean)
language plpgsql security definer set search_path='' as $$
declare uid uuid; cp public.account_custom_plans%rowtype; sub public.subscriptions%rowtype; n record;
inc boolean; dec boolean; ratio numeric; added integer; due integer:=0; next_amount integer; kind text; billing_change boolean;
begin
 uid:=auth.uid(); if uid is null then raise exception 'Authentication required'; end if;
 if target_billing_period not in ('monthly','annual') then raise exception 'INVALID_BILLING_PERIOD'; end if;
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
 next_amount:=case when target_billing_period='annual' then n.monthly_price_ars*8 else n.monthly_price_ars end;
 ratio:=least(greatest(extract(epoch from (sub.current_period_end-now()))/greatest(extract(epoch from (sub.current_period_end-sub.current_period_start)),1),0),1);
 if inc and not billing_change then
   added:=public.custom_plan_added_monthly_value(cp.config,target_plan_config);
   due:=round(case when cp.billing_period='annual' then added*8*ratio else added*ratio end)::integer;
 end if;
 return query select kind,greatest(due,0),next_amount,sub.current_period_end,ratio,billing_change;
end $$;
revoke all on function public.quote_custom_plan_change(text,text) from public;
grant execute on function public.quote_custom_plan_change(text,text) to authenticated;
