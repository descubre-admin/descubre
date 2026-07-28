export type AccommodationBlockedPeriod = {
  id: string;
  accommodationId: string;
  startDate: string;
  endDate: string;
  note: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateAccommodationBlockedPeriodInput = {
  accommodationId: string;
  startDate: string;
  endDate: string;
  note?: string;
};

export type UpdateAccommodationBlockedPeriodInput = {
  id: string;
  startDate: string;
  endDate: string;
  note?: string;
};