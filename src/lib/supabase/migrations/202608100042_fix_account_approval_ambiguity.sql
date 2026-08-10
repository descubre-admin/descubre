-- Fix ambiguous output-column references in the admin account approval RPC.
-- This is a forward-only hotfix for installations that already applied
-- 202608100041_manual_account_approval.sql.

create or replace function public.list_account_approval_requests()
returns table (
  user_id uuid,
  email text,
  first_name text,
  last_name text,
  account_status text,
  selected_plan_id text,
  billing_period text,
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
    profile.id as user_id,
    coalesce(auth_user.email, '')::text as email,
    profile.first_name,
    profile.last_name,
    profile.account_status,
    profile.selected_plan_id,
    profile.billing_period,
    profile.verification_notes,
    profile.verified_at,
    profile.created_at
  from public.profiles as profile
  inner join auth.users as auth_user
    on auth_user.id = profile.id
  where profile.role <> 'admin'
  order by
    case profile.account_status
      when 'pending' then 0
      when 'suspended' then 1
      else 2
    end,
    profile.created_at desc;
end;
$$;

revoke all on function public.list_account_approval_requests() from public;
grant execute on function public.list_account_approval_requests() to authenticated;

-- Qualify profile columns in the review RPC too, preventing future collisions
-- if parameters/output names are expanded later.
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
    verified_at = case when target_status = 'active' then now() else null end,
    verified_by = auth.uid(),
    updated_at = now()
  where target_profile.id = target_user_id;
end;
$$;

revoke all on function public.review_account_approval(uuid, text, text) from public;
grant execute on function public.review_account_approval(uuid, text, text) to authenticated;
