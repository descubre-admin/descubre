/*
 * Los visitantes pueden ver las imágenes de publicaciones
 * que ya estén publicadas.
 *
 * Los propietarios también pueden ver las imágenes de
 * sus borradores.
 */
create policy "Public and members can read establishment images"
on public.establishment_images
for select
using (
  exists (
    select 1
    from public.establishments
    where establishments.id =
      establishment_images.establishment_id
      and establishments.status = 'published'
  )
  or
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      establishment_images.establishment_id
      and establishment_members.user_id =
        (select auth.uid())
  )
);

/*
 * Solamente los miembros del establecimiento pueden
 * registrar imágenes.
 */
create policy "Members can insert establishment images"
on public.establishment_images
for insert
to authenticated
with check (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      establishment_images.establishment_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);

/*
 * Solamente los miembros pueden modificar datos como
 * portada, texto alternativo u orden.
 */
create policy "Members can update establishment images"
on public.establishment_images
for update
to authenticated
using (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      establishment_images.establishment_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
)
with check (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      establishment_images.establishment_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);

create policy "Members can delete establishment images"
on public.establishment_images
for delete
to authenticated
using (
  exists (
    select 1
    from public.establishment_members
    where establishment_members.establishment_id =
      establishment_images.establishment_id
      and establishment_members.user_id =
        (select auth.uid())
      and establishment_members.role in (
        'owner',
        'manager'
      )
  )
);