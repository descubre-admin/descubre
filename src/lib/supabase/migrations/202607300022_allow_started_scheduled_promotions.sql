-- Scheduled promotions become publicly readable once their start date arrives.
-- This keeps database access aligned with the public promotion service.
drop policy if exists "Anyone can read active promotions"
on public.promotions;

create policy "Anyone can read current promotions"
on public.promotions
for select
to anon, authenticated
using (
  (
    status = 'active'
    or (
      status = 'scheduled'
      and starts_at is not null
      and starts_at <= now()
    )
  )
  and (starts_at is null or starts_at <= now())
  and (ends_at is null or ends_at > now())
  and exists (
    select 1
    from public.establishments
    where establishments.id = promotions.establishment_id
      and establishments.status = 'published'
  )
);
