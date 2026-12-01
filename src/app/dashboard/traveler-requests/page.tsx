import Link from "next/link";
import { markTravelerNoticesSeen, saveTravelerOutcome } from "@/actions/travelerFollowupActions";
import { TravelerPushControls } from "./TravelerPushControls";
import { redirect } from "next/navigation";

import { prepareTravelerProposal } from "@/actions/travelerRequestActions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { createAdminClient } from "@/lib/supabase/admin";
import { matchesTravelerRequest, retaToday, travelDateLabel } from "@/lib/travelerRequestMatching";
import { getOwnedAccommodationListings, getRequestOwner, requestColumns } from "@/lib/travelerRequestsServer";

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
const field = "mt-1 block w-full rounded-xl border border-border bg-background px-3 py-2";

export default async function TravelerRequestsDashboard({ searchParams }: {
  searchParams: Promise<{ error?: string; page?: string; pedido?: string }>;
}) {
  const { error: notice, page, pedido } = await searchParams;
  const ownerId = await getRequestOwner();
  if (!ownerId) redirect("/dashboard");

  const listings = await getOwnedAccommodationListings(ownerId);
  const admin = createAdminClient();
  const pageSize = 40;
  const pageNumber = Math.min(Math.max(Number.parseInt(page ?? "1", 10) || 1, 1), 1000);
  const offset = (pageNumber - 1) * pageSize;
  const focused = typeof pedido === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(pedido) ? pedido : null;
  let requestsQuery = admin.from("traveler_requests").select(`${requestColumns},contact_limit,contacts_used`, { count: "exact" })
    .is("closed_at", null).gte("arrival", retaToday()).order("created_at", { ascending: false })
    .order("id");
  if (focused) requestsQuery = requestsQuery.eq("id", focused);
  const { data, error, count } = await requestsQuery.range(offset, offset + pageSize - 1);
  if (error) throw new Error("Could not load traveler requests");

  const requests = data ?? [];
  const { data: claims, error: claimsError } = requests.length
    ? await admin.from("traveler_request_claims").select("request_id,establishment_id,nightly_price")
      .eq("owner_id", ownerId).in("request_id", requests.map((request) => request.id))
    : { data: [], error: null };
  if (claimsError) throw new Error("Could not load traveler request claims");

  const claimed = new Map((claims ?? []).map((claim) => [claim.request_id, claim]));
  const matches = requests.flatMap((request) => {
    const claim = claimed.get(request.id);
    const options = listings.filter((listing) => (!claim || claim.establishment_id === listing.id) && matchesTravelerRequest(listing, request));
    return options.length ? [{ request, options, claim }] : [];
  });

  const [{ data: unseen }, { data: outcomes }] = await Promise.all([
    admin.from("traveler_request_notices").select("request_id").eq("owner_id", ownerId).is("seen_at", null)
      .order("created_at", { ascending: false }).limit(10),
    admin.from("traveler_request_claims")
      .select("request_id,nightly_price,outcome,traveler_requests(arrival,departure),establishments(name)")
      .eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(30),
  ]);
  const available = matches.filter(({ request, claim }) => !claim && request.contacts_used < request.contact_limit).length;
  const enabled = matches.filter(({ claim }) => Boolean(claim)).length;

  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <header>
        <h1 className="text-3xl font-bold">Solicitudes de viajeros</h1>
        <p className="mt-2 text-sm text-muted-foreground">Respondé a pedidos compatibles con tus alojamientos publicados en Reta.</p>
      </header>
      <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-bold">Avisos de pedidos nuevos</h2>
        <TravelerPushControls />
        {unseen?.length ? (
          <>
            <ul className="space-y-2 text-sm">
              {unseen.map((item) => <li key={item.request_id}><Link className="font-semibold text-primary" href={`?pedido=${item.request_id}`}>Ver pedido compatible</Link></li>)}
            </ul>
            <form action={markTravelerNoticesSeen}><button className="text-sm font-semibold text-primary">Marcar avisos como leídos</button></form>
          </>
        ) : <p className="text-sm text-muted-foreground">No tenés avisos nuevos.</p>}
      </section>
      {focused && <Link href="/dashboard/traveler-requests" className="inline-block text-sm font-semibold text-primary">Ver todos los pedidos</Link>}
      {notice && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{notice}</p>}
      {!matches.length && <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">No hay pedidos compatibles en esta página.</p>}
      {matches.length > 0 && (
        <p className="text-sm text-muted-foreground">
          En esta página: <strong className="text-foreground">{available} con cupo</strong> · <strong className="text-foreground">{enabled} con contacto habilitado para vos</strong>
        </p>
      )}
      {matches.map(({ request, options, claim }) => {
        const remaining = Math.max(0, request.contact_limit - request.contacts_used);
        return (
          <article key={request.id} className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold">Buscan alojamiento para {request.guests} {request.guests === 1 ? "persona" : "personas"}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{travelDateLabel(request.arrival)} al {travelDateLabel(request.departure)} · Hasta {money.format(request.budget)} por noche{request.has_pet ? " · Con mascota" : ""}</p>
            <p className={`mt-2 text-sm font-semibold ${claim || remaining > 0 ? "text-primary" : "text-muted-foreground"}`}>
              {claim ? "Ya habilitaste este contacto" : remaining === 0 ? "Cupos completos" : remaining === 1 ? "Queda 1 cupo de contacto" : `Quedan ${remaining} cupos de contacto`}
            </p>
            {!claim && remaining === 0 && (
              <p className="mt-1 text-sm text-muted-foreground">Podés responder si el viajero habilita más contactos.</p>
            )}
            {(claim || remaining > 0) && (
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-semibold text-primary">{claim ? "Volver a abrir propuesta" : "Preparar propuesta"}</summary>
                <form action={prepareTravelerProposal} className="mt-4 max-w-md space-y-3 text-sm">
                  <input type="hidden" name="request" value={request.id} />
                  <label className="block font-semibold">Alojamiento
                    <select name="listing" className={field}>
                      {options.map((listing) => <option key={listing.id} value={listing.id}>{listing.name}</option>)}
                    </select>
                  </label>
                  <label className="block font-semibold">Precio ofrecido por noche (ARS)
                    <input name="price" type="number" min={1} max={request.budget} defaultValue={claim?.nightly_price} required className={field} />
                  </label>
                  <label className="flex items-center gap-2"><input type="checkbox" name="available" value="yes" required /> Confirmo que tengo disponibilidad para esas fechas.</label>
                  <AuthSubmitButton idleLabel="Abrir WhatsApp" pendingLabel="Preparando…" />
                </form>
              </details>
            )}
          </article>
        );
      })}
      {Boolean(outcomes?.length) && (
        <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-bold">Seguimiento de propuestas</h2>
          <p className="text-sm text-muted-foreground">Últimas 30 propuestas · {outcomes?.filter((item) => item.outcome === "booked").length} reservas registradas.</p>
          {outcomes?.map((item) => {
            const trip = item.traveler_requests as unknown as { arrival: string; departure: string } | null;
            const listing = item.establishments as unknown as { name: string } | null;
            return (
              <form key={item.request_id} action={saveTravelerOutcome} className="flex flex-wrap items-end gap-3 border-t border-border pt-3 text-sm">
                <input type="hidden" name="request" value={item.request_id} />
                <p className="mr-auto"><strong>{listing?.name ?? "Alojamiento"}</strong><br />
                  {trip && <>{travelDateLabel(trip.arrival)} al {travelDateLabel(trip.departure)} · </>}
                  {money.format(item.nightly_price)} por noche
                </p>
                <label>Resultado
                  <select name="outcome" defaultValue={item.outcome ?? ""} required className={field}>
                    <option value="" disabled>Por actualizar</option>
                    <option value="replied">Respondí</option>
                    <option value="booked">Reservado</option>
                    <option value="not_booked">No se concretó</option>
                  </select>
                </label>
                <button className="rounded-xl border border-border px-3 py-2 font-semibold">Guardar</button>
              </form>
            );
          })}
        </section>
      )}
      {(count ?? 0) > pageSize && (
        <nav aria-label="Páginas de solicitudes" className="flex items-center gap-4 text-sm font-semibold">
          {pageNumber > 1 && <a href={`?page=${pageNumber - 1}`} className="text-primary">Anterior</a>}
          <span>Página {pageNumber}</span>
          {offset + pageSize < (count ?? 0) && <a href={`?page=${pageNumber + 1}`} className="text-primary">Siguiente</a>}
        </nav>
      )}
    </section>
  );
}
