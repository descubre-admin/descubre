"use client";

import { useActionState } from "react";
import {
  CalendarX2,
  CheckCircle2,
  LoaderCircle,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { useFormStatus } from "react-dom";

import {
  deleteAccommodationBlockedPeriodAction,
  type AccommodationBlockedPeriodActionState,
} from "@/actions/accommodationBlockedPeriodActions";
import type { AccommodationBlockedPeriod } from "@/types/accommodationBlockedPeriod";

type BlockedPeriodListProps = {
  accommodationId: string;
  periods: AccommodationBlockedPeriod[];
};

type DeleteBlockedPeriodFormProps = {
  accommodationId: string;
  period: AccommodationBlockedPeriod;
};

const initialState: AccommodationBlockedPeriodActionState = {
  success: false,
  message: null,
  error: null,
};

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(date: string): string {
  return dateFormatter.format(
    new Date(`${date}T00:00:00.000Z`),
  );
}

function getBlockedNightCount(
  startDate: string,
  endDate: string,
): number {
  const start = new Date(
    `${startDate}T00:00:00.000Z`,
  );

  const end = new Date(
    `${endDate}T00:00:00.000Z`,
  );

  const millisecondsPerDay =
    1000 * 60 * 60 * 24;

  return (
    Math.round(
      (end.getTime() - start.getTime()) /
        millisecondsPerDay,
    ) + 1
  );
}

function getBlockedDaysLabel(
  startDate: string,
  endDate: string,
): string {
  const blockedDays = getBlockedNightCount(
    startDate,
    endDate,
  );

  return blockedDays === 1
    ? "1 día bloqueado"
    : `${blockedDays} días bloqueados`;
}

function DeleteButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
    >
      {pending ? (
        <LoaderCircle
          aria-hidden="true"
          className="size-4 animate-spin"
        />
      ) : (
        <Trash2
          aria-hidden="true"
          className="size-4"
        />
      )}

      {pending
        ? "Eliminando..."
        : "Eliminar bloqueo"}
    </button>
  );
}

function DeleteBlockedPeriodForm({
  accommodationId,
  period,
}: DeleteBlockedPeriodFormProps) {
  const [state, formAction] = useActionState(
    deleteAccommodationBlockedPeriodAction,
    initialState,
  );

  return (
    <div className="space-y-3">
      <form action={formAction}>
        <input
          type="hidden"
          name="accommodationId"
          value={accommodationId}
        />

        <input
          type="hidden"
          name="blockedPeriodId"
          value={period.id}
        />

        <DeleteButton />
      </form>

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
        >
          <TriangleAlert
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />

          <p className="leading-5">
            {state.error}
          </p>
        </div>
      ) : null}

      {state.success && state.message ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800"
        >
          <CheckCircle2
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />

          <p className="leading-5">
            {state.message}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function BlockedPeriodList({
  accommodationId,
  periods,
}: BlockedPeriodListProps) {
  if (periods.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-slate-200">
          <CalendarX2
            aria-hidden="true"
            className="size-6"
          />
        </div>

        <h3 className="mt-4 text-base font-semibold text-slate-950">
          No hay fechas bloqueadas
        </h3>

        <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
          El alojamiento se encuentra disponible en
          todas las fechas. Podés agregar un bloqueo
          desde el formulario.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {periods.map((period) => (
        <article
          key={period.id}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-200">
                  Bloqueado
                </span>

                <span className="text-xs font-medium text-slate-500">
                  {getBlockedDaysLabel(
                    period.startDate,
                    period.endDate,
                  )}
                </span>
              </div>

              <div className="mt-4 flex items-start gap-3">
                <CalendarX2
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-slate-500"
                />

                <div>
                  <p className="font-semibold capitalize text-slate-950">
                    {formatDate(period.startDate)}
                  </p>

                  {period.startDate !==
                  period.endDate ? (
                    <p className="mt-1 text-sm capitalize text-slate-600">
                      hasta el{" "}
                      {formatDate(period.endDate)}
                    </p>
                  ) : null}
                </div>
              </div>

              {period.note ? (
                <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Motivo
                  </p>

                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {period.note}
                  </p>
                </div>
              ) : null}
            </div>

            <div className="shrink-0">
              <DeleteBlockedPeriodForm
                accommodationId={accommodationId}
                period={period}
              />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}