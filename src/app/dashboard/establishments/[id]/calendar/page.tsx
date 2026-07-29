import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Info,
} from "lucide-react";
import {
  notFound,
  redirect,
} from "next/navigation";

import { BlockedPeriodForm } from "@/components/calendar/BlockedPeriodForm";
import { BlockedPeriodList } from "@/components/calendar/BlockedPeriodList";
import { createClient } from "@/lib/supabase/server";
import { getAccommodationBlockedPeriods } from "@/services/accommodationBlockedPeriodService";
import { getEstablishmentForEdit } from "@/services/establishmentService";

type AccommodationCalendarPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AccommodationCalendarPage({
  params,
}: AccommodationCalendarPageProps) {
  const { id } = await params;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const establishment =
    await getEstablishmentForEdit(id);

  if (
    !establishment ||
    !establishment.accommodation
  ) {
    notFound();
  }

  /*
   * Actualmente accommodations.establishment_id
   * funciona como identificador del alojamiento.
   */
  const accommodationId =
    establishment.id;

  const blockedPeriods =
    await getAccommodationBlockedPeriods(
      accommodationId,
    );

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="sticky top-0 z-20 -mx-4 border-b border-border/80 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <Link
            href={`/dashboard/establishments/${establishment.id}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft
              aria-hidden
              className="size-4"
            />

            Volver
          </Link>

          <p className="text-sm font-semibold text-foreground">
            Calendario
          </p>
        </div>
      </div>

      <header className="mt-8 max-w-3xl">
        <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          <CalendarDays
            aria-hidden
            className="size-4"
          />

          Disponibilidad
        </div>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Calendario de{" "}
          {establishment.name}
        </h1>

        <p className="mt-3 text-base leading-7 text-muted-foreground">
          Bloqueá las fechas en las que el
          alojamiento no estará disponible para
          recibir consultas o reservas.
        </p>
      </header>

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-primary/25 bg-secondary p-4 text-sm text-foreground">
        <Info
          aria-hidden
          className="mt-0.5 size-5 shrink-0"
        />

        <p className="leading-6">
          Las fechas bloqueadas se consideran no
          disponibles. Tanto el día de inicio como
          el día de finalización quedan incluidos
          dentro del bloqueo.
        </p>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.72fr)]">
        <div className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
          <div className="border-b border-border pb-5">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Fechas bloqueadas
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Revisá y administrá los períodos en
              los que el alojamiento no estará
              disponible.
            </p>
          </div>

          <div className="mt-6">
            <BlockedPeriodList
              accommodationId={
                accommodationId
              }
              periods={blockedPeriods}
            />
          </div>
        </div>

        <aside className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
          <div className="border-b border-border pb-5">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Agregar bloqueo
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Seleccioná un rango de fechas y
              agregá un motivo opcional.
            </p>
          </div>

          <div className="mt-6">
            <BlockedPeriodForm
                accommodationId={
                    accommodationId
                }
                blockedPeriods={
                    blockedPeriods
                }
                />
          </div>
        </aside>
      </div>
    </section>
  );
}