import Link from "next/link";
import { markTravelerNoticesSeen, saveTravelerOutcome } from "@/actions/travelerFollowupActions";
import { TravelerPushControls } from "./TravelerPushControls";
import { redirect } from "next/navigation";

import { prepareTravelerProposal } from "@/actions/travelerRequestActions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { createAdminClient } from "@/lib/supabase/admin";
import { getTravelerRequestMatch, retaToday, travelDateLabel, type TravelerRequest } from "@/lib/travelerRequestMatching";
import type { AccommodationListing } from "@/types/accommodationListing";
import { getOwnedAccommodationListings, getRequestOwner, requestColumns } from "@/lib/travelerRequestsServer";

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
const field = "mt-1 block w-full rounded-xl border border-border bg-background px-3 py-2";

type OpenRequest = TravelerRequest & { contact_limit: number; contacts_used: number };
type Claim = { request_id: string; establishment_id: string; nightly_price: number };
type MatchOption = { listing: AccommodationListing; match: NonNullable<ReturnType<typeof getTravelerRequestMatch>> };
type VisibleRequest = { request: OpenRequest; options: MatchOption[]; claim?: Claim };

async function loadCompatibleRequests(
  admin: ReturnType<typeof createAdminClient>,
  ownerId: string,
  listings: AccommodationListing[],
  offset: number,
  pageSize: number,
  focused: string | null,
) {
  const today = retaToday();
  const batchSize = 100;
  const visible: VisibleRequest[] = [];
  if (!listings.length) return { matches: visible, hasNext: false };
  let toSkip = offset;

  for (let start = 0; ; start += batchSize) {
    let query = admin.from("traveler_requests")
      .select(`${requestColumns},contact_limit,contacts_used`)
      .is("closed_at", null).gte("arrival", today)
      .order("created_at", { ascending: false }).order("id");
    if (focused) query = query.eq("id", focused);

    const { data, error } = await query.range(start, start + batchSize - 1).returns<OpenRequest[]>();
    if (error) throw new Error("Could not load traveler requests");
    const requests = data ?? [];
    const candidates = requests.flatMap((request) => {
      const options = listings.flatMap((listing) => {
        const match = getTravelerRequestMatch(listing, request);
        return match ? [{ listing, match }] : [];
      });
      return options.length ? [{ request, options }] : [];
    });

    if (candidates.length) {
      const { data: claims, error: claimsError } = await admin.from("traveler_request_claims")
        .select("request_id,establishment_id,nightly_price")
        .eq("owner_id", ownerId)
        .in("request_id", candidates.map(({ request }) => request.id))
        .returns<Claim[]>();
      if (claimsError) throw new Error("Could not load traveler request claims");

      const claimed = new Map((claims ?? []).map((claim) => [claim.request_id, claim]));
      for (const candidate of candidates) {
        const claim = claimed.get(candidate.request.id);
        const options = claim
          ? candidate.options.filter(({ listing }) => listing.id === claim.establishment_id)
          : candidate.options;
        if (!options.length) continue;
        if (toSkip > 0) {
          toSkip--;
          continue;
        }
        if (visible.length === pageSize) return { matches: visible, hasNext: true };
        visible.push({ request: candidate.request, options, claim });
      }
    }
    if (focused || requests.length < batchSize) return { matches: visible, hasNext: false };
  }
}

export default async function TravelerRequestsDashboard({ searchParams }: {
  searchParams: Promise<{ error?: string; page?: string; pedido?: string }>;
}) {
  const { error: notice, page, pedido } = await searchParams;
  const ownerId = await getRequestOwner();
  if (!ownerId) redirect("/dashboard");

  const listings = await getOwnedAccommodationListings(ownerId);
  const admin = createAdminClient();
  const pageSize = 12;
  const focused = typeof pedido === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(pedido) ? pedido : null;
  const pageNumber = focused ? 1 : Math.min(Math.max(Number.parseInt(page ?? "1", 10) || 1, 1), 1000);
  const offset = (pageNumber - 1) * pageSize;
  const [{ matches, hasNext }, { data: unseen }, { data: outcomes }] = await Promise.all([
    loadCompatibleRequests(admin, ownerId, listings, offset, pageSize, focused),
    admin.from("traveler_request_notices").select("request_id").eq("owner_id", ownerId).is("seen_at", null)
      .order("created_at", { ascending: false }).limit(10),
    admin.from("traveler_request_claims")
      .select("request_id,nightly_price,outcome,traveler_requests(arrival,departure),establishments(name)")
      .eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(30),
  ]);
  const available = matches.filter(({ request, claim }) => !claim && request.contacts_used < request.contact_limit).length;
  const enabled = matches.filter(({ claim }) => Boolean(claim)).length;
  const newRequests = new Set((unseen ?? []).map(({ request_id }) => request_id));

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <header className="rounded-3xl bg-primary p-6 text-primary-foreground sm:p-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Solicitudes de viajeros</h1>
        <p className="mt-2 max-w-2xl">Encontrá pedidos para tus alojamientos en Reta y enviá una propuesta por WhatsApp.</p>
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <section aria-labelledby="requests-heading" className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="requests-heading" className="text-xl font-bold">{focused ? "Detalle del pedido" : "Pedidos compatibles"}</h2>
            {focused && <Link href="/dashboard/traveler-requests" className="text-sm font-semibold text-primary">Ver todos los pedidos</Link>}
          </div>
          {notice && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{notice}</p>}
          {!matches.length && (
            <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
              {focused ? "Este pedido ya no está disponible para tus alojamientos." : pageNumber > 1 ? "No hay más pedidos en esta página." : "Por ahora no hay pedidos compatibles con tus alojamientos."}
            </p>
          )}
          {matches.length > 0 && (
            <p className="text-sm text-muted-foreground">
              En esta página · <strong className="text-foreground">{available} con cupo</strong> · <strong className="text-foreground">{enabled} con contacto habilitado</strong>
            </p>
          )}
          {matches.map(({ request, options, claim }) => {
            const remaining = Math.max(0, request.contact_limit - request.contacts_used);
            const nights = (Date.parse(request.departure) - Date.parse(request.arrival)) / 86_400_000;
            const flexible = options.every(({ match }) => match.kind === "flexible");
            return (
              <article key={request.id} className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="space-y-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-xl font-bold">{request.guests} {request.guests === 1 ? "huésped" : "huéspedes"}</h3>
                    <div className="flex flex-wrap gap-2 text-xs font-semibold">
                      {newRequests.has(request.id) && <span className="rounded-full bg-primary/10 px-3 py-1 text-primary">Nuevo</span>}
                      {flexible && <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-900">Presupuesto cercano</span>}
                    </div>
                  </div>
                  <dl className="grid gap-3 rounded-xl bg-muted p-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-muted-foreground">Estadía</dt>
                      <dd className="font-semibold">{travelDateLabel(request.arrival)} al {travelDateLabel(request.departure)}</dd>
                      <dd>{nights} {nights === 1 ? "noche" : "noches"}{request.has_pet ? " · Con mascota" : ""}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Presupuesto máximo</dt>
                      <dd className="text-base font-bold">{money.format(request.budget)} <span className="text-sm font-normal">por noche</span></dd>
                    </div>
                  </dl>
                  {flexible && (
                    <p className="text-sm text-muted-foreground">{options.length === 1 && options[0].match.nightly !== null && <>Tu tarifa publicada es de <strong>{money.format(options[0].match.nightly)}</strong> por noche. </>}
                      Si te sirve, podés ofrecer una tarifa especial hasta el máximo indicado.</p>
                  )}
                  <p className={`text-sm font-semibold ${claim || remaining > 0 ? "text-primary" : "text-muted-foreground"}`}>
                    {claim ? "Contacto habilitado" : remaining === 0 ? "Cupos completos" : remaining === 1 ? "Queda 1 cupo de contacto" : `Quedan ${remaining} cupos de contacto`}
                  </p>
                </div>
                {(claim || remaining > 0) && (
                  <details className="border-t border-border p-5">
                    <summary className="cursor-pointer text-sm font-bold text-primary">{claim ? "Volver a abrir propuesta" : "Preparar propuesta"}</summary>
                    <form action={prepareTravelerProposal} className="mt-4 max-w-lg space-y-3 text-sm">
                      <input type="hidden" name="request" value={request.id} />
                      <label className="block font-semibold">Alojamiento
                        <select name="listing" className={field}>
                          {options.map(({ listing, match }) => (
                            <option key={listing.id} value={listing.id}>
                              {listing.name}{match.nightly !== null ? ` · ${money.format(match.nightly)} publicado` : ""}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block font-semibold">Precio ofrecido por noche (ARS)
                        <input name="price" type="number" min={1} max={request.budget} defaultValue={claim?.nightly_price} required className={field} />
                      </label>
                      <label className="flex items-start gap-2"><input type="checkbox" name="available" value="yes" required className="mt-1" /> Confirmo que tengo disponibilidad para esas fechas.</label>
                      <AuthSubmitButton idleLabel="Abrir WhatsApp" pendingLabel="Preparando…" />
                    </form>
                  </details>
                )}
              </article>
            );
          })}
          {(pageNumber > 1 || hasNext) && (
            <nav aria-label="Páginas de solicitudes" className="flex items-center gap-4 text-sm font-semibold">
              {pageNumber > 1 && <Link href={`?page=${pageNumber - 1}`} className="text-primary">Anterior</Link>}
              <span>Página {pageNumber}</span>
              {hasNext && <Link href={`?page=${pageNumber + 1}`} className="text-primary">Siguiente</Link>}
            </nav>
          )}
        </section>
        <aside className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-lg font-bold">Avisos de pedidos</h2>
          <TravelerPushControls />
          {unseen?.length ? (
            <>
              <ul className="divide-y divide-border text-sm">
                {unseen.map((item) => <li key={item.request_id} className="py-2"><Link className="font-semibold text-primary" href={`?pedido=${item.request_id}`}>Ver pedido nuevo</Link></li>)}
              </ul>
              <form action={markTravelerNoticesSeen}><button className="text-sm font-semibold text-primary">Marcar avisos como leídos</button></form>
            </>
          ) : <p className="text-sm text-muted-foreground">No tenés avisos nuevos.</p>}
        </aside>
      </div>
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
    </section>
  );
}
