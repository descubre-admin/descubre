import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import type {
  BusinessHourPeriod,
  SaveBusinessHourPeriodInput,
} from "@/types/businessHours";

type BusinessHourRow = {
  id: string;
  establishment_id: string;
  day_of_week: number;
  opens_at: string;
  closes_at: string;
};

function mapBusinessHourRow(
  row: BusinessHourRow,
): BusinessHourPeriod {
  return {
    id: row.id,
    establishmentId: row.establishment_id,
    dayOfWeek: row.day_of_week,
    opensAt: row.opens_at.slice(0, 5),
    closesAt: row.closes_at.slice(0, 5),
  };
}

export async function findBusinessHours(
  establishmentId: string,
): Promise<BusinessHourPeriod[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_hour_periods")
    .select(`
      id,
      establishment_id,
      day_of_week,
      opens_at,
      closes_at
    `)
    .eq("establishment_id", establishmentId)
    .order("day_of_week", { ascending: true })
    .order("opens_at", { ascending: true })
    .returns<BusinessHourRow[]>();

  if (error) {
    throw new Error(
      `Could not load business hours: ${error.message}`,
    );
  }

  return (data ?? []).map(mapBusinessHourRow);
}

export async function findBusinessHoursByEstablishmentIds(
  establishmentIds: string[],
): Promise<BusinessHourPeriod[]> {
  if (establishmentIds.length === 0) {
    return [];
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("business_hour_periods")
    .select(`
      id,
      establishment_id,
      day_of_week,
      opens_at,
      closes_at
    `)
    .in("establishment_id", establishmentIds)
    .order("day_of_week", { ascending: true })
    .order("opens_at", { ascending: true })
    .returns<BusinessHourRow[]>();

  if (error) {
    throw new Error(
      `Could not load public business hours: ${error.message}`,
    );
  }

  return (data ?? []).map(mapBusinessHourRow);
}

export async function replaceBusinessHours(
  establishmentId: string,
  periods: SaveBusinessHourPeriodInput[],
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.rpc(
    "replace_business_hours",
    {
      target_establishment_id: establishmentId,
      periods,
    },
  );

  if (error) {
    throw new Error(
      `Could not save business hours: ${error.message}`,
    );
  }
}
