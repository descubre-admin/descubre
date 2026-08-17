/*
 * Pre-launch hardening for establishment images.
 *
 * The application already expects "establishment-images" to be a public
 * bucket and validates JPG/PNG/WebP files up to 5 MB in the service layer.
 * This migration makes the Storage configuration reproducible in Supabase
 * and enforces the same limits at the bucket level.
 */

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'establishment-images',
  'establishment-images',
  true,
  5242880,
  array[
    'image/jpeg',
    'image/png',
    'image/webp'
  ]
)
on conflict (id)
do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
