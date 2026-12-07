alter table public.business_menu_files
  add column if not exists is_active boolean not null default true;
