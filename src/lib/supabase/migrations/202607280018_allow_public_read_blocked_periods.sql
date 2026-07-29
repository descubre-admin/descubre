/*
 * Permite que los visitantes consulten únicamente las fechas
 * bloqueadas de alojamientos publicados.
 *
 * La consulta pública realizada desde la aplicación selecciona
 * solamente start_date y end_date.
 */

create policy "Anyone can read published accommodation blocked periods"
on public.accommodation_blocked_periods
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.establishments
    where establishments.id =
      accommodation_blocked_periods.accommodation_id
      and establishments.status = 'published'
  )
);