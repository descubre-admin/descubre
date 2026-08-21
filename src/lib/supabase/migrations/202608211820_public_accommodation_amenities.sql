-- Public amenities for published accommodations.
-- This avoids relying on nested PostgREST visibility for the join table.

create or replace function public.get_public_accommodation_amenities(
  target_establishment_id uuid
)
returns table (
  id uuid,
  name text,
  slug text,
  icon_name text,
  category text,
  display_order integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    amenity.id,
    amenity.name,
    amenity.slug,
    amenity.icon_name,
    amenity.category,
    amenity.display_order
  from public.establishments as establishment
  join public.categories as category
    on category.id = establishment.category_id
  join public.accommodation_amenities as selected_amenity
    on selected_amenity.accommodation_id = establishment.id
  join public.amenities as amenity
    on amenity.id = selected_amenity.amenity_id
  where establishment.id = target_establishment_id
    and establishment.status = 'published'
    and category.slug = 'accommodations'
    and amenity.is_active = true
  order by amenity.display_order asc, amenity.name asc;
$$;

revoke all
on function public.get_public_accommodation_amenities(uuid)
from public;

grant execute
on function public.get_public_accommodation_amenities(uuid)
to anon, authenticated;
