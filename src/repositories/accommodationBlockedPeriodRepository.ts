import { createClient } from "@/lib/supabase/server";

import type {
  AccommodationBlockedPeriod,
  CreateAccommodationBlockedPeriodInput,
  UpdateAccommodationBlockedPeriodInput,
} from "@/types/accommodationBlockedPeriod";

type AccommodationBlockedPeriodRow = {
  id: string;
  accommodation_id: string;
  start_date: string;
  end_date: string;
  note: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
};

function mapAccommodationBlockedPeriodRow(
  row: AccommodationBlockedPeriodRow,
): AccommodationBlockedPeriod {
  return {
    id: row.id,
    accommodationId: row.accommodation_id,
    startDate: row.start_date,
    endDate: row.end_date,
    note: row.note,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findAccommodationBlockedPeriods(
  accommodationId: string,
): Promise<AccommodationBlockedPeriod[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("accommodation_blocked_periods")
    .select(`
      id,
      accommodation_id,
      start_date,
      end_date,
      note,
      created_by,
      created_at,
      updated_at
    `)
    .eq("accommodation_id", accommodationId)
    .order("start_date", {
      ascending: true,
    })
    .returns<AccommodationBlockedPeriodRow[]>();

  if (error) {
    throw new Error(
      `Could not load accommodation blocked periods: ${error.message}`,
    );
  }

  return (data ?? []).map(
    mapAccommodationBlockedPeriodRow,
  );
}

export async function findAccommodationBlockedPeriodById(
  blockedPeriodId: string,
): Promise<AccommodationBlockedPeriod | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("accommodation_blocked_periods")
    .select(`
      id,
      accommodation_id,
      start_date,
      end_date,
      note,
      created_by,
      created_at,
      updated_at
    `)
    .eq("id", blockedPeriodId)
    .maybeSingle<AccommodationBlockedPeriodRow>();

  if (error) {
    throw new Error(
      `Could not load accommodation blocked period: ${error.message}`,
    );
  }

  return data
    ? mapAccommodationBlockedPeriodRow(data)
    : null;
}

export async function createAccommodationBlockedPeriod(
  input: CreateAccommodationBlockedPeriodInput,
): Promise<AccommodationBlockedPeriod> {
  const supabase = await createClient();

  const normalizedNote =
    input.note?.trim() || null;

  const { data, error } = await supabase
    .from("accommodation_blocked_periods")
    .insert({
      accommodation_id: input.accommodationId,
      start_date: input.startDate,
      end_date: input.endDate,
      note: normalizedNote,
    })
    .select(`
      id,
      accommodation_id,
      start_date,
      end_date,
      note,
      created_by,
      created_at,
      updated_at
    `)
    .single<AccommodationBlockedPeriodRow>();

  if (error) {
    throw new Error(
      `Could not create accommodation blocked period: ${error.message}`,
    );
  }

  return mapAccommodationBlockedPeriodRow(data);
}

export async function updateAccommodationBlockedPeriod(
  input: UpdateAccommodationBlockedPeriodInput,
): Promise<AccommodationBlockedPeriod> {
  const supabase = await createClient();

  const normalizedNote =
    input.note?.trim() || null;

  const { data, error } = await supabase
    .from("accommodation_blocked_periods")
    .update({
      start_date: input.startDate,
      end_date: input.endDate,
      note: normalizedNote,
    })
    .eq("id", input.id)
    .select(`
      id,
      accommodation_id,
      start_date,
      end_date,
      note,
      created_by,
      created_at,
      updated_at
    `)
    .single<AccommodationBlockedPeriodRow>();

  if (error) {
    throw new Error(
      `Could not update accommodation blocked period: ${error.message}`,
    );
  }

  return mapAccommodationBlockedPeriodRow(data);
}

export async function removeAccommodationBlockedPeriod(
  blockedPeriodId: string,
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("accommodation_blocked_periods")
    .delete()
    .eq("id", blockedPeriodId);

  if (error) {
    throw new Error(
      `Could not remove accommodation blocked period: ${error.message}`,
    );
  }
}

export type PublicAccommodationBlockedPeriodRow = {
  start_date: string;
  end_date: string;
};

export async function findPublicAccommodationBlockedPeriods(
  accommodationId: string,
): Promise<PublicAccommodationBlockedPeriodRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("public_accommodation_blocked_periods")
    .select("start_date, end_date")
    .eq("accommodation_id", accommodationId)
    .order("start_date", {
      ascending: true,
    });

  if (error) {
    throw new Error(
      `No se pudo cargar la disponibilidad: ${error.message}`,
    );
  }

  return (
    (data as PublicAccommodationBlockedPeriodRow[] | null) ??
    []
  );
}