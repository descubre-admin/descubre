/*
 * Corrige las policies de Storage para las imágenes del catálogo maestro.
 * Cada usuario autenticado solo puede escribir/modificar/borrar archivos
 * dentro de su propia carpeta: <auth.uid()>/<master_product_id>/cover.ext
 */

drop policy if exists "Authenticated users can upload own master product images" on storage.objects;
drop policy if exists "Authenticated users can update own master product images" on storage.objects;
drop policy if exists "Authenticated users can delete own master product images" on storage.objects;
drop policy if exists "Public can read master product images" on storage.objects;

create policy "Authenticated users can upload own master product images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'master-product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Authenticated users can update own master product images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'master-product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'master-product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Authenticated users can delete own master product images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'master-product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Public can read master product images"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'master-product-images');
