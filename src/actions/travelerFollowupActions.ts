"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createAdminClient } from "@/lib/supabase/admin";
import { isSupportedPushEndpoint } from "@/lib/travelerRequestNotices";
import { getOwnedAccommodationListings, getRequestOwner } from "@/lib/travelerRequestsServer";

const dashboard = "/dashboard/traveler-requests";

export async function canOfferTravelerPush(endpoint: string | null) {
  const owner = await getRequestOwner();
  if (!owner || !(await getOwnedAccommodationListings(owner)).length) return false;
  if (!endpoint) return true;
  if (typeof endpoint !== "string" || endpoint.length > 2048 || !isSupportedPushEndpoint(endpoint)) return false;

  const { data, error } = await createAdminClient().from("traveler_push_subscriptions")
    .select("owner_id").eq("endpoint", endpoint).eq("owner_id", owner).maybeSingle();
  return !error && !data;
}

export async function hasTravelerPush(endpoint: string) {
  const owner = await getRequestOwner();
  if (!owner || typeof endpoint !== "string" || endpoint.length > 2048 || !isSupportedPushEndpoint(endpoint)) return false;
  const { data, error } = await createAdminClient().from("traveler_push_subscriptions")
    .select("owner_id").eq("owner_id", owner).eq("endpoint", endpoint).maybeSingle();
  if (error) throw new Error("Could not check traveler push subscription");
  return Boolean(data);
}

export async function saveTravelerPush(endpoint: string, p256dh: string, authKey: string) {
  const owner = await getRequestOwner();
  if (!owner || typeof endpoint !== "string" || typeof p256dh !== "string" || typeof authKey !== "string"
    || endpoint.length > 2048 || !isSupportedPushEndpoint(endpoint)
    || !/^[\w-]{87}$/.test(p256dh) || !/^[\w-]{22}$/.test(authKey)) return false;

  const { error } = await createAdminClient().from("traveler_push_subscriptions")
    .upsert({ owner_id: owner, endpoint, p256dh, auth_key: authKey });
  return !error;
}

export async function removeTravelerPush(endpoint: string) {
  const owner = await getRequestOwner();
  if (!owner || typeof endpoint !== "string" || endpoint.length > 2048) return false;
  const { error } = await createAdminClient().from("traveler_push_subscriptions")
    .delete().eq("endpoint", endpoint).eq("owner_id", owner);
  return !error;
}

export async function markTravelerNoticesSeen() {
  const owner = await getRequestOwner();
  if (!owner) redirect("/dashboard");
  const { error } = await createAdminClient().from("traveler_request_notices")
    .update({ seen_at: new Date().toISOString() }).eq("owner_id", owner).is("seen_at", null);
  if (error) redirect(dashboard + "?error=No%20pudimos%20marcar%20los%20avisos");
  revalidatePath(dashboard);
}

export async function saveTravelerOutcome(form: FormData) {
  const owner = await getRequestOwner();
  if (!owner) redirect("/dashboard");
  const id = String(form.get("request") ?? "");
  const outcome = String(form.get("outcome") ?? "");
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)
    || !["replied", "booked", "not_booked"].includes(outcome)) return;
  const { error } = await createAdminClient().from("traveler_request_claims")
    .update({ outcome }).eq("request_id", id).eq("owner_id", owner);
  if (error) redirect(dashboard + "?error=No%20pudimos%20guardar%20el%20resultado");
  revalidatePath(dashboard);
}
