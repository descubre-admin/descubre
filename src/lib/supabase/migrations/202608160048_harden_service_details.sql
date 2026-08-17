/*
 * Pre-launch hardening for service-specific data.
 *
 * service_details was introduced after the global suspended-account mutation
 * trigger. This migration brings the table under the same protection and
 * tightens write policies to active owner/manager memberships only.
 */

drop trigger if exists enforce_active_account_mutation on public.service_details;
create trigger enforce_active_account_mutation
before insert or update or delete on public.service_details
for each row execute function public.enforce_active_account_mutation();

drop policy if exists "Members can insert service details" on public.service_details;
create policy "Active managers can insert service details"
on public.service_details
for insert
to authenticated
with check (
  exists (
    select 1
    from public.establishment_members as membership
    join public.profiles as actor_profile
      on actor_profile.id = membership.user_id
    where membership.establishment_id = service_details.establishment_id
      and membership.user_id = auth.uid()
      and membership.role in ('owner', 'manager')
      and actor_profile.account_status = 'active'
  )
);

drop policy if exists "Members can update service details" on public.service_details;
create policy "Active managers can update service details"
on public.service_details
for update
to authenticated
using (
  exists (
    select 1
    from public.establishment_members as membership
    join public.profiles as actor_profile
      on actor_profile.id = membership.user_id
    where membership.establishment_id = service_details.establishment_id
      and membership.user_id = auth.uid()
      and membership.role in ('owner', 'manager')
      and actor_profile.account_status = 'active'
  )
)
with check (
  exists (
    select 1
    from public.establishment_members as membership
    join public.profiles as actor_profile
      on actor_profile.id = membership.user_id
    where membership.establishment_id = service_details.establishment_id
      and membership.user_id = auth.uid()
      and membership.role in ('owner', 'manager')
      and actor_profile.account_status = 'active'
  )
);
