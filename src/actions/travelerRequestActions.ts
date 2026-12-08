"use server";

import { randomBytes } from "node:crypto";
import { after } from "next/server";
import { notifyMatchingOwners } from "@/lib/travelerRequestNotices";
import { redirect } from "next/navigation";

import { createAdminClient } from "@/lib/supabase/admin";
import { getBrowserTravelerRequests, rememberTravelerRequest } from "@/lib/travelerRequestBrowser";
import { getSiteUrl } from "@/lib/siteUrl";
import { matchesTravelerRequest, travelDateLabel } from "@/lib/travelerRequestMatching";
import { getOpenRequest, getOwnedAccommodationListings, getRequestOwner, hashRequestToken } from "@/lib/travelerRequestsServer";
import { getPublicEstablishmentPath } from "@/utils/publicEstablishmentPath";

const travelerPath = "/accommodations/request";
const ownerPath = "/dashboard/traveler-requests";

function value(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function formError(path: string, error: string): never {
  const params = new URLSearchParams({ error });
  redirect(path + "?" + params);
}

function validDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + "T00:00:00Z");
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
}

export type TravelerRequestFormState = {
  message: string;
  field?: "citySlug" | "travelerName" | "arrival" | "departure" | "guests" | "budget" | "whatsapp" | "consent";
};

export async function submitTravelerRequest(
  _previous: TravelerRequestFormState | null,
  form: FormData,
): Promise<TravelerRequestFormState> {
  const citySlug = value(form, "citySlug");
  const name = value(form, "travelerName");
  const arrival = value(form, "arrival");
  const departure = value(form, "departure");
  const guests = Number(value(form, "guests"));
  const budget = Number(value(form, "budget"));
  const whatsapp = value(form, "whatsapp").replace(/[+ ().-]/g, "");

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(citySlug) || citySlug.length > 120)
    return { field: "citySlug", message: "Elegí una localidad." };
  if (!name || name.length > 80)
    return { field: "travelerName", message: "Ingresá tu nombre." };
  if (!validDate(arrival))
    return { field: "arrival", message: "Ingresá una fecha de llegada válida." };
  if (!validDate(departure) || departure <= arrival || Date.parse(departure) - Date.parse(arrival) > 90 * 86400000)
    return { field: "departure", message: "Elegí una salida posterior a la llegada, con una estadía de hasta 90 noches." };
  if (!Number.isInteger(guests) || guests < 1 || guests > 50)
    return { field: "guests", message: "Ingresá entre 1 y 50 huéspedes." };
  if (!Number.isInteger(budget) || budget < 1 || budget > 100000000)
    return { field: "budget", message: "Ingresá un presupuesto válido por noche." };
  if (!/^[1-9][0-9]{9,14}$/.test(whatsapp))
    return { field: "whatsapp", message: "Revisá el número de WhatsApp. Incluí el código de país y de área." };
  if (value(form, "consent") !== "yes")
    return { field: "consent", message: "Marcá la autorización de contacto para publicar." };

  const token = randomBytes(32).toString("hex");
  const { data: requestId, error } = await createAdminClient().rpc("create_local_traveler_request", {
    request_token_hash: hashRequestToken(token),
    request_arrival: arrival,
    request_departure: departure,
    request_guests: guests,
    request_budget: budget,
    request_has_pet: value(form, "pet") === "yes",
    request_whatsapp: whatsapp,
    request_name: name,
    request_city_slug: citySlug,
  });
  if (error) {
    if (error.message.includes("INVALID_TRAVEL_CITY")) return { field: "citySlug", message: "Elegí una localidad disponible." };
    if (error.message.includes("INVALID_TRAVEL_DATES")) return { field: "arrival", message: "Elegí una fecha de entrada entre hoy y los próximos 365 días." };
    if (error.message.includes("TRAVEL_REQUEST_LIMIT")) return { message: "Este WhatsApp alcanzó el límite de 10 pedidos en las últimas 24 horas." };
    return { message: "No pudimos publicar tu pedido. Volvé a intentar." };
  }
  if (typeof requestId !== "string") return { message: "No pudimos publicar tu pedido. Volvé a intentar." };

  await rememberTravelerRequest(requestId, token);
  after(async () => {
    try {
      await notifyMatchingOwners(requestId);
    } catch {
      console.error("Could not deliver traveler request notices");
    }
  });
  redirect(travelerPath + "/manage?" + new URLSearchParams({ id: requestId, localidad: citySlug }));
}

export async function manageTravelerRequest(form: FormData) {
  const id = value(form, "id");
  const token = id
    ? (await getBrowserTravelerRequests()).find((entry) => entry.id === id)?.token ?? ""
    : value(form, "key");
  const hash = hashRequestToken(token);
  const operation = value(form, "operation");
  if (!hash || (operation !== "close" && operation !== "more")) redirect(travelerPath);

  const { data, error } = await createAdminClient().rpc("manage_traveler_request", {
    request_token_hash: hash,
    request_operation: operation,
  });
  const params = new URLSearchParams(id ? { id } : { key: token });
  params.set("localidad", value(form, "citySlug"));
  if (error || data !== true) params.set("error", "No pudimos actualizar el pedido. Revisá si sigue abierto.");
  redirect(travelerPath + "/manage?" + params);
}

export async function prepareTravelerProposal(form: FormData) {
  const ownerId = await getRequestOwner();
  if (!ownerId) redirect("/dashboard");
  const id = value(form, "request");
  const listingId = value(form, "listing");
  const price = Number(value(form, "price"));
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)
    || !Number.isInteger(price) || price < 1 || value(form, "available") !== "yes") {
    formError(ownerPath, "Confirmá la disponibilidad e ingresá el precio por noche.");
  }
  const [request, listings] = await Promise.all([getOpenRequest(id), getOwnedAccommodationListings(ownerId)]);
  const listing = listings.find((item) => item.id === listingId);
  if (!request || !listing || !matchesTravelerRequest(listing, request) || price > request.budget) {
    formError(ownerPath, "El pedido cambió o la propiedad y el precio ya no coinciden.");
  }
  const listingUrl = new URL(getPublicEstablishmentPath(listing.citySlug, listing.slug), getSiteUrl());
  const { data, error } = await createAdminClient().rpc("claim_traveler_request", {
    request_id: id,
    acting_owner: ownerId,
    listing_id: listingId,
    offered_price: price,
  });
  const contact = data as { whatsapp?: string } | null;
  if (error || typeof contact?.whatsapp !== "string" || !/^[1-9][0-9]{9,14}$/.test(contact.whatsapp)) {
    formError(ownerPath, "El pedido se cerró o ya se ocuparon los cupos. Actualizá la bandeja.");
  }
  const amount = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(price);
  const message = `Hola, vi tu pedido en Descubre. Tengo disponibilidad en ${listing.name} del ${travelDateLabel(request.arrival)} al ${travelDateLabel(request.departure)} para ${request.guests} personas, por $${amount} ARS la noche. ${request.has_pet ? "Aceptamos mascotas. " : ""}Te paso la ficha: ${listingUrl.href}`;
  redirect("https://wa.me/" + contact.whatsapp + "?" + new URLSearchParams({ text: message }));
}
