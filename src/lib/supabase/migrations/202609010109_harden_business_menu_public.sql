-- Harden public access to Menú Digital.
-- Owners/managers keep access through the existing member policy.
drop policy if exists "business_menu_items_public_read" on public.business_menu_items;

create policy "business_menu_items_public_read"
on public.business_menu_items
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.establishments e
    where e.id = business_menu_items.establishment_id
      and e.status = 'published'
  )
);
