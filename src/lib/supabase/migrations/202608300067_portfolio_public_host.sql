create or replace function public.get_public_accommodation_portfolio_host(target_slug text)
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
    pr.first_name,
    pr.last_name,
    pr.avatar_path
  from public.accommodation_portfolios p
  join public.profiles pr on pr.id = p.user_id
  where p.slug = target_slug
    and p.is_public = true
    and pr.account_status = 'active'
  limit 1;
$$;

revoke all on function public.get_public_accommodation_portfolio_host(text) from public;
grant execute on function public.get_public_accommodation_portfolio_host(text) to anon, authenticated;
