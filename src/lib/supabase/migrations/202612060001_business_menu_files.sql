create table public.business_menu_files (
  establishment_id uuid primary key references public.establishments(id) on delete cascade,
  paths text[] not null check (cardinality(paths) between 1 and 10)
);

alter table public.business_menu_files enable row level security;
revoke all on public.business_menu_files from anon, authenticated;
grant select, insert, update, delete on public.business_menu_files to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('business-menu-files', 'business-menu-files', true, 4194304,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
