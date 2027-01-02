"use client";

import { useState } from "react";
import { weekdayOptions, type PromotionSchedule } from "@/lib/promotionSchedule";

const field = "mt-2 block min-h-12 w-full rounded-xl border border-border bg-background px-3";

export function ScheduleFields({ initial, requireDays = false }: { initial?: PromotionSchedule; requireDays?: boolean }) {
  const [days, setDays] = useState(initial?.weekdays ?? []);
  const [withHours, setWithHours] = useState(Boolean(initial?.dailyFrom));
  return <div className="space-y-4">
    <fieldset>
      <legend className="text-sm font-semibold">Días{requireDays ? "" : " (si no marcás ninguno, vale todos)"}</legend>
      <div className="mt-2 flex flex-wrap gap-2">{weekdayOptions.map(({ value, short, name }, index) => <label key={value}
        className="relative flex min-h-11 min-w-14 cursor-pointer items-center justify-center rounded-xl border border-border px-3 text-sm font-bold has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
        <input type="checkbox" name="weekdays" value={value} className="sr-only" aria-label={name} checked={days.includes(value)}
          required={requireDays && index === 0 && !days.length}
          onChange={(event) => {
            const { checked } = event.target;
            setDays((current) => checked ? [...current, value] : current.filter((day) => day !== value));
          }} />
        <span aria-hidden="true">{short}</span>
      </label>)}</div>
    </fieldset>
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
      <input type="checkbox" className="size-5" checked={withHours} onChange={(event) => setWithHours(event.target.checked)} />
      Solo en un horario
    </label>
    {withHours && <div>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm font-semibold">Desde
          <input type="time" name="dailyFrom" required defaultValue={initial?.dailyFrom ?? "12:00"} className={field} />
        </label>
        <label className="text-sm font-semibold">Hasta
          <input type="time" name="dailyUntil" required defaultValue={initial?.dailyUntil ?? "15:00"} className={field} />
        </label>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">En el menú QR se muestra solo en ese horario. Puede pasar la medianoche, por ejemplo de 20 a 1.</p>
    </div>}
  </div>;
}
