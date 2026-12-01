import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

import { getPublishedAccommodations } from "@/services/accommodationService";
import { getPublicEstablishmentPath } from "@/utils/publicEstablishmentPath";
import { notFound } from "next/navigation";

import { manageTravelerRequest } from "@/actions/travelerRequestActions";
import { createAdminClient } from "@/lib/supabase/admin";
import { retaToday, travelDateLabel } from "@/lib/travelerRequestMatching";
import { hashRequestToken } from "@/lib/travelerRequestsServer";

import { CopyRequestLink } from "./CopyRequestLink";

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

export const metadata: Metadata = { title: "Tu pedido de alojamiento", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function ManageTravelerRequestPage({ searchParams }: {
  searchParams: Promise<{ key?: string; error?: string }>;
}) {
  const { key, error } = await searchParams;
  const hash = typeof key === "string" && hashRequestToken(key);
  if (!hash) notFound();

  const admin = createAdminClient();
  const { data: item, error: readError } = await admin.from("traveler_requests")
    .select("id,arrival,departure,guests,contact_limit,contacts_used,closed_at").eq("token_hash", hash).maybeSingle();
  if (readError) throw new Error("Could not load traveler request");
  if (!item) notFound();

  const used = item.contacts_used;
  const expired = item.arrival < retaToday();
  const open = !item.closed_at && !expired;

  const nights = Math.round((Date.parse(item.departure) - Date.parse(item.arrival)) / 86400000);
  const { data: proposals, error: proposalsError } = await admin.from("traveler_request_claims")
    .select("establishment_id,nightly_price").eq("request_id", item.id).order("nightly_price").order("created_at");
  if (proposalsError) throw new Error("Could not load traveler proposals");
  const listings = proposals?.length ? await getPublishedAccommodations("reta") : [];
  const cards = (proposals ?? []).flatMap((proposal) => {
    const listing = listings.find((candidate) => candidate.id === proposal.establishment_id);
    return listing ? [{ proposal, listing }] : [];
  });

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <div className="space-y-4 rounded-3xl border border-border bg-card p-6 sm:p-8">
        <h1 className="text-3xl font-bold">{open ? "Tu pedido está publicado" : "Tu pedido está cerrado"}</h1>
        <p className="text-muted-foreground">{travelDateLabel(item.arrival)} al {travelDateLabel(item.departure)} · {item.guests} huéspedes</p>
        <p className="text-sm text-muted-foreground">{used} de {item.contact_limit} propietarios habilitados para contactarte.</p>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {open && (
          <>
            <p className="text-sm text-muted-foreground">Guardá la dirección de esta página para volver a tu pedido. El enlace es privado.</p>
            <CopyRequestLink />
            <form action={manageTravelerRequest} className="flex flex-wrap gap-2">
              <input type="hidden" name="key" value={key} />
              <button name="operation" value="close" className="rounded-xl border border-border px-4 py-2 font-semibold">Ya encontré alojamiento</button>
              {used >= item.contact_limit && item.contact_limit < 12 && (
                <button name="operation" value="more" className="rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground">Permitir 3 contactos más</button>
              )}
            </form>
          </>
        )}
        <Link href="/accommodations" className="inline-block text-sm font-semibold text-primary">Volver a alojamientos</Link>
      </div>
      <section className="mt-6 space-y-3">
        <h2 className="text-xl font-bold">Propuestas de alojamiento</h2>
        {cards.length === 0 && <p className="text-sm text-muted-foreground">Las propuestas aparecerán acá cuando un propietario confirme disponibilidad e indique un precio.</p>}
        {cards.map(({ proposal, listing }, index) => {
          const phone = listing.whatsapp?.replace(/\D/g, "") ?? "";
          const message = `Hola, vi tu propuesta para ${listing.name} en Descubre Reta. Me interesa para las fechas del ${travelDateLabel(item.arrival)} al ${travelDateLabel(item.departure)}.`;
          return (
            <article key={`${listing.id}-${index}`} className="flex flex-wrap gap-4 rounded-2xl border border-border bg-card p-4">
              {listing.coverImageUrl && (
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl">
                  <Image src={listing.coverImageUrl} alt={listing.coverImageAlt || listing.name} fill sizes="112px" className="object-cover" />
                </div>
              )}
              <div className="min-w-0 space-y-1">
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
    </main>
  );
}
