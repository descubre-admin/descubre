"use client";

import {
  useActionState,
  useRef,
  useState,
} from "react";
import {
  CalendarDays,
  CheckCircle2,
  LoaderCircle,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";
import { useFormStatus } from "react-dom";

import {
  createAccommodationBlockedPeriodAction,
  type AccommodationBlockedPeriodActionState,
} from "@/actions/accommodationBlockedPeriodActions";
import { AvailabilityCalendar } from "@/components/calendar/AvailabilityCalendar";
import type { AccommodationBlockedPeriod } from "@/types/accommodationBlockedPeriod";

type BlockedPeriodFormProps = {
  accommodationId: string;
  blockedPeriods?: AccommodationBlockedPeriod[];
};

type SubmitButtonProps = {
  disabled: boolean;
};

const initialState: AccommodationBlockedPeriodActionState = {
  success: false,
  message: null,
  error: null,
};

const selectedDateFormatter =
  new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

function formatSelectedDate(
  date: string,
): string {
  return selectedDateFormatter.format(
    new Date(`${date}T00:00:00.000Z`),
  );
}

function getSelectedDayCount(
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

function doesRangeOverlapBlockedPeriod(
  startDate: string,
  endDate: string,
  blockedPeriods: AccommodationBlockedPeriod[],
): boolean {
  return blockedPeriods.some(
    (period) =>
      startDate <= period.endDate &&
      endDate >= period.startDate,
  );
}

function SubmitButton({
  disabled,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      aria-disabled={disabled || pending}
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto"
    >
      {pending ? (
        <LoaderCircle
          aria-hidden="true"
          className="size-4 animate-spin"
        />
      ) : (
        <CalendarDays
          aria-hidden="true"
          className="size-4"
        />
      )}

      {pending
        ? "Bloqueando fechas..."
        : "Bloquear fechas"}
    </button>
  );
}

export function BlockedPeriodForm({
    accommodationId,
    blockedPeriods = [],
}: BlockedPeriodFormProps) {
  const formRef =
    useRef<HTMLFormElement>(null);

  const [startDate, setStartDate] =
    useState("");

  const [endDate, setEndDate] =
    useState("");

  const [
    selectionError,
    setSelectionError,
  ] = useState<string | null>(null);

  const [state, formAction] = useActionState(
  async (
    previousState: AccommodationBlockedPeriodActionState,
    formData: FormData,
  ): Promise<AccommodationBlockedPeriodActionState> => {
    const result =
      await createAccommodationBlockedPeriodAction(
        previousState,
        formData,
      );

    if (result.success) {
      formRef.current?.reset();
      setStartDate("");
      setEndDate("");
      setSelectionError(null);
    }

    return result;
  },
  initialState,
);

  function clearSelection(): void {
    setStartDate("");
    setEndDate("");
    setSelectionError(null);
  }

  function handleDateSelect(
    selectedDate: string,
  ): void {
    setSelectionError(null);

    /*
     * Sin selección o con un rango ya completo:
     * el clic comienza una selección nueva.
     */
    if (
      !startDate ||
      (startDate && endDate)
    ) {
      setStartDate(selectedDate);
      setEndDate("");

      return;
    }

    /*
     * Si la segunda fecha es anterior a la primera,
     * comenzamos el rango desde esa fecha.
     */
    if (selectedDate < startDate) {
      setStartDate(selectedDate);
      setEndDate("");

      return;
    }

    /*
     * No permitimos que el rango atraviese fechas
     * que ya están bloqueadas.
     */
    if (
      doesRangeOverlapBlockedPeriod(
        startDate,
        selectedDate,
        blockedPeriods,
      )
    ) {
      setSelectionError(
        "El rango seleccionado contiene fechas que ya están bloqueadas. Elegí otro período.",
      );

      return;
    }

    setEndDate(selectedDate);
  }

  const hasCompleteSelection =
    Boolean(startDate && endDate);

  const selectedDayCount =
    hasCompleteSelection
      ? getSelectedDayCount(
          startDate,
          endDate,
        )
      : 0;

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-6"
    >
      <input
        type="hidden"
        name="accommodationId"
        value={accommodationId}
      />

      <input
        type="hidden"
        name="startDate"
        value={startDate}
      />

      <input
        type="hidden"
        name="endDate"
        value={endDate}
      />

      <div>
        <AvailabilityCalendar
          blockedPeriods={blockedPeriods}
          selectedStartDate={
            startDate || undefined
          }
          selectedEndDate={
            endDate || undefined
          }
          onDateSelect={handleDateSelect}
        />

        <p className="mt-3 text-xs leading-5 text-slate-500">
          Seleccioná primero la fecha de inicio y
          después la fecha de finalización.
        </p>
      </div>

      {startDate ? (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">
                Período seleccionado
              </p>

              <div className="mt-3 space-y-3">
                <div>
                  <p className="text-xs font-medium text-sky-700">
                    Inicio
                  </p>

                  <p className="mt-1 text-sm font-semibold capitalize text-sky-950">
                    {formatSelectedDate(
                      startDate,
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-sky-700">
                    Finalización
                  </p>

                  <p className="mt-1 text-sm font-semibold capitalize text-sky-950">
                    {endDate
                      ? formatSelectedDate(
                          endDate,
                        )
                      : "Seleccioná la fecha final"}
                  </p>
                </div>

                {hasCompleteSelection ? (
                  <p className="text-sm font-medium text-sky-800">
                    {selectedDayCount === 1
                      ? "1 día incluido"
                      : `${selectedDayCount} días incluidos`}
                  </p>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              onClick={clearSelection}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-sky-800 transition hover:bg-sky-100 focus:outline-none focus:ring-4 focus:ring-sky-100"
            >
              <RotateCcw
                aria-hidden="true"
                className="size-3.5"
              />

              Limpiar
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center">
          <CalendarDays
            aria-hidden="true"
            className="mx-auto size-6 text-slate-400"
          />

          <p className="mt-2 text-sm font-medium text-slate-700">
            Todavía no seleccionaste fechas
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Hacé clic sobre un día disponible para
            comenzar.
          </p>
        </div>
      )}

      {selectionError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <TriangleAlert
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0"
          />

          <p className="leading-6">
            {selectionError}
          </p>
        </div>
      ) : null}

      <div className="space-y-2">
        <label
          htmlFor="blocked-period-note"
          className="text-sm font-semibold text-slate-800"
        >
          Motivo o nota
          <span className="ml-1 font-normal text-slate-500">
            (opcional)
          </span>
        </label>

        <textarea
          id="blocked-period-note"
          name="note"
          rows={3}
          maxLength={300}
          placeholder="Ejemplo: reserva telefónica, mantenimiento o uso personal"
          className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-sky-600 focus:ring-4 focus:ring-sky-100"
        />

        <p className="text-xs leading-5 text-slate-500">
          Esta información solo será visible dentro
          del panel de administración.
        </p>
      </div>

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <TriangleAlert
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0"
          />

          <p className="leading-6">
            {state.error}
          </p>
        </div>
      ) : null}

      {state.success && state.message ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0"
          />

          <p className="leading-6">
            {state.message}
          </p>
        </div>
      ) : null}

      <div className="flex justify-end">
        <SubmitButton
          disabled={
            !hasCompleteSelection ||
            Boolean(selectionError)
          }
        />
      </div>
    </form>
  );
}