/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  ImageIcon,
  LockKeyhole,
  Plus,
} from "lucide-react";

import type { AccommodationBlockedPeriod } from "@/types/accommodationBlockedPeriod";
import type { ManagedEstablishment } from "@/types/managedEstablishment";

type AvailabilityAccommodation = {
  establishment: ManagedEstablishment;
  blockedPeriods: AccommodationBlockedPeriod[];
};

type AvailabilitySectionProps = {
  accommodations: AvailabilityAccommodation[];
};

const ARGENTINA_TIME_ZONE = "America/Argentina/Buenos_Aires";

export function AvailabilitySection({
  accommodations,
}: AvailabilitySectionProps) {
  const today = getTodayDateKey();
  const upcomingPeriods = accommodations
    .flatMap(({ establishment, blockedPeriods }) =>
      blockedPeriods
        .filter((period) => period.endDate >= today)
        .map((period) => ({ establishment, period })),
    )
    .sort((a, b) =>
      a.period.startDate.localeCompare(b.period.startDate),
    )
    .slice(0, 6);

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#127D8B]">
              Alojamientos
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45] sm:text-4xl">
              Disponibilidad
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
              Consultá el estado actual y administrá las fechas bloqueadas de todos tus alojamientos.
            </p>
          </div>

          {accommodations.length > 0 ? (
            <Link
              href="#alojamientos"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#127D8B] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F6975]"
            >
              <CalendarDays className="size-4" aria-hidden />
              Bloquear fechas
            </Link>
          ) : null}
        </header>

        {accommodations.length === 0 ? (
          <EmptyAvailability />
        ) : (
          <>
            <section id="alojamientos" className="mt-8 scroll-mt-24">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0D2B45]">
                    Estado actual
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Disponibilidad de hoy, {formatLongDate(today)}.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {accommodations.map(({ establishment, blockedPeriods }) => {
                  const currentPeriod = blockedPeriods.find(
                    (period) =>
                      period.startDate <= today && period.endDate >= today,
                  );

                  return (
                    <AccommodationAvailabilityCard
                      key={establishment.id}
                      establishment={establishment}
                      currentPeriod={currentPeriod}
                    />
                  );
                })}
              </div>
            </section>

            <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6">
                <div>
                  <h2 className="text-xl font-bold text-[#0D2B45]">
                    Próximos bloqueos
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Fechas que ya no se mostrarán como disponibles públicamente.
                  </p>
                </div>
              </div>

              {upcomingPeriods.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {upcomingPeriods.map(({ establishment, period }) => (
                    <Link
                      key={period.id}
                      href={`/dashboard/establishments/${establishment.id}/calendar`}
                      className="group grid gap-4 px-5 py-4 transition hover:bg-slate-50 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] sm:items-center sm:px-6"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <EstablishmentThumbnail establishment={establishment} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#0D2B45]">
                            {establishment.name}
                          </p>
                          <p className="mt-0.5 truncate text-sm text-slate-500">
                            {period.note || "Bloqueo de disponibilidad"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <CalendarDays className="size-4 text-[#127D8B]" aria-hidden />
                        <span>
                          {formatShortDate(period.startDate)} – {formatShortDate(period.endDate)}
                        </span>
                      </div>

                      <ArrowRight className="hidden size-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-[#127D8B] sm:block" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="px-6 py-12 text-center">
                  <CheckCircle2 className="mx-auto size-10 text-emerald-500" aria-hidden />
                  <p className="mt-3 font-semibold text-[#0D2B45]">
                    No hay próximos bloqueos
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Todos tus alojamientos están disponibles en las fechas futuras.
                  </p>
                </div>
              )}
            </section>

            <section className="mt-6">
              <div>
                <h2 className="text-xl font-bold text-[#0D2B45]">
                  Próximos 7 días
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Una vista rápida sin tener que abrir cada calendario.
                </p>
              </div>

              <div className="mt-4 grid gap-4 xl:grid-cols-3">
                {accommodations.map(({ establishment, blockedPeriods }) => (
                  <WeekAvailabilityCard
                    key={establishment.id}
                    establishment={establishment}
                    blockedPeriods={blockedPeriods}
                    today={today}
                  />
                ))}
              </div>
            </section>

            <section className="mt-6 flex flex-col gap-4 rounded-3xl border border-[#127D8B]/15 bg-[#EAF7F7] p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#127D8B] shadow-sm">
                  <CalendarDays className="size-6" aria-hidden />
                </span>
                <div>
                  <h2 className="font-bold text-[#0D2B45]">Todo en un lugar</h2>
                  <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
                    Desde acá ves el estado general. Para modificar fechas, entrá al calendario del alojamiento correspondiente.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function AccommodationAvailabilityCard({
  establishment,
  currentPeriod,
}: {
  establishment: ManagedEstablishment;
  currentPeriod?: AccommodationBlockedPeriod;
}) {
  const isBlocked = Boolean(currentPeriod);

  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <EstablishmentThumbnail establishment={establishment} large />

        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-bold text-[#0D2B45]">
            {establishment.name}
          </p>
          <p className="mt-1 truncate text-sm text-slate-500">
            {establishment.cityName}
          </p>

          <span
            className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              isBlocked
                ? "bg-red-50 text-red-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {isBlocked ? (
              <LockKeyhole className="size-3.5" aria-hidden />
            ) : (
              <CheckCircle2 className="size-3.5" aria-hidden />
            )}
            {isBlocked ? "Bloqueado hoy" : "Disponible hoy"}
          </span>
        </div>
      </div>

      {currentPeriod ? (
        <div className="mt-4 rounded-2xl bg-red-50/70 px-4 py-3 text-sm text-red-800">
          <p className="font-semibold">
            Hasta {formatLongDate(currentPeriod.endDate)}
          </p>
          {currentPeriod.note ? (
            <p className="mt-1 text-red-700/80">{currentPeriod.note}</p>
          ) : null}
        </div>
      ) : null}

      <Link
        href={`/dashboard/establishments/${establishment.id}/calendar`}
        className="mt-5 flex h-11 items-center justify-between rounded-xl border border-slate-200 px-4 text-sm font-semibold text-[#0D2B45] transition hover:border-[#127D8B]/40 hover:bg-slate-50 hover:text-[#127D8B]"
      >
        <span className="flex items-center gap-2">
          <CalendarDays className="size-4" aria-hidden />
          Ver calendario
        </span>
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </article>
  );
}

function WeekAvailabilityCard({
  establishment,
  blockedPeriods,
  today,
}: {
  establishment: ManagedEstablishment;
  blockedPeriods: AccommodationBlockedPeriod[];
  today: string;
}) {
  const dates = Array.from({ length: 7 }, (_, index) => addDays(today, index));

  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <EstablishmentThumbnail establishment={establishment} />
        <div className="min-w-0">
          <p className="truncate font-bold text-[#0D2B45]">{establishment.name}</p>
          <p className="mt-0.5 text-xs text-slate-500">Próxima semana</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-1.5">
        {dates.map((date) => {
          const isBlocked = blockedPeriods.some(
            (period) => period.startDate <= date && period.endDate >= date,
          );

          return (
            <div key={date} className="text-center">
              <p className="text-[11px] font-semibold uppercase text-slate-400">
                {formatWeekday(date)}
              </p>
              <div
                className={`mt-1 flex aspect-square items-center justify-center rounded-lg text-xs font-bold ${
                  isBlocked
                    ? "bg-red-100 text-red-700"
                    : "bg-emerald-50 text-emerald-700"
                }`}
                title={isBlocked ? "Bloqueado" : "Disponible"}
              >
                {Number(date.slice(-2))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-emerald-300" /> Disponible
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-red-300" /> Bloqueado
        </span>
      </div>
    </article>
  );
}

function EstablishmentThumbnail({
  establishment,
  large = false,
}: {
  establishment: ManagedEstablishment;
  large?: boolean;
}) {
  const sizeClass = large ? "size-20" : "size-12";

  return (
    <div className={`${sizeClass} shrink-0 overflow-hidden rounded-2xl bg-slate-100`}>
      {establishment.coverImageUrl ? (
        <img
          src={establishment.coverImageUrl}
          alt={establishment.coverImageAlt ?? `Foto de ${establishment.name}`}
          className="size-full object-cover"
        />
      ) : (
        <div className="flex size-full items-center justify-center text-slate-400">
          <ImageIcon className={large ? "size-7" : "size-5"} aria-hidden />
        </div>
      )}
    </div>
  );
}

function EmptyAvailability() {
  return (
    <section className="mt-8 flex min-h-[430px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 text-center shadow-sm">
      <span className="flex size-16 items-center justify-center rounded-3xl bg-violet-50 text-violet-600">
        <BedDouble className="size-8" aria-hidden />
      </span>
      <h2 className="mt-5 text-2xl font-bold text-[#0D2B45]">
        Todavía no tenés alojamientos
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
        Cuando crees tu primer alojamiento, vas a poder administrar su disponibilidad desde esta pantalla.
      </p>
      <Link
        href="/dashboard/establishments/new?category=accommodations"
        className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[#127D8B] px-5 text-sm font-semibold text-white transition hover:bg-[#0F6975]"
      >
        <Plus className="size-4" aria-hidden />
        Crear alojamiento
      </Link>
    </section>
  );
}

function getTodayDateKey(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: ARGENTINA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey: string): Date {
  return new Date(`${dateKey}T12:00:00Z`);
}

function addDays(dateKey: string, amount: number): string {
  const date = parseDateKey(dateKey);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function formatLongDate(dateKey: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseDateKey(dateKey));
}

function formatShortDate(dateKey: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseDateKey(dateKey));
}

function formatWeekday(dateKey: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    weekday: "narrow",
    timeZone: "UTC",
  }).format(parseDateKey(dateKey));
}
