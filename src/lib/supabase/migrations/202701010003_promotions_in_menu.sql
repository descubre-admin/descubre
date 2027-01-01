-- Cartas del menú QR en las que se muestra cada promoción. Vacío: solo en la página de promociones.
-- La carta principal de un negocio usa el mismo id que el negocio (ver 202701010001_business_menus.sql).
alter table public.promotions add column menu_ids uuid[] not null default '{}'
  constraint promotions_menu_ids_valid check (cardinality(menu_ids) <= 6);

-- En el menú, una promoción sin precio no ayuda a decidir.
alter table public.promotions add constraint promotions_menu_price_required
  check (cardinality(menu_ids) = 0 or promotional_price > 0);

notify pgrst, 'reload schema';
