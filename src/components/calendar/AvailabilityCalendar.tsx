"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { AccommodationBlockedPeriod } from "@/types/accommodationBlockedPeriod";

type CalendarBlockedPeriod = Pick<
  AccommodationBlockedPeriod,
  "startDate" | "endDate"
>;

type AvailabilityCalendarProps = {
  blockedPeriods?: CalendarBlockedPeriod[];
  selectedStartDate?: string;
  selectedEndDate?: string;
  onDateSelect?: (date: string) => void;
  disablePastDates?: boolean;
  compactMobile?: boolean;
};

const weekDays = [
  "Lu",
  "Ma",
  "Mi",
  "Ju",
  "Vi",
  "Sá",
  "Do",
];

const monthFormatter =
  new Intl.DateTimeFormat("es-AR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const fullDateFormatter =
  new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

function padNumber(value: number): string {
  return String(value).padStart(2, "0");
}

function formatDateKey(
  year: number,
  monthIndex: number,
  day: number,
): string {
  return [
    year,
    padNumber(monthIndex + 1),
    padNumber(day),
  ].join("-");
}

function parseDateKey(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

function getTodayDateKey(): string {
  const today = new Date();

  return formatDateKey(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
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

function isDateBlocked(
  date: string,
  blockedPeriods: CalendarBlockedPeriod[],
): boolean {
  return blockedPeriods.some((period) =>
    isDateInsidePeriod(date, period),
  );
}

function isDateInsideSelection(
  date: string,
  startDate?: string,
  endDate?: string,
): boolean {
  if (!startDate || !endDate) {
    return false;
  }

  return (
    date > startDate &&
    date < endDate
  );
}

function getCalendarDays(
  year: number,
  monthIndex: number,
): Array<number | null> {
  const firstDay = new Date(
    Date.UTC(year, monthIndex, 1),
  );

  const daysInMonth = new Date(
    Date.UTC(year, monthIndex + 1, 0),
  ).getUTCDate();

  const leadingEmptyDays =
    (firstDay.getUTCDay() + 6) % 7;

  return [
    ...Array.from<null>({
      length: leadingEmptyDays,
    }).fill(null),

    ...Array.from(
      {
        length: daysInMonth,
      },
      (_, index) => index + 1,
    ),
  ];
}

function getAccessibleDateLabel(
  date: string,
  blocked: boolean,
  past: boolean,
  selected: boolean,
): string {
  const formattedDate =
    fullDateFormatter.format(
      parseDateKey(date),
    );

  if (past) {
    return `${formattedDate}, fecha pasada no disponible`;
  }

  if (blocked) {
    return `${formattedDate}, fecha bloqueada`;
  }

  if (selected) {
    return `${formattedDate}, fecha seleccionada`;
  }

  return `${formattedDate}, disponible`;
}

export function AvailabilityCalendar({
  blockedPeriods = [],
  selectedStartDate,
  selectedEndDate,
  onDateSelect,
  disablePastDates = false,
  compactMobile = false,
}: AvailabilityCalendarProps) {
  const todayDateKey =
    getTodayDateKey();

  const initialVisibleDate =
    selectedStartDate
      ? parseDateKey(selectedStartDate)
      : new Date();

  const [visibleMonth, setVisibleMonth] =
    useState(
      new Date(
        Date.UTC(
          initialVisibleDate.getUTCFullYear(),
          initialVisibleDate.getUTCMonth(),
          1,
        ),
      ),
    );

  const year =
    visibleMonth.getUTCFullYear();

  const monthIndex =
    visibleMonth.getUTCMonth();

  const currentMonth = new Date(
    Date.UTC(
      Number(todayDateKey.slice(0, 4)),
      Number(todayDateKey.slice(5, 7)) - 1,
      1,
    ),
  );

  const previousMonthDisabled =
    disablePastDates &&
    visibleMonth.getTime() <=
      currentMonth.getTime();

  const calendarDays = useMemo(
    () =>
      getCalendarDays(
        year,
        monthIndex,
      ),
    [year, monthIndex],
  );

  const visibleMonthLabel =
    monthFormatter.format(
      visibleMonth,
    );

  function showPreviousMonth(): void {
    if (previousMonthDisabled) {
      return;
    }

    setVisibleMonth(
      new Date(
        Date.UTC(
          year,
          monthIndex - 1,
          1,
        ),
      ),
    );
  }

  function showNextMonth(): void {
    setVisibleMonth(
      new Date(
        Date.UTC(
          year,
          monthIndex + 1,
          1,
        ),
      ),
    );
  }

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card shadow-sm",
        compactMobile ? "p-2.5 sm:p-5" : "p-4 sm:p-5",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={showPreviousMonth}
          disabled={previousMonthDisabled}
          aria-disabled={previousMonthDisabled}
          aria-label={
            previousMonthDisabled
              ? "No hay meses anteriores disponibles"
              : "Mostrar mes anterior"
          }
          className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground/80 transition hover:bg-muted hover:text-foreground focus:outline-none focus:ring-4 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-card disabled:hover:text-foreground/80"
        >
          <ChevronLeft
            aria-hidden
            className="size-5"
          />
        </button>

        <h3 className="text-center text-base font-bold capitalize text-foreground sm:text-lg">
          {visibleMonthLabel}
        </h3>

        <button
          type="button"
          onClick={showNextMonth}
          aria-label="Mostrar mes siguiente"
          className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground/80 transition hover:bg-muted hover:text-foreground focus:outline-none focus:ring-4 focus:ring-primary/15"
        >
          <ChevronRight
            aria-hidden
            className="size-5"
          />
        </button>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-1">
        {weekDays.map((weekDay) => (
          <div
            key={weekDay}
            className="flex h-8 items-center justify-center text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            {weekDay}
          </div>
        ))}

        {calendarDays.map(
          (day, index) => {
            if (day === null) {
              return (
                <div
                  key={`empty-${index}`}
                  aria-hidden
                  className="aspect-square"
                />
              );
            }

            const date =
              formatDateKey(
                year,
                monthIndex,
                day,
              );

            const blocked =
              isDateBlocked(
                date,
                blockedPeriods,
              );

            const isPastDate =
              disablePastDates &&
              date < todayDateKey;

            const unavailable =
              blocked || isPastDate;

            const isStartDate =
              date ===
              selectedStartDate;

            const isEndDate =
              date ===
              selectedEndDate;

            const selected =
              isStartDate ||
              isEndDate;

            const insideSelection =
              isDateInsideSelection(
                date,
                selectedStartDate,
                selectedEndDate,
              );

            const isToday =
              date === todayDateKey;

            return (
              <button
                key={date}
                type="button"
                onClick={() =>
                  onDateSelect?.(date)
                }
                disabled={
                  unavailable ||
                  !onDateSelect
                }
                aria-label={getAccessibleDateLabel(
                  date,
                  blocked,
                  isPastDate,
                  selected ||
                    insideSelection,
                )}
                aria-pressed={
                  selected ||
                  insideSelection
                }
                className={cn(
                  "relative flex aspect-square items-center justify-center rounded-xl font-semibold transition focus:z-10 focus:outline-none focus:ring-4 focus:ring-primary/15",
                  compactMobile
                    ? "min-h-9 text-xs sm:min-h-10 sm:text-sm"
                    : "min-h-10 text-sm",

                  !unavailable &&
                    !selected &&
                    !insideSelection &&
                    "text-foreground/80 hover:bg-secondary hover:text-primary",

                  isPastDate &&
                    "cursor-not-allowed bg-muted/40 text-muted-foreground/50",

                  blocked &&
                    "cursor-not-allowed bg-red-50 text-red-400 line-through ring-1 ring-inset ring-red-100",

                  insideSelection &&
                    !unavailable &&
                    "bg-secondary text-primary",

                  selected &&
                    !unavailable &&
                    "bg-primary text-white shadow-sm hover:bg-primary/90",

                  !selected &&
                    isToday &&
                    !unavailable &&
                    "ring-2 ring-inset ring-primary",
                )}
              >
                {day}

                {blocked && (
                  <span
                    aria-hidden
                    className="absolute bottom-1 size-1 rounded-full bg-red-400"
                  />
                )}
              </button>
            );
          },
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 border-t border-border pt-4 text-xs font-medium text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="size-3 rounded-full border border-border bg-white" />
          Disponible
        </div>

        <div className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-primary" />
          Seleccionado
        </div>

        <div className="flex items-center gap-2">
          <span className="size-3 rounded-full border border-red-200 bg-red-50" />
          Bloqueado
        </div>

        {disablePastDates && (
          <div className="flex items-center gap-2">
            <span className="size-3 rounded-full bg-muted/60" />
            Fecha pasada
          </div>
        )}
      </div>
    </div>
  );
}