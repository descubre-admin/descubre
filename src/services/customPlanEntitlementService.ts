import { createClient } from "@/lib/supabase/server";

export type CustomAccommodationEntitlement = {
  individualEstablishments: number;
  complexEstablishments: number;
  complexUnits: number;
};

type EntitlementRow = {
  individual_establishments: number | string;
  complex_establishments: number | string;
  complex_units: number | string;
};

export async function getCustomAccommodationEntitlement(
  userId: string,
): Promise<CustomAccommodationEntitlement | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc(
    "get_custom_accommodation_entitlement",
    { target_user_id: userId },
  );

  if (error) {
    console.error("Could not load custom accommodation entitlement:", error);
    return null;
  }

  const row = (Array.isArray(data) ? data[0] : data) as EntitlementRow | null;
  if (!row) return null;

  return {
    individualEstablishments: Number(row.individual_establishments) || 0,
    complexEstablishments: Number(row.complex_establishments) || 0,
    complexUnits: Number(row.complex_units) || 0,
  };
}
