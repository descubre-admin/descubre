-- Host profile photo for public accommodation cards.

alter table public.profiles
  add column if not exists avatar_path text;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'profile-images',
  'profile-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users can upload own profile image" on storage.objects;
create policy "Users can upload own profile image"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'profile-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1
    from public.profiles
    where profiles.id = (select auth.uid())
      and profiles.account_status = 'active'
  )
);

drop policy if exists "Users can update own profile image" on storage.objects;
create policy "Users can update own profile image"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'profile-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'profile-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1
    from public.profiles
    where profiles.id = (select auth.uid())
      and profiles.account_status = 'active'
  )
);

drop policy if exists "Users can delete own profile image" on storage.objects;
create policy "Users can delete own profile image"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'profile-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- PostgreSQL cannot change a RETURNS TABLE signature with CREATE OR REPLACE.
-- Drop the existing 2-column function first, then recreate it with avatar_path.
drop function if exists public.get_public_establishment_host(uuid);

create function public.get_public_establishment_host(
  target_establishment_id uuid
)
returns table (
  first_name text,
  last_name text,
  avatar_path text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    profiles.first_name,
    profiles.last_name,
    profiles.avatar_path
  from public.establishment_members
  join public.profiles
    on profiles.id = establishment_members.user_id
  join public.establishments
    on establishments.id = establishment_members.establishment_id
  where establishment_members.establishment_id = target_establishment_id
    and establishment_members.role = 'owner'
    and establishments.status = 'published'
  order by establishment_members.created_at asc
  limit 1;
$$;

revoke all on function public.get_public_establishment_host(uuid) from public;
grant execute on function public.get_public_establishment_host(uuid)
to anon, authenticated;
