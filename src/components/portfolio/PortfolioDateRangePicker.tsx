"use client";

import { useState } from "react";
import { CalendarDays, Check, RotateCcw, X } from "lucide-react";

import { AvailabilityCalendar } from "@/components/calendar/AvailabilityCalendar";

type PortfolioDateRangePickerProps = {
  startDate: string;
  endDate: string;
  onChange: (startDate: string, endDate: string) => void;
};

const shortDateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(value: string) {
  if (!value) return "";
  return shortDateFormatter.format(new Date(`${value}T00:00:00.000Z`));
}

export function PortfolioDateRangePicker({
  startDate,
  endDate,
  onChange,
}: PortfolioDateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(startDate);
  const [draftEnd, setDraftEnd] = useState(endDate);

  function openPicker() {
    setDraftStart(startDate);
    setDraftEnd(endDate);
    setOpen(true);
  }

  function handleDateSelect(date: string) {
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(date);
      setDraftEnd("");
      return;
    }

    if (date < draftStart) {
      setDraftStart(date);
      setDraftEnd("");
      return;
    }

    setDraftEnd(date);
  }

  function clearDraft() {
    setDraftStart("");
    setDraftEnd("");
  }

  function applySelection() {
    if (!draftStart || !draftEnd) return;
    onChange(draftStart, draftEnd);
    setOpen(false);
  }

  const summary =
    startDate && endDate
      ? `${formatDate(startDate)} → ${formatDate(endDate)}`
      : "Elegí entrada y salida";

  return (
    <>
      <button
        type="button"
        onClick={openPicker}
        className="flex min-h-[58px] w-full items-center gap-3 rounded-2xl border border-border bg-background px-3.5 py-2.5 text-left transition hover:border-primary/35 focus:outline-none focus:ring-4 focus:ring-primary/10"
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <CalendarDays className="size-4" />
        </div>

        <div className="min-w-0 flex-1">
          <span className="block text-[11px] font-extrabold uppercase tracking-[.08em] text-muted-foreground">
            Fechas
          </span>
          <span className="mt-0.5 block truncate text-sm font-bold text-foreground">
            {summary}
          </span>
        </div>
      </button>

      {open ? (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
          <button
            type="button"
            aria-label="Cerrar selector de fechas"
            className="absolute inset-0"
            onClick={() => setOpen(false)}
          />

          <div className="relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] border border-border bg-card p-3.5 shadow-2xl sm:max-h-[90vh] sm:rounded-[28px] sm:p-5">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-muted sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[.12em] text-primary">
                  Elegí tus fechas
                </p>
                <h2 className="mt-1 text-xl font-black text-foreground">
                  Entrada y salida
                </h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Tocá primero el día de entrada y después el de salida.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground"
                aria-label="Cerrar"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 sm:mt-5">
              <AvailabilityCalendar
                selectedStartDate={draftStart || undefined}
                selectedEndDate={draftEnd || undefined}
                onDateSelect={handleDateSelect}
                disablePastDates
                compactMobile
              />
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl bg-muted/35 p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[.08em] text-muted-foreground">
                  Entrada
                </p>
                <p className="mt-1 text-sm font-bold text-foreground">
                  {draftStart ? formatDate(draftStart) : "Sin elegir"}
                </p>
              </div>

              <div className="rounded-xl bg-muted/35 p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[.08em] text-muted-foreground">
                  Salida
                </p>
                <p className="mt-1 text-sm font-bold text-foreground">
                  {draftEnd ? formatDate(draftEnd) : "Sin elegir"}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={clearDraft}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-bold text-muted-foreground"
              >
                <RotateCcw className="size-4" />
                Limpiar
              </button>

              <button
                type="button"
                onClick={applySelection}
                disabled={!draftStart || !draftEnd}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Check className="size-4" />
                Usar estas fechas
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
