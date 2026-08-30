create table if not exists public.accommodation_portfolios (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
 title text not null, description text, whatsapp text,
 is_public boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.accommodation_portfolios enable row level security;
create policy "portfolio owner select" on public.accommodation_portfolios for select to authenticated using(user_id=auth.uid());
create policy "portfolio owner insert" on public.accommodation_portfolios for insert to authenticated with check(user_id=auth.uid());
create policy "portfolio owner update" on public.accommodation_portfolios for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create or replace function public.get_public_accommodation_portfolio(target_slug text)
returns table(user_id uuid,slug text,title text,description text,whatsapp text)
language sql stable security definer set search_path='' as $$
 select p.user_id,p.slug,p.title,p.description,p.whatsapp
 from public.accommodation_portfolios p join public.profiles pr on pr.id=p.user_id
 where p.slug=target_slug and p.is_public=true and pr.account_status='active' limit 1;
$$;
grant execute on function public.get_public_accommodation_portfolio(text) to anon,authenticated;
create or replace function public.get_public_portfolio_accommodation_ids(target_slug text)
returns table(establishment_id uuid) language sql stable security definer set search_path='' as $$
 select e.id from public.accommodation_portfolios p
 join public.establishment_members em on em.user_id=p.user_id and em.role='owner'
 join public.establishments e on e.id=em.establishment_id
 join public.categories c on c.id=e.category_id
 where p.slug=target_slug and p.is_public=true and e.status='published' and c.slug='accommodations';
$$;
grant execute on function public.get_public_portfolio_accommodation_ids(text) to anon,authenticated;
