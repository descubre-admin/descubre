alter table public.profiles
add column selected_plan_id text,
add column billing_period text;

alter table public.profiles
add constraint profiles_selected_plan_id_check
check (
  selected_plan_id is null
  or selected_plan_id in (
    'accommodation-individual',
    'accommodation-professional',
    'business',
    'services'
  )
),
add constraint profiles_billing_period_check
check (
  billing_period is null
  or billing_period in ('monthly', 'annual')
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    first_name,
    last_name,
    selected_plan_id,
    billing_period
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    case
      when new.raw_user_meta_data ->> 'selected_plan_id' in (
        'accommodation-individual',
        'accommodation-professional',
        'business',
        'services'
      ) then new.raw_user_meta_data ->> 'selected_plan_id'
      else null
    end,
    case
      when new.raw_user_meta_data ->> 'billing_period' in ('monthly', 'annual')
        then new.raw_user_meta_data ->> 'billing_period'
      else null
    end
  );

  return new;
end;
$$;
