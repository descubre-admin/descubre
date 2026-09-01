-- Allow each business to organize a shared product in its own public section
alter table public.business_catalog_items
  add column if not exists category_override text;

comment on column public.business_catalog_items.category_override is
  'Optional business-specific catalog category. Falls back to master_products.category when null.';
