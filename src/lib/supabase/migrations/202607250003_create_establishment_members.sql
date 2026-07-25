-- Users who can manage each establishment.
create table public.establishment_members (
  establishment_id uuid not null
    references public.establishments(id)
    on delete cascade,

  user_id uuid not null
    references public.profiles(id)
    on delete cascade,

  role text not null default 'owner'
    check (
      role in (
        'owner',
        'manager'
      )
    ),

  created_at timestamptz not null default now(),

  primary key (
    establishment_id,
    user_id
  )
);

create index establishment_members_user_id_idx
  on public.establishment_members(user_id);

alter table public.establishment_members
enable row level security;

-- A user can see only their own memberships.
create policy "Users can read their establishment memberships"
on public.establishment_members
for select
to authenticated
using (
  user_id = (select auth.uid())
);

-- Owners can also read unpublished establishments they manage.
create policy "Members can read their establishments"
on public.establishments
for select
to authenticated
using (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      establishments.id
      and establishment_members.user_id =
        (select auth.uid())
  )
);

-- Owners can read accommodation data belonging to their establishments.
create policy "Members can read their accommodation data"
on public.accommodations
for select
to authenticated
using (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      accommodations.establishment_id
      and establishment_members.user_id =
        (select auth.uid())
  )
);