import webPush from "web-push";

import { createAdminClient } from "@/lib/supabase/admin";
import { getPublishedAccommodations } from "@/services/accommodationService";
import { matchesTravelerRequest, travelDateLabel, type TravelerRequest } from "@/lib/travelerRequestMatching";
import { getOpenRequest } from "@/lib/travelerRequestsServer";

export function isSupportedPushEndpoint(endpoint: string) {
  try {
    const url = new URL(endpoint);
    const host = url.hostname;
    return url.protocol === "https:" && !url.port && !url.username && !url.password && !url.hash
      && (host === "fcm.googleapis.com" || host === "updates.push.services.mozilla.com"
        || host === "web.push.apple.com" || host.endsWith(".push.apple.com")
        || host.endsWith(".notify.windows.com"));
  } catch {
    return false;
  }
}

export async function notifyMatchingOwners(requestId: string) {
  const request: TravelerRequest | null = await getOpenRequest(requestId);
  if (!request) return;

  const listings = (await getPublishedAccommodations("reta"))
    .filter((listing) => matchesTravelerRequest(listing, request));
  const admin = createAdminClient();
  const matchingNames = new Map<string, string[]>();
  const budget = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(request.budget);
  const group = request.guests === 1 ? "1 huésped" : `${request.guests} huéspedes`;
  const body = `${travelDateLabel(request.arrival)} al ${travelDateLabel(request.departure)} · ${group}\nHasta ${budget} por noche${request.has_pet ? " · Con mascota" : ""}`;

  for (const listing of listings) {
    const { data: members, error } = await admin.from("establishment_members")
      .select("user_id").eq("establishment_id", listing.id).eq("role", "owner");
    if (error) throw new Error("Could not read listing memberships for traveler notices");
    for (const { user_id } of members ?? []) {
      const names = matchingNames.get(user_id) ?? [];
      names.push(listing.name.trim().replace(/\s+/g, " "));
      matchingNames.set(user_id, names);
    }
  }

  const owners = [...matchingNames.keys()];
  const publicKey = process.env.NEXT_PUBLIC_TRAVELER_PUSH_PUBLIC_KEY?.trim();
  const privateKey = process.env.TRAVELER_PUSH_PRIVATE_KEY?.trim();
  const subject = process.env.TRAVELER_PUSH_SUBJECT?.trim();

  for (let offset = 0; offset < owners.length; offset += 50) {
    const { data: profiles, error: profileError } = await admin.from("profiles")
      .select("id").in("id", owners.slice(offset, offset + 50)).eq("account_status", "active");
    if (profileError) throw new Error("Could not read active owners for traveler notices");
    const batch = (profiles ?? []).map(({ id }) => ({ owner_id: id, request_id: requestId }));
    if (!batch.length) continue;
    const { data: inserted, error } = await admin.from("traveler_request_notices")
      .upsert(batch, { onConflict: "owner_id,request_id", ignoreDuplicates: true }).select("owner_id");
    if (error) throw new Error("Could not save traveler notices");

    const notified = (inserted ?? []).map(({ owner_id }) => owner_id);
    if (!notified.length || !publicKey || !privateKey || !subject) continue;
    const { data: subscriptions, error: pushError } = await admin.from("traveler_push_subscriptions")
      .select("owner_id,endpoint,p256dh,auth_key").in("owner_id", notified);
    if (pushError) throw new Error("Could not read push subscriptions");

    const devices = subscriptions ?? [];
    for (let cursor = 0; cursor < devices.length; cursor += 12) {
      await Promise.all(devices.slice(cursor, cursor + 12).map(async (device) => {
        if (!isSupportedPushEndpoint(device.endpoint)) return;
        const names = matchingNames.get(device.owner_id) ?? [];
        const name = Array.from(names[0] || "Tu alojamiento").slice(0, 52).join("");
        const title = names.length > 1
          ? `${names.length} de tus alojamientos coinciden con un pedido`
          : `${name} coincide con un pedido`;

        try {
          await webPush.sendNotification(
            { endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth_key } },
            JSON.stringify({ requestId, title, body }),
            { TTL: 3600, timeout: 3500, vapidDetails: { subject, publicKey, privateKey } },
          );
        } catch (error) {
          const code = (error as { statusCode?: number } | null)?.statusCode;
          if (code === 404 || code === 410) {
            await admin.from("traveler_push_subscriptions").delete().eq("endpoint", device.endpoint)
              .eq("p256dh", device.p256dh).eq("auth_key", device.auth_key);
          }
        }
      }));
    }
  }
}
