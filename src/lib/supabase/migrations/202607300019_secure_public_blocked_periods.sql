drop policy if exists "Anyone can read published accommodation blocked periods"
on public.accommodation_blocked_periods;

drop policy if exists "Members can update accommodation blocked periods"
on public.accommodation_blocked_periods;

create policy "Members can update accommodation blocked periods"
on public.accommodation_blocked_periods
for update
to authenticated
using (
  exists (
    select 1 from public.establishment_members
    where establishment_members.establishment_id = accommodation_blocked_periods.accommodation_id
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
)
with check (
  exists (
    select 1 from public.establishment_members
    where establishment_members.establishment_id = accommodation_blocked_periods.accommodation_id
      and establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
  )
);

drop view if exists public.public_accommodation_blocked_periods;

create view public.public_accommodation_blocked_periods
with (security_barrier = true)
as
select
  blocked_periods.accommodation_id,
  blocked_periods.start_date,
  blocked_periods.end_date
from public.accommodation_blocked_periods as blocked_periods
join public.establishments as establishments
  on establishments.id = blocked_periods.accommodation_id
where establishments.status = 'published';

revoke all on public.accommodation_blocked_periods from anon;
revoke all on public.public_accommodation_blocked_periods from public;
grant select on public.public_accommodation_blocked_periods to anon, authenticated;
