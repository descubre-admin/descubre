export type PromotionSchedule = {
  /** 0 = domingo. Vacío: todos los días. */
  weekdays: number[];
  /** HH:MM en hora argentina. */
  dailyFrom: string | null;
  dailyUntil: string | null;
};

export const weekdayOptions = [
  { value: 1, short: "Lun", name: "lunes", plural: "lunes" },
  { value: 2, short: "Mar", name: "martes", plural: "martes" },
  { value: 3, short: "Mié", name: "miércoles", plural: "miércoles" },
  { value: 4, short: "Jue", name: "jueves", plural: "jueves" },
  { value: 5, short: "Vie", name: "viernes", plural: "viernes" },
  { value: 6, short: "Sáb", name: "sábado", plural: "sábados" },
  { value: 0, short: "Dom", name: "domingo", plural: "domingos" },
];

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Argentina/Buenos_Aires", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
const weekdayNumbers: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function minutes(time: string) {
  const [hours, rest] = time.split(":").map(Number);
  return hours * 60 + rest;
}

/** Si vale en este momento, según sus días y su horario. Las fechas se controlan aparte. */
export function isWithinSchedule({ weekdays, dailyFrom, dailyUntil }: PromotionSchedule, now = new Date()) {
  const parts = Object.fromEntries(clock.formatToParts(now).map(({ type, value }) => [type, value]));
  const today = weekdayNumbers[parts.weekday];
  const applies = (day: number) => !weekdays.length || weekdays.includes(day);
  if (!dailyFrom || !dailyUntil) return applies(today);

  const current = Number(parts.hour) * 60 + Number(parts.minute);
  const from = minutes(dailyFrom);
  const until = minutes(dailyUntil);
  if (from < until) return applies(today) && current >= from && current < until;
  // Pasa la medianoche: la madrugada pertenece al día anterior.
  return (applies(today) && current >= from) || (applies((today + 6) % 7) && current < until);
}

function daysLabel(weekdays: number[]) {
  const days = weekdayOptions.filter(({ value }) => weekdays.includes(value));
  if (!days.length || days.length === 7) return null;
  if (days.length === 1) return `Todos los ${days[0].plural}`;
  const positions = days.map(({ value }) => weekdayOptions.findIndex((day) => day.value === value));
  if (days.length > 2 && positions.at(-1)! - positions[0] === days.length - 1) {
    return `De ${days[0].name} a ${days.at(-1)!.name}`;
  }
  const names = days.map(({ plural }) => plural);
  const list = `${names.slice(0, -1).join(", ")} y ${names.at(-1)}`;
  return list[0].toUpperCase() + list.slice(1);
}

/** «De lunes a viernes, de 12 a 15 h». Nada si vale siempre. */
export function promotionScheduleLabel({ weekdays, dailyFrom, dailyUntil }: PromotionSchedule) {
  const days = daysLabel(weekdays);
  if (!dailyFrom || !dailyUntil) return days;
  const hour = (time: string) => time.slice(0, 5).replace(/^0(?=\d)/, "").replace(":00", "");
  return `${days ?? "Todos los días"}, de ${hour(dailyFrom)} a ${hour(dailyUntil)} h`;
}

export function withSchedule(promotion: PromotionSchedule, period: string | null) {
  return [promotionScheduleLabel(promotion), period].filter(Boolean).join(" · ") || null;
}
