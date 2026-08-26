import Link from "next/link";
import { ArrowLeft, CalendarDays, Trash2 } from "lucide-react";
import { notFound, redirect } from "next/navigation";

import {
  createAccommodationUnitBlockedPeriod,
  deleteAccommodationUnitBlockedPeriod,
} from "@/actions/accommodationUnitBlockedPeriodActions";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ id: string; unitId: string }> };

type Period = { id: string; start_date: string; end_date: string; note: string | null };

export default async function AccommodationUnitCalendarPage({ params }: Props) {
  const { id, unitId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("establishment_members")
    .select("role")
    .eq("establishment_id", id)
    .eq("user_id", user.id)
    .in("role", ["owner", "manager"])
    .maybeSingle<{ role: string }>();
  if (!membership) notFound();

  const { data: unit } = await supabase
    .from("accommodation_units")
    .select("id, name, establishment_id")
    .eq("id", unitId)
    .eq("establishment_id", id)
    .maybeSingle<{ id: string; name: string; establishment_id: string }>();
  if (!unit) notFound();

  const { data: periods, error } = await supabase
    .from("accommodation_unit_blocked_periods")
    .select("id, start_date, end_date, note")
    .eq("unit_id", unitId)
    .order("start_date", { ascending: true })
    .returns<Period[]>();
  if (error) throw new Error(`Could not load unit availability: ${error.message}`);

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href={`/dashboard/establishments/${id}/units`} className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Volver a unidades
      </Link>

      <header className="mt-7">
        <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-primary"><CalendarDays className="size-4" /> Disponibilidad</div>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Calendario de {unit.name}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Bloqueá únicamente las fechas en las que esta unidad no estará disponible. El visitante verá el resto como disponible.</p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-3xl border bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-xl font-bold">Fechas no disponibles</h2>
          <div className="mt-5 space-y-3">
            {(periods ?? []).length ? (periods ?? []).map((period) => (
              <div key={period.id} className="flex items-center justify-between gap-4 rounded-2xl border px-4 py-3">
                <div><p className="font-bold">{period.start_date} → {period.end_date}</p>{period.note ? <p className="mt-1 text-sm text-muted-foreground">{period.note}</p> : null}</div>
                <form action={deleteAccommodationUnitBlockedPeriod}>
                  <input type="hidden" name="establishmentId" value={id} /><input type="hidden" name="unitId" value={unitId} /><input type="hidden" name="periodId" value={period.id} />
                  <button type="submit" className="inline-flex size-10 items-center justify-center rounded-xl border text-red-600 hover:bg-red-50" aria-label="Eliminar bloqueo"><Trash2 className="size-4" /></button>
                </form>
              </div>
            )) : <p className="rounded-2xl bg-muted/40 p-5 text-sm text-muted-foreground">No hay fechas bloqueadas. Actualmente el calendario público muestra las fechas futuras como disponibles.</p>}
          </div>
        </div>

        <aside className="rounded-3xl border bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-xl font-bold">Bloquear fechas</h2>
          <form action={createAccommodationUnitBlockedPeriod} className="mt-5 space-y-4">
            <input type="hidden" name="establishmentId" value={id} /><input type="hidden" name="unitId" value={unitId} />
            <div><label className="text-sm font-semibold">Desde</label><input required type="date" name="startDate" className="mt-2 w-full rounded-2xl border px-4 py-3" /></div>
            <div><label className="text-sm font-semibold">Hasta</label><input required type="date" name="endDate" className="mt-2 w-full rounded-2xl border px-4 py-3" /></div>
            <div><label className="text-sm font-semibold">Nota opcional</label><textarea name="note" maxLength={300} rows={3} className="mt-2 w-full rounded-2xl border px-4 py-3" placeholder="Ej: Reserva confirmada" /></div>
            <button className="w-full rounded-2xl bg-primary px-5 py-3 font-bold text-primary-foreground">Bloquear período</button>
          </form>
        </aside>
      </div>
    </section>
  );
}
