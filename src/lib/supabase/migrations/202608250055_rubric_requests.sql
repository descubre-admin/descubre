create table if not exists public.establishment_rubric_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  requested_name text not null,
  normalized_name text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  admin_notes text null,
  reviewed_by uuid null references auth.users(id) on delete set null,
  reviewed_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists establishment_rubric_requests_status_idx
  on public.establishment_rubric_requests(status, created_at desc);

create unique index if not exists establishment_rubric_requests_pending_unique_idx
  on public.establishment_rubric_requests(user_id, category_id, normalized_name)
  where status = 'pending';

alter table public.establishment_rubric_requests enable row level security;

drop trigger if exists establishment_rubric_requests_set_updated_at
on public.establishment_rubric_requests;

create trigger establishment_rubric_requests_set_updated_at
before update on public.establishment_rubric_requests
for each row execute function public.set_updated_at();

create policy "Users can read own rubric requests"
on public.establishment_rubric_requests
for select to authenticated
using (user_id = auth.uid());

create policy "Users can create own rubric requests"
on public.establishment_rubric_requests
for insert to authenticated
with check (user_id = auth.uid() and status = 'pending');

create policy "Admins can read all rubric requests"
on public.establishment_rubric_requests
for select to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);

create policy "Admins can update rubric requests"
on public.establishment_rubric_requests
for update to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);
