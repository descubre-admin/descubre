drop policy if exists "Admins can read all establishment rubrics"
on public.establishment_rubrics;

create policy "Admins can read all establishment rubrics"
on public.establishment_rubrics
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  )
);

drop policy if exists "Admins can insert establishment rubrics"
on public.establishment_rubrics;

create policy "Admins can insert establishment rubrics"
on public.establishment_rubrics
for insert
to authenticated
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  )
);

drop policy if exists "Admins can update establishment rubrics"
on public.establishment_rubrics;

create policy "Admins can update establishment rubrics"
on public.establishment_rubrics
for update
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  )
);
