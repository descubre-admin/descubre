/*
 * Eliminación segura de establecimientos.
 *
 * Flujo esperado:
 *
 * 1. La aplicación llama a
 *    get_establishment_deletion_manifest().
 *
 * 2. El servidor elimina de Storage todos los archivos
 *    devueltos por el manifiesto.
 *
 * 3. La aplicación llama a delete_establishment()
 *    pasando el nombre exacto del establecimiento.
 *
 * 4. PostgreSQL elimina el establecimiento y todas las
 *    relaciones configuradas con ON DELETE CASCADE.
 */


/*
 * Devuelve el nombre del establecimiento y las rutas
 * de todos sus archivos.
 *
 * Solo el propietario puede ejecutar esta función.
 * Los managers no pueden eliminar establecimientos.
 */
create or replace function public.get_establishment_deletion_manifest(
  target_establishment_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user_id uuid;
  establishment_name text;
  establishment_storage_paths jsonb;
  promotion_storage_paths jsonb;
begin
  authenticated_user_id := auth.uid();

  if authenticated_user_id is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.establishment_members
    where establishment_id =
      target_establishment_id
      and user_id =
        authenticated_user_id
      and role = 'owner'
  ) then
    raise exception
      'Only the establishment owner can delete it';
  end if;

  select name
  into establishment_name
  from public.establishments
  where id = target_establishment_id;

  if establishment_name is null then
    raise exception 'Establishment not found';
  end if;

  select coalesce(
    jsonb_agg(
      establishment_images.storage_path
      order by
        establishment_images.display_order,
        establishment_images.created_at
    ),
    '[]'::jsonb
  )
  into establishment_storage_paths
  from public.establishment_images
  where establishment_images.establishment_id =
    target_establishment_id;

  select coalesce(
    jsonb_agg(
      promotion_images.storage_path
      order by promotion_images.created_at
    ),
    '[]'::jsonb
  )
  into promotion_storage_paths
  from public.promotion_images
  inner join public.promotions
    on promotions.id =
      promotion_images.promotion_id
  where promotions.establishment_id =
    target_establishment_id;

  return jsonb_build_object(
    'establishmentId',
    target_establishment_id,
    'establishmentName',
    establishment_name,
    'establishmentImagePaths',
    establishment_storage_paths,
    'promotionImagePaths',
    promotion_storage_paths
  );
end;
$$;


/*
 * Elimina definitivamente un establecimiento.
 *
 * Seguridad:
 *
 * - requiere autenticación;
 * - requiere rol owner;
 * - requiere escribir exactamente el nombre;
 * - bloquea el registro mientras se elimina;
 * - todas las relaciones dependientes se eliminan
 *   mediante ON DELETE CASCADE.
 */
create or replace function public.delete_establishment(
  target_establishment_id uuid,
  confirmation_name text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user_id uuid;
  establishment_name text;
begin
  authenticated_user_id := auth.uid();

  if authenticated_user_id is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.establishment_members
    where establishment_id =
      target_establishment_id
      and user_id =
        authenticated_user_id
      and role = 'owner'
  ) then
    raise exception
      'Only the establishment owner can delete it';
  end if;

  select name
  into establishment_name
  from public.establishments
  where id = target_establishment_id
  for update;

  if establishment_name is null then
    raise exception 'Establishment not found';
  end if;

  if confirmation_name is null
    or confirmation_name <> establishment_name
  then
    raise exception
      'The confirmation name does not match';
  end if;

  delete from public.establishments
  where id = target_establishment_id;

  if not found then
    raise exception
      'The establishment could not be deleted';
  end if;
end;
$$;


/*
 * Las funciones no deben quedar disponibles
 * públicamente.
 */
revoke all
on function public.get_establishment_deletion_manifest(
  uuid
)
from public;

revoke all
on function public.delete_establishment(
  uuid,
  text
)
from public;


/*
 * Solo usuarios autenticados pueden ejecutarlas.
 */
grant execute
on function public.get_establishment_deletion_manifest(
  uuid
)
to authenticated;

grant execute
on function public.delete_establishment(
  uuid,
  text
)
to authenticated;