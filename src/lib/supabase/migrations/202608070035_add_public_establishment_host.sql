create or replace function public.get_public_establishment_host(
  target_establishment_id uuid
)
returns table (
  first_name text,
  last_name text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    profiles.first_name,
    profiles.last_name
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

grant execute on function public.get_public_establishment_host(uuid)
to anon, authenticated;
