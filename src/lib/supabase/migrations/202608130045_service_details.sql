create table if not exists public.service_details (
  establishment_id uuid primary key references public.establishments(id) on delete cascade,
  service_category text,
  coverage_area text,
  service_mode text not null default 'at_home' check (service_mode in ('at_home','on_site','both','remote')),
  price_label text,
  years_experience integer check (years_experience is null or (years_experience >= 0 and years_experience <= 80)),
  specialties text[] not null default '{}',
  features text[] not null default '{}',
  emergency_service boolean not null default false,
  available_today boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.service_details enable row level security;
create policy "Public can read published service details" on public.service_details for select using (exists (select 1 from public.establishments e where e.id = establishment_id and e.status = 'published'));
create policy "Members can read service details" on public.service_details for select using (exists (select 1 from public.establishment_members m where m.establishment_id = service_details.establishment_id and m.user_id = auth.uid()));
create policy "Members can insert service details" on public.service_details for insert with check (exists (select 1 from public.establishment_members m where m.establishment_id = service_details.establishment_id and m.user_id = auth.uid()));
create policy "Members can update service details" on public.service_details for update using (exists (select 1 from public.establishment_members m where m.establishment_id = service_details.establishment_id and m.user_id = auth.uid()));
