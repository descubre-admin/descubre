import { createHash } from "node:crypto";
import webPush from "web-push";

import { createAdminClient } from "@/lib/supabase/admin";
import { findPublishedAccommodationsByCity } from "@/repositories/accommodationRepository";
import { getTravelerRequestMatch, travelDateLabel, type TravelerRequest } from "@/lib/travelerRequestMatching";
import { getActiveLocalities } from "@/services/localityService";
import { getOpenRequest } from "@/lib/travelerRequestsServer";

export const pushConfigurationError = "PUSH_NOT_CONFIGURED";

export function getTravelerPushConfiguration() {
  const publicKey = process.env.NEXT_PUBLIC_TRAVELER_PUSH_PUBLIC_KEY?.trim();
  const privateKey = process.env.TRAVELER_PUSH_PRIVATE_KEY?.trim();
  const subject = process.env.TRAVELER_PUSH_SUBJECT?.trim();
  return publicKey && privateKey && subject ? { publicKey, privateKey, subject } : null;
}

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
  const admin = createAdminClient();
  const lease = new Date(Date.now() + 10 * 60_000).toISOString();
  const { data: job, error } = await admin.from("traveler_notice_jobs")
    .update({ available_at: lease }).eq("request_id", requestId)
    .lte("available_at", new Date().toISOString()).select("available_at").maybeSingle();
  if (error) throw new Error("Could not claim traveler notice job");
  if (!job) return;

  try {
    await deliverMatchingOwnerNotices(requestId);
    const { error: finishError } = await admin.from("traveler_notice_jobs").delete()
      .eq("request_id", requestId).eq("available_at", job.available_at);
    if (finishError) throw new Error("Could not finish traveler notice job");
    await admin.from("traveler_push_deliveries").delete().eq("request_id", requestId);
  } catch (failure) {
    const message = failure instanceof Error ? failure.message : "Could not deliver traveler notices";
    const { error: retryError } = await admin.from("traveler_notice_jobs")
      .update({ available_at: new Date().toISOString(), last_error: message })
      .eq("request_id", requestId).eq("available_at", job.available_at);
    if (retryError) console.error("Could not update traveler notice retry state", retryError.code);
    throw failure;
  }
}

async function deliverMatchingOwnerNotices(requestId: string) {
  const request: TravelerRequest | null = await getOpenRequest(requestId);
  if (!request) return;

  const [listings, localities] = await Promise.all([findPublishedAccommodationsByCity(request.city_slug), getActiveLocalities()]);
  const locality = localities.find(({ slug }) => slug === request.city_slug);
  const admin = createAdminClient();
  const ownerMatches = new Map<string, { name: string; flexible: boolean }[]>();
  const budget = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(request.budget);
  const group = request.guests === 1 ? "1 huésped" : `${request.guests} huéspedes`;
  const body = `${locality?.name ?? request.city_slug} · ${travelDateLabel(request.arrival)} al ${travelDateLabel(request.departure)} · ${group}\nHasta ${budget} por noche${request.has_pet ? " · Con mascota" : ""}`;

  const matches = new Map(listings.flatMap((listing) => {
    const match = getTravelerRequestMatch(listing, request);
    return match ? [[listing.id, { name: listing.name.trim().replace(/\s+/g, " "), flexible: match.kind === "flexible" }] as const] : [];
  }));
  const matchedIds = [...matches.keys()];
  for (let offset = 0; offset < matchedIds.length; offset += 100) {
    const { data: members, error } = await admin.from("establishment_members")
      .select("user_id,establishment_id").in("establishment_id", matchedIds.slice(offset, offset + 100))
      .eq("role", "owner");
    if (error) throw new Error("Could not read listing memberships for traveler notices");
    for (const { user_id, establishment_id } of members ?? []) {
      const option = matches.get(establishment_id);
      if (!option) continue;
      const options = ownerMatches.get(user_id) ?? [];
      options.push(option);
      ownerMatches.set(user_id, options);
    }
  }

  const owners = [...ownerMatches.keys()];
  const pushConfiguration = getTravelerPushConfiguration();
  let pushBlocked = false;
  let failedDeliveries = false;
  for (let offset = 0; offset < owners.length; offset += 50) {
    const { data: profiles, error: profileError } = await admin.from("profiles")
      .select("id").in("id", owners.slice(offset, offset + 50)).eq("account_status", "active");
    if (profileError) throw new Error("Could not read active owners for traveler notices");
    const batch = (profiles ?? []).map(({ id }) => ({ owner_id: id, request_id: requestId }));
    if (!batch.length) continue;
    const { error } = await admin.from("traveler_request_notices")
      .upsert(batch, { onConflict: "owner_id,request_id", ignoreDuplicates: true });
    if (error) throw new Error("Could not save traveler notices");

    const notified = batch.map(({ owner_id }) => owner_id);
    const { data: subscriptions, error: pushError } = await admin.from("traveler_push_subscriptions")
      .select("owner_id,endpoint,p256dh,auth_key").in("owner_id", notified);
    if (pushError) throw new Error("Could not read push subscriptions");

    const eligibleDevices = (subscriptions ?? []).filter(({ endpoint }) => isSupportedPushEndpoint(endpoint));
    if (!pushConfiguration) {
      pushBlocked ||= eligibleDevices.length > 0;
      continue;
    }

    const devices = eligibleDevices.map((device) => ({
      ...device,
      hash: createHash("sha256").update(JSON.stringify([device.owner_id, device.endpoint, device.p256dh, device.auth_key])).digest("hex"),
    }));
    for (let cursor = 0; cursor < devices.length; cursor += 12) {
      const group = devices.slice(cursor, cursor + 12);
      const { data: receipts, error: receiptError } = await admin.from("traveler_push_deliveries")
        .select("subscription_hash").eq("request_id", requestId).in("subscription_hash", group.map(({ hash }) => hash));
      if (receiptError) throw new Error("Could not read traveler push receipts");
      const delivered = new Set((receipts ?? []).map(({ subscription_hash }) => subscription_hash));

      await Promise.all(group.map(async (device) => {
        if (delivered.has(device.hash)) return;
        const options = ownerMatches.get(device.owner_id);
        if (!options?.length) return;
        const flexible = options.every((option) => option.flexible);
        const name = Array.from(options[0].name || "Tu alojamiento").slice(0, 52).join("");
        const title = flexible
          ? "Descubre · Pedido con presupuesto cercano"
          : options.length > 1
            ? "Nuevo pedido para tus alojamientos"
            : `${name} coincide con un pedido`;
        const message = flexible ? body + "\nPodés ofrecer una tarifa especial." : body;

        try {
          await webPush.sendNotification(
            { endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth_key } },
            JSON.stringify({ requestId, title, body: message }),
            { TTL: 3600, timeout: 3500, vapidDetails: pushConfiguration },
          );
          const { error: receiptError } = await admin.from("traveler_push_deliveries")
            .upsert({ request_id: requestId, subscription_hash: device.hash }, { ignoreDuplicates: true });
          if (receiptError) failedDeliveries = true;
        } catch (error) {
          const code = (error as { statusCode?: number } | null)?.statusCode;
          if (code === 404 || code === 410) {
            const { error: removeError } = await admin.from("traveler_push_subscriptions").delete().eq("endpoint", device.endpoint)
              .eq("p256dh", device.p256dh).eq("auth_key", device.auth_key);
            if (removeError) failedDeliveries = true;
          } else failedDeliveries = true;
        }
      }));
    }
  }
  if (pushBlocked) throw new Error(pushConfigurationError);
  if (failedDeliveries) throw new Error("One or more traveler push deliveries failed");
}
