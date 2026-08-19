create table if not exists public.business_whatsapp_settings (
  establishment_id uuid primary key references public.establishments(id) on delete cascade,
  option_1_label text not null default 'Quiero pedirlo',
  option_1_message text not null default 'Hola 👋 Vi "{producto}" de {negocio} en Descubre Reta y quisiera pedirlo. ¿Está disponible?',
  option_2_label text not null default 'Quiero consultar',
  option_2_message text not null default 'Hola 👋 Vi "{producto}" de {negocio} en Descubre Reta y quería hacer una consulta sobre este producto o servicio.',
  option_3_label text not null default 'Envío o retiro',
  option_3_message text not null default 'Hola 👋 Vi "{producto}" de {negocio} en Descubre Reta. Quisiera saber si hacen envío o si puedo retirar por el local.',
  updated_at timestamptz not null default now(),
  constraint business_whatsapp_option_1_label_length check (char_length(option_1_label) between 1 and 50),
  constraint business_whatsapp_option_2_label_length check (char_length(option_2_label) between 1 and 50),
  constraint business_whatsapp_option_3_label_length check (char_length(option_3_label) between 1 and 50),
  constraint business_whatsapp_option_1_message_length check (char_length(option_1_message) between 1 and 500),
  constraint business_whatsapp_option_2_message_length check (char_length(option_2_message) between 1 and 500),
  constraint business_whatsapp_option_3_message_length check (char_length(option_3_message) between 1 and 500)
);

alter table public.business_whatsapp_settings enable row level security;

drop policy if exists "Public and members can read business WhatsApp settings" on public.business_whatsapp_settings;
create policy "Public and members can read business WhatsApp settings"
on public.business_whatsapp_settings
for select
to anon, authenticated
using (
  exists (
    select 1 from public.establishments
    where establishments.id = business_whatsapp_settings.establishment_id
      and establishments.status = 'published'
  )
  or exists (
    select 1 from public.establishment_members
    where establishment_members.establishment_id = business_whatsapp_settings.establishment_id
      and establishment_members.user_id = auth.uid()
      and establishment_members.role in ('owner', 'manager')
  )
);

drop policy if exists "Members can insert business WhatsApp settings" on public.business_whatsapp_settings;
create policy "Members can insert business WhatsApp settings"
on public.business_whatsapp_settings
for insert
to authenticated
with check (
  exists (
    select 1 from public.establishment_members
    where establishment_members.establishment_id = business_whatsapp_settings.establishment_id
      and establishment_members.user_id = auth.uid()
      and establishment_members.role in ('owner', 'manager')
  )
);

drop policy if exists "Members can update business WhatsApp settings" on public.business_whatsapp_settings;
create policy "Members can update business WhatsApp settings"
on public.business_whatsapp_settings
for update
to authenticated
using (
  exists (
    select 1 from public.establishment_members
    where establishment_members.establishment_id = business_whatsapp_settings.establishment_id
      and establishment_members.user_id = auth.uid()
      and establishment_members.role in ('owner', 'manager')
  )
)
with check (
  exists (
    select 1 from public.establishment_members
    where establishment_members.establishment_id = business_whatsapp_settings.establishment_id
      and establishment_members.user_id = auth.uid()
      and establishment_members.role in ('owner', 'manager')
  )
);
