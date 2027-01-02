-- Promociones que se repiten: días de la semana (0 = domingo) y horario, en hora argentina.
-- Sin días ni horario, la promoción vale siempre entre sus fechas, como hasta ahora.
-- Si «hasta» es menor que «desde», el horario pasa la medianoche.
alter table public.promotions
  add column weekdays smallint[] not null default '{}',
  add column daily_from time,
  add column daily_until time,
  add constraint promotions_weekdays_valid check (
    cardinality(weekdays) <= 7 and weekdays <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]
  ),
  add constraint promotions_daily_hours_valid check (
    (daily_from is null and daily_until is null)
    or (daily_from is not null and daily_until is not null and daily_from <> daily_until)
  );

notify pgrst, 'reload schema';
