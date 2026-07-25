create table public.establishment_images (
  id uuid primary key default gen_random_uuid(),

  establishment_id uuid not null
    references public.establishments(id)
    on delete cascade,

  storage_path text not null,

  alt_text text,

  display_order integer not null default 0
    check (display_order >= 0),

  is_cover boolean not null default false,

  created_at timestamptz not null default now(),

  unique (storage_path)
);

create index establishment_images_establishment_id_idx
  on public.establishment_images(establishment_id);

create index establishment_images_display_order_idx
  on public.establishment_images(
    establishment_id,
    display_order
  );

/*
 * Solo puede existir una portada por establecimiento.
 */
create unique index establishment_images_one_cover_idx
  on public.establishment_images(establishment_id)
  where is_cover = true;

alter table public.establishment_images
enable row level security;