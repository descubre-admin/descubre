"use client";

import {
  useActionState,
  useState,
} from "react";
import {
  Clock,
  Copy,
  LoaderCircle,
} from "lucide-react";
import { useFormStatus } from "react-dom";

import {
  saveBusinessHoursAction,
  type BusinessHoursActionState,
} from "@/actions/businessHoursActions";
import {
  BUSINESS_WEEK_DAYS,
  type BusinessHourPeriod,
} from "@/types/businessHours";

const initialState: BusinessHoursActionState = {
  success: false,
  message: null,
  error: null,
};

type BusinessHoursFormProps = {
  establishmentId: string;
  initialPeriods: BusinessHourPeriod[];
};

type TimeSlot = {
  opensAt: string;
  closesAt: string;
};

type DaySchedule = {
  open24Hours: boolean;
  slots: [TimeSlot, TimeSlot];
};

type WeeklySchedule = Record<
  number,
  DaySchedule
>;

const WEEKDAY_VALUES = [
  1,
  2,
  3,
  4,
  5,
];

function createEmptySlot(): TimeSlot {
  return {
    opensAt: "",
    closesAt: "",
  };
}

function createInitialSchedule(
  periods: BusinessHourPeriod[],
): WeeklySchedule {
  return BUSINESS_WEEK_DAYS.reduce<WeeklySchedule>(
    (schedule, day) => {
      const dayPeriods = periods
        .filter(
          (period) =>
            period.dayOfWeek === day.value,
        )
        .slice(0, 2);

      const firstPeriod =
        dayPeriods[0];

      const secondPeriod =
        dayPeriods[1];

      const open24Hours =
        firstPeriod?.opensAt === "00:00" &&
        firstPeriod?.closesAt === "23:59" &&
        !secondPeriod;

      schedule[day.value] = {
        open24Hours,
        slots: [
          firstPeriod
            ? {
                opensAt:
                  firstPeriod.opensAt,
                closesAt:
                  firstPeriod.closesAt,
              }
            : createEmptySlot(),

          secondPeriod
            ? {
                opensAt:
                  secondPeriod.opensAt,
                closesAt:
                  secondPeriod.closesAt,
              }
            : createEmptySlot(),
        ],
      };

      return schedule;
    },
    {},
  );
}

function cloneDaySchedule(
  schedule: DaySchedule,
): DaySchedule {
  return {
    open24Hours:
      schedule.open24Hours,
    slots: [
      {
        ...schedule.slots[0],
      },
      {
        ...schedule.slots[1],
      },
    ],
  };
}

function SaveButton() {
  const { pending } =
    useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? (
        <LoaderCircle
          className="size-4 animate-spin"
          aria-hidden
        />
      ) : (
        <Clock
          className="size-4"
          aria-hidden
        />
      )}

      {pending
        ? "Guardando..."
        : "Guardar horarios"}
    </button>
  );
}

export function BusinessHoursForm({
  establishmentId,
  initialPeriods,
}: BusinessHoursFormProps) {
  const [state, formAction] =
    useActionState(
      saveBusinessHoursAction,
      initialState,
    );

  const [
    weeklySchedule,
    setWeeklySchedule,
  ] = useState<WeeklySchedule>(() =>
    createInitialSchedule(
      initialPeriods,
    ),
  );

  const [
    copiedMessage,
    setCopiedMessage,
  ] = useState<string | null>(
    null,
  );

  function updateOpen24Hours(
    dayOfWeek: number,
    checked: boolean,
  ) {
    setWeeklySchedule(
      (currentSchedule) => ({
        ...currentSchedule,
        [dayOfWeek]: {
          ...currentSchedule[
            dayOfWeek
          ],
          open24Hours: checked,
        },
      }),
    );

    setCopiedMessage(null);
  }

  function updateSlot(
    dayOfWeek: number,
    slotIndex: 0 | 1,
    field: keyof TimeSlot,
    value: string,
  ) {
    setWeeklySchedule(
      (currentSchedule) => {
        const currentDay =
          currentSchedule[
            dayOfWeek
          ];

        const nextSlots: [
          TimeSlot,
          TimeSlot,
        ] = [
          {
            ...currentDay.slots[0],
          },
          {
            ...currentDay.slots[1],
          },
        ];

        nextSlots[slotIndex] = {
          ...nextSlots[slotIndex],
          [field]: value,
        };

        return {
          ...currentSchedule,
          [dayOfWeek]: {
            ...currentDay,
            slots: nextSlots,
          },
        };
      },
    );

    setCopiedMessage(null);
  }

  function copyScheduleToDays(
    sourceDay: number,
    targetDays: number[],
    message: string,
  ) {
    setWeeklySchedule(
      (currentSchedule) => {
        const sourceSchedule =
          currentSchedule[
            sourceDay
          ];

        const nextSchedule = {
          ...currentSchedule,
        };

        for (const targetDay of targetDays) {
          nextSchedule[
            targetDay
          ] = cloneDaySchedule(
            sourceSchedule,
          );
        }

        return nextSchedule;
      },
    );

    setCopiedMessage(message);
  }

  return (
    <form
      action={formAction}
      className="space-y-6"
    >
      <input
        type="hidden"
        name="establishmentId"
        value={establishmentId}
      />

      {state.error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
        >
          {state.error}
        </div>
      ) : null}

      {state.success &&
      state.message ? (
        <div
          role="status"
          className="rounded-xl border border-primary/25 bg-secondary p-4 text-sm font-medium text-primary"
        >
          {state.message}
        </div>
      ) : null}

      {copiedMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-primary/20 bg-secondary/60 p-4 text-sm font-medium text-primary"
        >
          {copiedMessage}
        </div>
      ) : null}

      <div className="space-y-3">
        {BUSINESS_WEEK_DAYS.map(
          (day) => {
            const daySchedule =
              weeklySchedule[
                day.value
              ];
              const showCopyButtons =
                day.value >= 1 &&
                day.value <= 5;
            return (
              <fieldset
                key={day.value}
                className="rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5"
              >
                <legend className="px-2 text-sm font-bold text-foreground">
                  {day.label}
                </legend>

                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <label className="inline-flex min-h-10 cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-3 text-sm font-semibold text-foreground/80">
                    <input
                      type="checkbox"
                      name={`day_${day.value}_open_24_hours`}
                      checked={
                        daySchedule.open24Hours
                      }
                      onChange={(
                        event,
                      ) => {
                        updateOpen24Hours(
                          day.value,
                          event.target
                            .checked,
                        );
                      }}
                      className="size-4 rounded border-border accent-primary"
                    />

                    Abierto 24 horas
                  </label>

                  {showCopyButtons && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          copyScheduleToDays(
                            day.value,
                            WEEKDAY_VALUES,
                            `El horario de ${day.label.toLowerCase()} se copió de lunes a viernes.`,
                          );
                        }}
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border bg-white px-3 text-xs font-semibold text-foreground/80 transition hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <Copy
                          aria-hidden
                          className="size-4"
                        />

                        Copiar a lunes–viernes
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          copyScheduleToDays(
                            day.value,
                            BUSINESS_WEEK_DAYS.map(
                              (
                                targetDay,
                              ) =>
                                targetDay.value,
                            ),
                            `El horario de ${day.label.toLowerCase()} se copió a todos los días.`,
                          );
                        }}
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border bg-white px-3 text-xs font-semibold text-foreground/80 transition hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <Copy
                          aria-hidden
                          className="size-4"
                        />

                        Copiar a todos
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-3 grid gap-4 lg:grid-cols-2">
                  {(
                    [0, 1] as const
                  ).map(
                    (slotIndex) => {
                      const slot =
                        daySchedule
                          .slots[
                          slotIndex
                        ];

                      const slotNumber =
                        slotIndex + 1;

                      return (
                        <div
                          key={
                            slotNumber
                          }
                          className="grid grid-cols-2 gap-3 rounded-xl bg-background p-3"
                        >
                          <div>
                            <label
                              htmlFor={`day_${day.value}_opens_${slotNumber}`}
                              className="text-xs font-semibold text-muted-foreground"
                            >
                              {slotNumber ===
                              1
                                ? "Apertura"
                                : "Segunda apertura"}
                            </label>

                            <input
                              id={`day_${day.value}_opens_${slotNumber}`}
                              name={`day_${day.value}_opens_${slotNumber}`}
                              type="time"
                              value={
                                slot.opensAt
                              }
                              disabled={
                                daySchedule.open24Hours
                              }
                              onChange={(
                                event,
                              ) => {
                                updateSlot(
                                  day.value,
                                  slotIndex,
                                  "opensAt",
                                  event
                                    .target
                                    .value,
                                );
                              }}
                              className="mt-1 min-h-11 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`day_${day.value}_closes_${slotNumber}`}
                              className="text-xs font-semibold text-muted-foreground"
                            >
                              {slotNumber ===
                              1
                                ? "Cierre"
                                : "Segundo cierre"}
                            </label>

                            <input
                              id={`day_${day.value}_closes_${slotNumber}`}
                              name={`day_${day.value}_closes_${slotNumber}`}
                              type="time"
                              value={
                                slot.closesAt
                              }
                              disabled={
                                daySchedule.open24Hours
                              }
                              onChange={(
                                event,
                              ) => {
                                updateSlot(
                                  day.value,
                                  slotIndex,
                                  "closesAt",
                                  event
                                    .target
                                    .value,
                                );
                              }}
                              className="mt-1 min-h-11 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60"
                            />
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>

                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  Dejá ambos intervalos
                  vacíos para indicar que el
                  negocio está cerrado. Si
                  marcás “Abierto 24 horas”,
                  los intervalos se ignoran.
                </p>
              </fieldset>
            );
          },
        )}
      </div>

      <div className="flex justify-end">
        <SaveButton />
      </div>
    </form>
  );
}