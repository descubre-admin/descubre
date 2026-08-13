-- Manual commercial plan management for the Descubre admin panel.
-- The MVP coordinates payments and plan changes by WhatsApp, so an active
-- administrator needs a trusted server function to reflect the agreed plan in
-- the user's profile without exposing these system fields to the user.

create or replace function public.admin_update_account_plan(
  target_user_id uuid,
  target_plan_id text,
  target_billing_period text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_role text;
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

  if target_plan_id not in (
    'accommodation-individual',
    'accommodation-professional',
    'business',
    'services'
  ) then
    raise exception 'INVALID_PLAN';
  end if;

  if target_billing_period not in ('monthly', 'annual') then
    raise exception 'INVALID_BILLING_PERIOD';
  end if;

  if target_user_id = auth.uid() then
    raise exception 'CANNOT_EDIT_OWN_PLAN';
  end if;

  select profile.role
  into target_role
  from public.profiles as profile
  where profile.id = target_user_id;

  if target_role is null then
    raise exception 'PROFILE_NOT_FOUND';
  end if;

  if target_role = 'admin' then
    raise exception 'ADMIN_ACCOUNT_CANNOT_BE_EDITED';
  end if;

  update public.profiles as profile
  set
    selected_plan_id = target_plan_id,
    billing_period = target_billing_period,
    updated_at = now()
  where profile.id = target_user_id;
end;
$$;

revoke all on function public.admin_update_account_plan(uuid, text, text) from public;
grant execute on function public.admin_update_account_plan(uuid, text, text) to authenticated;
