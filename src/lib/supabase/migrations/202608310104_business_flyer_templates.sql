alter table public.business_flyers
add column if not exists template_key text not null default 'classic'
check (template_key in ('classic','offers','minimal'));
