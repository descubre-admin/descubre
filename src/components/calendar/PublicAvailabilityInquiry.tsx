"use client";

import { useMemo, useState } from "react";
import {
  CalendarCheck2,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Users,
} from "lucide-react";

import { AvailabilityCalendar } from "@/components/calendar/AvailabilityCalendar";

type CalendarBlockedPeriod = {
  startDate: string;
  endDate: string;
};

type PublicAvailabilityInquiryProps = {
  establishmentName: string;
  whatsapp: string | null;
  maximumGuests: number;
  minimumNights?: number;
  blockedPeriods?: CalendarBlockedPeriod[];
};

const shortDateFormatter =
  new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });

const longDateFormatter =
  new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

function parseDateKey(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

function formatShortDate(date: string): string {
  return shortDateFormatter.format(
    parseDateKey(date),
  );
}

function formatLongDate(date: string): string {
  return longDateFormatter.format(
    parseDateKey(date),
  );
}

function getDifferenceInDays(
  startDate: string,
  endDate: string,
): number {
  const startTime =
    parseDateKey(startDate).getTime();

  const endTime =
    parseDateKey(endDate).getTime();

  return Math.round(
    (endTime - startTime) /
      (1000 * 60 * 60 * 24),
  );
}

function isDateInsidePeriod(
  date: string,
  period: CalendarBlockedPeriod,
): boolean {
  return (
    date >= period.startDate &&
    date <= period.endDate
  );
}

function rangeContainsBlockedDate(
  startDate: string,
  endDate: string,
  blockedPeriods: CalendarBlockedPeriod[],
): boolean {
  const currentDate =
    parseDateKey(startDate);

  const lastDate =
    parseDateKey(endDate);

  while (
    currentDate.getTime() <=
    lastDate.getTime()
  ) {
    const dateKey =
      currentDate
        .toISOString()
        .slice(0, 10);

    const blocked =
      blockedPeriods.some((period) =>
        isDateInsidePeriod(
          dateKey,
          period,
        ),
      );

    if (blocked) {
      return true;
    }

    currentDate.setUTCDate(
      currentDate.getUTCDate() + 1,
    );
  }

  return false;
}

function normalizeWhatsapp(
  whatsapp: string,
): string {
  return whatsapp.replace(/\D/g, "");
}

export function PublicAvailabilityInquiry({
  establishmentName,
  whatsapp,
  maximumGuests,
  minimumNights = 1,
  blockedPeriods = [],
}: PublicAvailabilityInquiryProps) {
  const [startDate, setStartDate] =
    useState<string>();

  const [endDate, setEndDate] =
    useState<string>();

  const [guests, setGuests] =
    useState(1);

  const [selectionError, setSelectionError] =
    useState<string>();

  const numberOfNights = useMemo(() => {
    if (!startDate || !endDate) {
      return 0;
    }

    return getDifferenceInDays(
      startDate,
      endDate,
    );
  }, [startDate, endDate]);

  const whatsappHref = useMemo(() => {
    if (
      !whatsapp ||
      !startDate ||
      !endDate ||
      numberOfNights < minimumNights
    ) {
      return null;
    }

    const phoneNumber =
      normalizeWhatsapp(whatsapp);

    if (!phoneNumber) {
      return null;
    }

    const guestLabel =
      guests === 1
        ? "1 huésped"
        : `${guests} huéspedes`;

    const nightLabel =
      numberOfNights === 1
        ? "1 noche"
        : `${numberOfNights} noches`;

    const message = encodeURIComponent(
      [
        `Hola, vi ${establishmentName} en Descubre.`,
        "",
        `Me gustaría consultar disponibilidad desde el ${formatShortDate(
          startDate,
        )} hasta el ${formatShortDate(
          endDate,
        )}.`,
        "",
        `Seríamos ${guestLabel} y la estadía sería de ${nightLabel}.`,
        "",
        "¿Podrían confirmarme disponibilidad, precio final y condiciones?",
      ].join("\n"),
    );

    return `https://wa.me/${phoneNumber}?text=${message}`;
  }, [
    endDate,
    establishmentName,
    guests,
    minimumNights,
    numberOfNights,
    startDate,
    whatsapp,
  ]);

  function handleDateSelect(
    date: string,
  ): void {
    setSelectionError(undefined);

    if (
      !startDate ||
      (startDate && endDate)
    ) {
      setStartDate(date);
      setEndDate(undefined);
      return;
    }

    if (date <= startDate) {
      setStartDate(date);
      setEndDate(undefined);
      return;
    }

    if (
      rangeContainsBlockedDate(
        startDate,
        date,
        blockedPeriods,
      )
    ) {
      setSelectionError(
        "El rango seleccionado incluye una fecha no disponible. Elegí otra fecha de salida.",
      );
      return;
    }

    const nights =
      getDifferenceInDays(
        startDate,
        date,
      );

    if (nights < minimumNights) {
      setSelectionError(
        `La estadía mínima es de ${minimumNights} ${
          minimumNights === 1
            ? "noche"
            : "noches"
        }.`,
      );
      return;
    }

    setEndDate(date);
  }

  function clearSelection(): void {
    setStartDate(undefined);
    setEndDate(undefined);
    setSelectionError(undefined);
  }

  function decreaseGuests(): void {
    setGuests((currentGuests) =>
      Math.max(1, currentGuests - 1),
    );
  }

  function increaseGuests(): void {
    setGuests((currentGuests) =>
      Math.min(
        Math.max(1, maximumGuests),
        currentGuests + 1,
      ),
    );
  }

  return (
    <div className="space-y-6">
      <AvailabilityCalendar
        blockedPeriods={blockedPeriods}
        selectedStartDate={startDate}
        selectedEndDate={endDate}
        onDateSelect={handleDateSelect}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Llegada
          </p>

          <p className="mt-2 text-sm font-semibold capitalize text-slate-900">
            {startDate
              ? formatLongDate(startDate)
              : "Seleccioná una fecha"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Salida
          </p>

          <p className="mt-2 text-sm font-semibold capitalize text-slate-900">
            {endDate
              ? formatLongDate(endDate)
              : startDate
                ? "Seleccioná la salida"
                : "Primero elegí la llegada"}
          </p>
        </div>
      </div>

      {startDate && endDate && (
        <div className="flex items-center gap-3 rounded-2xl bg-sky-50 p-4 text-sky-900">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white">
            <CalendarCheck2
              className="size-5"
              aria-hidden="true"
            />
          </span>

          <div>
            <p className="font-bold">
              {numberOfNights}{" "}
              {numberOfNights === 1
                ? "noche"
                : "noches"}
            </p>

            <p className="text-sm text-sky-700">
              Del {formatShortDate(startDate)} al{" "}
              {formatShortDate(endDate)}
            </p>
          </div>
        </div>
      )}

      {selectionError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {selectionError}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Users
              className="size-5"
              aria-hidden="true"
            />
          </span>

          <div className="min-w-0 flex-1">
            <p className="font-bold text-slate-900">
              Huéspedes
            </p>

            <p className="text-sm text-slate-500">
              Máximo {maximumGuests}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={decreaseGuests}
              disabled={guests <= 1}
              aria-label="Quitar un huésped"
              className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus
                className="size-4"
                aria-hidden="true"
              />
            </button>

            <span className="min-w-6 text-center text-lg font-bold text-slate-950">
              {guests}
            </span>

            <button
              type="button"
              onClick={increaseGuests}
              disabled={
                guests >= maximumGuests
              }
              aria-label="Agregar un huésped"
              className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus
                className="size-4"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={clearSelection}
          disabled={
            !startDate &&
            !endDate
          }
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 px-5 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
        >
          <RotateCcw
            className="size-4"
            aria-hidden="true"
          />

          Limpiar fechas
        </button>

        {whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-center font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <MessageCircle
              className="size-5"
              aria-hidden="true"
            />

            Consultar fechas por WhatsApp
          </a>
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex min-h-12 flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-2xl bg-slate-200 px-5 text-center font-bold text-slate-500"
          >
            <MessageCircle
              className="size-5"
              aria-hidden="true"
            />

            {!whatsapp
              ? "WhatsApp no disponible"
              : "Seleccioná llegada y salida"}
          </button>
        )}
      </div>
    </div>
  );
}