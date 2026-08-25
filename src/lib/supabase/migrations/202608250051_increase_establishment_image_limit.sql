/*
 * Increase establishment image uploads from 5 MB to 15 MB.
 *
 * The application validates the same limit in
 * src/constants/establishmentImages.ts.
 */

update storage.buckets
set file_size_limit = 15728640
where id = 'establishment-images';
