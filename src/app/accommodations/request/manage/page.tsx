import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

import { getPublishedAccommodations } from "@/services/accommodationService";
import { getPublicEstablishmentPath } from "@/utils/publicEstablishmentPath";
import { notFound, redirect } from "next/navigation";

import { manageTravelerRequest } from "@/actions/travelerRequestActions";
import { createAdminClient } from "@/lib/supabase/admin";
import { getBrowserTravelerRequests } from "@/lib/travelerRequestBrowser";
import { getActiveLocalities } from "@/services/localityService";
import { retaToday, travelDateLabel } from "@/lib/travelerRequestMatching";
import { hashRequestToken } from "@/lib/travelerRequestsServer";

import { CopyRequestLink } from "./CopyRequestLink";

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

export const metadata: Metadata = { title: "Tu pedido de alojamiento", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function ManageTravelerRequestPage({ searchParams }: {
  searchParams: Promise<{ id?: string; key?: string; error?: string; localidad?: string }>;
}) {
  const { id, key, error, localidad } = await searchParams;
  const token = typeof id === "string"
    ? (await getBrowserTravelerRequests()).find((entry) => entry.id === id)?.token
    : key;
  const hash = typeof token === "string" && hashRequestToken(token);
  if (!hash) notFound();

  const admin = createAdminClient();
  const { data: item, error: readError } = await admin.from("traveler_requests")
    .select("id,city_slug,arrival,departure,guests,budget,has_pet,traveler_name,contact_limit,contacts_used,closed_at").eq("token_hash", hash).maybeSingle();
  if (readError) throw new Error("Could not load traveler request");
  if (!item || (id && item.id !== id)) notFound();

  if (localidad !== item.city_slug) {
    const params = new URLSearchParams(id ? { id } : { key: token });
    params.set("localidad", item.city_slug);
    if (error) params.set("error", error);
    redirect(`/accommodations/request/manage?${params}`);
  }

  const used = item.contacts_used;
  const expired = item.arrival < retaToday();
  const open = !item.closed_at && !expired;

  const nights = Math.round((Date.parse(item.departure) - Date.parse(item.arrival)) / 86400000);
  const { data: proposals, error: proposalsError } = await admin.from("traveler_request_claims")
    .select("establishment_id,nightly_price").eq("request_id", item.id).order("nightly_price").order("created_at");
  if (proposalsError) throw new Error("Could not load traveler proposals");
  const locality = (await getActiveLocalities()).find(({ slug }) => slug === item.city_slug);
  const listings = proposals?.length ? await getPublishedAccommodations(item.city_slug) : [];
  const cards = (proposals ?? []).flatMap((proposal) => {
    const listing = listings.find((candidate) => candidate.id === proposal.establishment_id);
    return listing ? [{ proposal, listing }] : [];
  });

  return (
    <main className="mx-auto max-w-5xl space-y-5 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap justify-between gap-3 text-sm font-semibold text-primary">
        <Link href="/accommodations/request/mine">Mis solicitudes</Link>
        <Link href={`/localidades/${encodeURIComponent(item.city_slug)}/alojamientos`}>Volver a alojamientos</Link>
      </div>
      <header className="rounded-3xl bg-primary px-6 py-8 text-primary-foreground sm:px-10">
        <h1 className="text-3xl font-bold sm:text-4xl">
          {open ? "Tu pedido está publicado" : item.closed_at ? "Tu pedido está cerrado" : "Tu pedido venció"}
        </h1>
        {open && <p className="mt-3">{item.traveler_name ? `${item.traveler_name}, los` : "Los"} alojamientos compatibles pueden enviarte propuestas por WhatsApp.</p>}
      </header>
      {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)]">
        <aside className="space-y-3 rounded-3xl border border-border bg-muted p-5 sm:p-6">
          <h2 className="text-xl font-bold">Tu estadía</h2>
          <p className="text-sm">{travelDateLabel(item.arrival)} al {travelDateLabel(item.departure)} · {nights} {nights === 1 ? "noche" : "noches"}</p>
          <p className="text-sm">{locality?.name ?? item.city_slug} · {item.guests} {item.guests === 1 ? "huésped" : "huéspedes"} · {item.has_pet ? "Con mascota" : "Sin mascota"}</p>
          <p className="text-sm">Hasta {money.format(item.budget)} por noche</p>
          <p className="text-sm text-muted-foreground">{used} de {item.contact_limit} propietarios habilitados para contactarte.</p>
          {open && (
            <>
              {id ? (
                <p className="text-sm text-muted-foreground">Volvé a este pedido desde Mis solicitudes en este navegador.</p>
              ) : <CopyRequestLink />}
              <form action={manageTravelerRequest} className="flex flex-wrap gap-2">
                <input type="hidden" name="citySlug" value={item.city_slug} />
                <input type="hidden" name={id ? "id" : "key"} value={id ?? key} />
                <button name="operation" value="close" className="rounded-xl border border-border bg-card px-4 py-2 font-semibold">Ya encontré alojamiento</button>
                {used >= item.contact_limit && item.contact_limit < 12 && (
                  <button name="operation" value="more" className="rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground">Permitir 3 contactos más</button>
                )}
              </form>
            </>
          )}
        </aside>
        <section className="space-y-3 rounded-3xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-xl font-bold">Propuestas de alojamiento</h2>
          {cards.length === 0 && (
            <div className="rounded-xl border border-dashed border-border bg-muted p-4">
              <p className="font-semibold">{open ? "Estamos esperando propuestas" : "No hay propuestas para este pedido"}</p>
              {open && <p className="mt-1 text-sm text-muted-foreground">Cuando un alojamiento confirme disponibilidad y precio, lo vas a ver acá.</p>}
            </div>
          )}
          {cards.map(({ proposal, listing }, index) => {
            const phone = listing.whatsapp?.replace(/\D/g, "") ?? "";
            const message = `Hola, vi tu propuesta para ${listing.name} en Descubre. Me interesa para las fechas del ${travelDateLabel(item.arrival)} al ${travelDateLabel(item.departure)}.`;
            return (
              <article key={`${listing.id}-${index}`} className="overflow-hidden rounded-2xl border border-border bg-card">
                {listing.coverImageUrl && (
                  <div className="relative aspect-video w-full overflow-hidden bg-muted">
                    <Image src={listing.coverImageUrl} alt={listing.coverImageAlt || listing.name} fill sizes="(max-width: 767px) 90vw, 550px" className="object-cover" />
                  </div>
                )}
                <div className="min-w-0 space-y-1 p-4">
                  <h3 className="font-bold">{listing.name}</h3>
                  <p className="text-sm">{money.format(proposal.nightly_price)} por noche</p>
                  <p className="text-sm font-semibold">{money.format(proposal.nightly_price * nights)} por {nights} {nights === 1 ? "noche" : "noches"}</p>
                  <div className="flex flex-wrap gap-3 pt-1 text-sm font-semibold text-primary">
                    <Link href={getPublicEstablishmentPath(listing.citySlug, listing.slug)}>Ver ficha</Link>
                    {open && /^[1-9][0-9]{9,14}$/.test(phone) && (
                      <a href={`https://wa.me/${phone}?${new URLSearchParams({ text: message })}`} target="_blank" rel="noreferrer">Consultar por WhatsApp</a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
}
