-- Permite horarios que terminan después de la medianoche.
-- Ejemplo: 20:00 a 02:00.
-- También usa 00:00 a 00:00 para representar un negocio abierto 24 horas.

alter table public.business_hour_periods
  drop constraint if exists business_hour_periods_valid_range;

update public.business_hour_periods
set closes_at = '00:00'::time
where opens_at = '00:00'::time
  and closes_at = '23:59'::time;
