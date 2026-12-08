import { createHash } from "node:crypto";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getPublishedAccommodations } from "@/services/accommodationService";
import { retaToday, type TravelerRequest } from "@/lib/travelerRequestMatching";

export const requestColumns = "id,city_slug,arrival,departure,guests,budget,has_pet";

export function hashRequestToken(token: string) {
  return /^[0-9a-f]{64}$/.test(token) ? createHash("sha256").update(token).digest("hex") : null;
}

export async function getRequestOwner() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles")
    .select("account_status").eq("id", user.id).maybeSingle();
  return profile?.account_status === "active" ? user.id : null;
}

export async function getOwnedAccommodationListings(ownerId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin.from("establishment_members").select("establishment_id,establishments!inner(cities!inner(slug))")
    .eq("user_id", ownerId).eq("role", "owner")
    .returns<{ establishment_id: string; establishments: { cities: { slug: string } } }[]>();
  if (error) throw new Error("Could not read accommodation memberships");
  const ids = new Set((data ?? []).map((row) => row.establishment_id));
  if (!ids.size) return [];
  const cities = [...new Set((data ?? []).map(({ establishments }) => establishments.cities.slug))];
  const listings = await Promise.all(cities.map(getPublishedAccommodations));
  return listings.flat().filter((listing) => ids.has(listing.id));
}

export async function getOpenRequest(id: string) {
  const { data, error } = await createAdminClient().from("traveler_requests")
    .select(requestColumns).eq("id", id).is("closed_at", null)
    .gte("arrival", retaToday()).maybeSingle<TravelerRequest>();
  if (error) throw new Error("Could not read the traveler request");
  return data;
}
