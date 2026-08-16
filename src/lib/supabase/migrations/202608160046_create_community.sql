-- Descubre Community: ideas, voting, discussion, roadmap and product updates.

create table if not exists public.community_ideas (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 140),
  description text not null check (char_length(description) between 10 and 4000),
  category text not null default 'general' check (category in ('general','negocios','servicios','alojamientos','promociones','dashboard','otro')),
  status text not null default 'new' check (status in ('new','evaluating','planned','in_development','implemented','not_planned')),
  admin_response text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_votes (
  idea_id uuid not null references public.community_ideas(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (idea_id, user_id)
);

create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.community_ideas(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  is_official boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_updates (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete restrict,
  title text not null check (char_length(title) between 5 and 140),
  body text not null check (char_length(body) between 10 and 5000),
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists community_ideas_status_created_idx on public.community_ideas(status, created_at desc);
create index if not exists community_votes_idea_idx on public.community_votes(idea_id);
create index if not exists community_comments_idea_created_idx on public.community_comments(idea_id, created_at asc);
create index if not exists product_updates_published_idx on public.product_updates(published_at desc);

alter table public.community_ideas enable row level security;
alter table public.community_votes enable row level security;
alter table public.community_comments enable row level security;
alter table public.product_updates enable row level security;

create or replace function public.is_active_descubre_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.account_status = 'active'
  );
$$;

create or replace function public.is_descubre_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin' and p.account_status = 'active'
  );
$$;

revoke all on function public.is_active_descubre_user() from public;
revoke all on function public.is_descubre_admin() from public;
grant execute on function public.is_active_descubre_user() to authenticated;
grant execute on function public.is_descubre_admin() to authenticated;

-- Ideas
create policy "Active users can read community ideas" on public.community_ideas
for select to authenticated using (public.is_active_descubre_user());

create policy "Active users can create community ideas" on public.community_ideas
for insert to authenticated with check (
  public.is_active_descubre_user() and author_id = auth.uid() and status = 'new' and admin_response is null
);

create policy "Authors can update their new ideas" on public.community_ideas
for update to authenticated
using (author_id = auth.uid() and status = 'new' and public.is_active_descubre_user())
with check (author_id = auth.uid() and status = 'new' and admin_response is null and public.is_active_descubre_user());

create policy "Admins can manage community ideas" on public.community_ideas
for all to authenticated using (public.is_descubre_admin()) with check (public.is_descubre_admin());

-- Votes
create policy "Active users can read community votes" on public.community_votes
for select to authenticated using (public.is_active_descubre_user());

create policy "Active users can vote" on public.community_votes
for insert to authenticated with check (public.is_active_descubre_user() and user_id = auth.uid());

create policy "Users can remove their vote" on public.community_votes
for delete to authenticated using (public.is_active_descubre_user() and user_id = auth.uid());

-- Comments
create policy "Active users can read comments" on public.community_comments
for select to authenticated using (public.is_active_descubre_user());

create policy "Active users can comment" on public.community_comments
for insert to authenticated with check (
  public.is_active_descubre_user() and author_id = auth.uid() and is_official = false
);

create policy "Authors can delete own comments" on public.community_comments
for delete to authenticated using (public.is_active_descubre_user() and author_id = auth.uid() and is_official = false);

create policy "Admins can manage comments" on public.community_comments
for all to authenticated using (public.is_descubre_admin()) with check (public.is_descubre_admin());

-- Updates
create policy "Active users can read product updates" on public.product_updates
for select to authenticated using (public.is_active_descubre_user());

create policy "Admins can manage product updates" on public.product_updates
for all to authenticated using (public.is_descubre_admin()) with check (public.is_descubre_admin());

-- Keep timestamps current using the project's existing helper.
do $$ begin
  if not exists (select 1 from pg_trigger where tgname = 'community_ideas_set_updated_at') then
    create trigger community_ideas_set_updated_at before update on public.community_ideas
    for each row execute function public.set_updated_at();
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'community_comments_set_updated_at') then
    create trigger community_comments_set_updated_at before update on public.community_comments
    for each row execute function public.set_updated_at();
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'product_updates_set_updated_at') then
    create trigger product_updates_set_updated_at before update on public.product_updates
    for each row execute function public.set_updated_at();
  end if;
end $$;

-- Read models expose only the minimum profile information needed by the community UI.
create or replace function public.list_community_ideas()
returns table (
  id uuid,
  author_id uuid,
  author_name text,
  title text,
  description text,
  category text,
  status text,
  admin_response text,
  created_at timestamptz,
  vote_count bigint,
  comment_count bigint,
  has_voted boolean
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_active_descubre_user() then raise exception 'ACTIVE_ACCOUNT_REQUIRED'; end if;
  return query
  select i.id, i.author_id,
    trim(concat_ws(' ', p.first_name, p.last_name)) as author_name,
    i.title, i.description, i.category, i.status, i.admin_response, i.created_at,
    (select count(*) from public.community_votes v where v.idea_id = i.id) as vote_count,
    (select count(*) from public.community_comments c where c.idea_id = i.id) as comment_count,
    exists(select 1 from public.community_votes mv where mv.idea_id = i.id and mv.user_id = auth.uid()) as has_voted
  from public.community_ideas i
  join public.profiles p on p.id = i.author_id
  order by 10 desc, i.created_at desc;
end;
$$;

create or replace function public.list_community_comments(target_idea_id uuid)
returns table (
  id uuid,
  idea_id uuid,
  author_id uuid,
  author_name text,
  body text,
  is_official boolean,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_active_descubre_user() then raise exception 'ACTIVE_ACCOUNT_REQUIRED'; end if;
  return query
  select c.id, c.idea_id, c.author_id,
    trim(concat_ws(' ', p.first_name, p.last_name)) as author_name,
    c.body, c.is_official, c.created_at
  from public.community_comments c
  join public.profiles p on p.id = c.author_id
  where c.idea_id = target_idea_id
  order by c.created_at asc;
end;
$$;

revoke all on function public.list_community_ideas() from public;
revoke all on function public.list_community_comments(uuid) from public;
grant execute on function public.list_community_ideas() to authenticated;
grant execute on function public.list_community_comments(uuid) to authenticated;
