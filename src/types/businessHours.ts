export type BusinessHourPeriod = {
  id: string;
  establishmentId: string;
  dayOfWeek: number;
  opensAt: string;
  closesAt: string;
};

export type SaveBusinessHourPeriodInput = {
  dayOfWeek: number;
  opensAt: string;
  closesAt: string;
};

export const BUSINESS_WEEK_DAYS = [
  {
    value: 1,
    label: "Lunes",
  },
  {
    value: 2,
    label: "Martes",
  },
  {
    value: 3,
    label: "Miércoles",
  },
  {
    value: 4,
    label: "Jueves",
  },
  {
    value: 5,
    label: "Viernes",
  },
  {
    value: 6,
    label: "Sábado",
  },
  {
    value: 0,
    label: "Domingo",
  },
] as const;
