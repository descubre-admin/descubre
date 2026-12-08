import type { Metadata } from "next";
import Link from "next/link";

import { createAdminClient } from "@/lib/supabase/admin";
import { getBrowserTravelerRequests } from "@/lib/travelerRequestBrowser";
import { getActiveLocalities } from "@/services/localityService";
import { retaToday, travelDateLabel } from "@/lib/travelerRequestMatching";
import { hashRequestToken } from "@/lib/travelerRequestsServer";

export const metadata: Metadata = {
  title: "Mis solicitudes de alojamiento",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function MyTravelerRequestsPage() {
  const entries = await getBrowserTravelerRequests();
  const hashes = entries.flatMap(({ token }) => hashRequestToken(token) ?? []);
  const { data, error } = hashes.length
    ? await createAdminClient().from("traveler_requests")
      .select("id,city_slug,token_hash,arrival,departure,guests,closed_at")
      .in("token_hash", hashes)
      .order("created_at", { ascending: false })
    : { data: [], error: null };
  if (error) throw new Error("Could not load saved traveler requests");

  const idByHash = new Map(entries.map(({ id, token }) => [hashRequestToken(token), id]));
  const requests = (data ?? []).filter((item) => idByHash.get(item.token_hash) === item.id);
  const localityNames = new Map((await getActiveLocalities()).map(({ slug, name }) => [slug, name]));
  const today = retaToday();

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-6">
      <Link href="/" className="text-sm font-semibold text-primary">Volver al inicio</Link>
      <header className="rounded-3xl bg-primary px-6 py-7 text-primary-foreground">
        <h1 className="text-3xl font-bold">Mis solicitudes</h1>
        <p className="mt-2">Consultá los pedidos que hiciste desde este navegador.</p>
      </header>
      {requests.length ? (
        <ul className="space-y-3">
          {requests.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
              <div>
                <h2 className="font-semibold">{travelDateLabel(item.arrival)} al {travelDateLabel(item.departure)}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {localityNames.get(item.city_slug) ?? item.city_slug} · {item.guests} {item.guests === 1 ? "huésped" : "huéspedes"} · {item.closed_at ? "Cerrada" : item.arrival < today ? "Vencida" : "Publicada"}
                </p>
              </div>
              <Link href={`/accommodations/request/manage?${new URLSearchParams({ id: item.id, localidad: item.city_slug })}`} className="text-sm font-bold text-primary">Ver solicitud</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-border bg-card p-5">Todavía no hay solicitudes guardadas en este navegador.</p>
      )}
      <Link href="/accommodations/request" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">
        Solicitar alojamiento
      </Link>
    </main>
  );
}
