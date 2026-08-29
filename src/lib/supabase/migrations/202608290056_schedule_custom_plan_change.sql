-- Schedule custom-plan changes for the next subscription renewal.
-- The current plan and permissions remain unchanged until the effective date.

create or replace function public.schedule_custom_plan_change(
  target_plan_config text,
  target_billing_period text,
  target_amount_ars integer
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
  allowed_individual integer := 0;
  allowed_complexes integer := 0;
  allowed_complex_units integer := 0;
  allowed_businesses integer := 0;
  allowed_services integer := 0;
  used_individual integer := 0;
  used_complexes integer := 0;
  used_complex_units integer := 0;
  used_businesses integer := 0;
  used_services integer := 0;
begin
  authenticated_user_id := auth.uid();
  if authenticated_user_id is null then raise exception 'Authentication required'; end if;
  if target_billing_period not in ('monthly', 'annual') then raise exception 'INVALID_BILLING_PERIOD'; end if;
  if target_amount_ars <= 0 then raise exception 'INVALID_AMOUNT'; end if;
  if nullif(trim(coalesce(target_plan_config, '')), '') is null then raise exception 'INVALID_PLAN_CONFIG'; end if;

  select * into target_subscription
  from public.subscriptions
  where user_id = authenticated_user_id
    and status in ('active', 'past_due', 'paused')
  order by created_at desc
  limit 1
  for update;

  if target_subscription.id is null then raise exception 'ACTIVE_SUBSCRIPTION_REQUIRED'; end if;
  if target_subscription.current_period_end is null then raise exception 'RENEWAL_DATE_REQUIRED'; end if;

  effective_at := target_subscription.current_period_end;

  with entries as (
    select regexp_split_to_array(entry_value, ':') parts
    from unnest(string_to_array(target_plan_config, ',')) entry_value
    where trim(entry_value) <> ''
  ), parsed as (
    select parts[1] module_type,
      case when coalesce(parts[2], '') ~ '^[0-9]+$' then parts[2]::integer else 0 end units
    from entries
  )
  select
    coalesce(sum(case when module_type='individual' then units else 0 end),0)::integer,
    coalesce(sum(case when module_type='complex' then 1 else 0 end),0)::integer,
    coalesce(sum(case when module_type='complex' then units else 0 end),0)::integer,
    coalesce(sum(case when module_type='business' then units else 0 end),0)::integer,
    coalesce(sum(case when module_type='service' then units else 0 end),0)::integer
  into allowed_individual, allowed_complexes, allowed_complex_units, allowed_businesses, allowed_services
  from parsed;

  select
    count(*) filter (where categories.slug='accommodations' and establishments.accommodation_mode <> 'complex')::integer,
    count(*) filter (where categories.slug='accommodations' and establishments.accommodation_mode = 'complex')::integer,
    count(*) filter (where categories.slug='businesses')::integer,
    count(*) filter (where categories.slug='services')::integer
  into used_individual, used_complexes, used_businesses, used_services
  from public.establishment_members members
  join public.establishments establishments on establishments.id=members.establishment_id
  join public.categories categories on categories.id=establishments.category_id
  where members.user_id=authenticated_user_id and members.role='owner';

  select count(units.id)::integer into used_complex_units
  from public.establishment_members members
  join public.establishments establishments on establishments.id=members.establishment_id
  join public.categories categories on categories.id=establishments.category_id
  left join public.accommodation_units units on units.establishment_id=establishments.id
  where members.user_id=authenticated_user_id and members.role='owner'
    and categories.slug='accommodations' and establishments.accommodation_mode='complex';

  if used_individual > allowed_individual
    or used_complexes > allowed_complexes
    or used_complex_units > allowed_complex_units
    or used_businesses > allowed_businesses
    or used_services > allowed_services then
    raise exception 'PLAN_USAGE_CONFLICT';
  end if;

  update public.subscriptions
  set next_custom_plan_config=target_plan_config,
      next_billing_period=target_billing_period,
      next_amount_ars=target_amount_ars,
      change_effective_at=effective_at,
      updated_at=now()
  where id=target_subscription.id;

  return effective_at;
end;
$$;

revoke all on function public.schedule_custom_plan_change(text, text, integer) from public;
grant execute on function public.schedule_custom_plan_change(text, text, integer) to authenticated;
