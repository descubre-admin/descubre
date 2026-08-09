-- Add Services as a first-class establishment category for Descubre V1.

insert into public.categories (
  name,
  slug,
  description,
  icon_name,
  display_order,
  is_active
)
values (
  'Servicios',
  'services',
  'Profesionales y servicios locales.',
  'Wrench',
  4,
  true
)
on conflict (slug) do update
set
  name = excluded.name,
  description = excluded.description,
  icon_name = excluded.icon_name,
  is_active = true;

update public.categories
set display_order = 5
where slug = 'promotions'
  and display_order <= 4;
