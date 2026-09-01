/*
 * Catálogo maestro colaborativo de productos de Descubre.
 * Los comercios reutilizan nombre, marca, presentación e imagen y mantienen su propio precio.
 */
create table public.master_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  normalized_name text not null,
  brand text,
  presentation text,
  description text,
  category text,
  image_path text,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint master_products_name_not_empty check (char_length(trim(name)) > 0),
  constraint master_products_name_length check (char_length(name) <= 160),
  constraint master_products_brand_length check (brand is null or char_length(brand) <= 100),
  constraint master_products_presentation_length check (presentation is null or char_length(presentation) <= 100),
  constraint master_products_description_length check (description is null or char_length(description) <= 500),
  constraint master_products_category_length check (category is null or char_length(category) <= 100)
);

create unique index master_products_normalized_name_unique on public.master_products(normalized_name);
create index master_products_active_name_idx on public.master_products(is_active, name);

create trigger master_products_set_updated_at
before update on public.master_products
for each row execute function public.set_updated_at();

alter table public.master_products enable row level security;

create policy "Anyone can read active master products"
on public.master_products
for select
to anon, authenticated
using (is_active = true);

create policy "Business members can create master products"
on public.master_products
for insert
to authenticated
with check (
  created_by = (select auth.uid())
  and exists (
    select 1
    from public.establishment_members
    inner join public.establishments on establishments.id = establishment_members.establishment_id
    inner join public.categories on categories.id = establishments.category_id
    where establishment_members.user_id = (select auth.uid())
      and establishment_members.role in ('owner', 'manager')
      and categories.slug = 'businesses'
  )
);

alter table public.business_catalog_items
  add column master_product_id uuid references public.master_products(id) on delete set null;

create index business_catalog_master_product_idx
  on public.business_catalog_items(master_product_id);

create unique index business_catalog_establishment_master_unique
  on public.business_catalog_items(establishment_id, master_product_id)
  where master_product_id is not null;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'master-product-images',
  'master-product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "Authenticated users can upload own master product images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'master-product-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Creators can update own master products"
on public.master_products
for update
to authenticated
using (created_by = (select auth.uid()))
with check (created_by = (select auth.uid()));
