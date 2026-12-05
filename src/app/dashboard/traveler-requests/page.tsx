import { Bell, ChevronRight } from "lucide-react";
import Link from "next/link";
import { openTravelerProposalWhatsApp } from "@/actions/travelerRequestActions";
import { markTravelerNoticesSeen, saveTravelerOutcome } from "@/actions/travelerFollowupActions";
import { TravelerPushControls } from "./TravelerPushControls";
import { redirect } from "next/navigation";

import { TravelerProposalForm } from "./TravelerProposalForm";
import { createAdminClient } from "@/lib/supabase/admin";
import { getTravelerRequestMatch, retaToday, travelDateLabel, type TravelerRequest } from "@/lib/travelerRequestMatching";
import type { AccommodationListing } from "@/types/accommodationListing";
import { getOwnedAccommodationListings, getRequestOwner, requestColumns } from "@/lib/travelerRequestsServer";

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
const field = "mt-1 block w-full rounded-xl border border-border bg-background px-3 py-2";

type OpenRequest = TravelerRequest & { contact_limit: number; contacts_used: number };
type UnreadNotice = {
  request_id: string;
  traveler_requests: Pick<TravelerRequest, "arrival" | "departure" | "guests" | "budget">;
};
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
        if (!options.length || (!focused && (claim || candidate.request.contacts_used >= candidate.request.contact_limit))) continue;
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
  searchParams: Promise<{ error?: string; page?: string; pedido?: string; vista?: string; publicada?: string }>;
}) {
  const { error: notice, page, pedido, vista, publicada } = await searchParams;
  const ownerId = await getRequestOwner();
  if (!ownerId) redirect("/dashboard");

  const listings = await getOwnedAccommodationListings(ownerId);
  const admin = createAdminClient();
  const pageSize = 12;
  const focused = typeof pedido === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(pedido) ? pedido : null;
  const pageNumber = focused ? 1 : Math.min(Math.max(Number.parseInt(page ?? "1", 10) || 1, 1), 1000);
  const offset = (pageNumber - 1) * pageSize;
  const proposalsView = vista === "propuestas" && !focused;
  const today = retaToday();
  if (focused) {
    const { error } = await admin.from("traveler_request_notices")
      .update({ seen_at: new Date().toISOString() })
      .eq("owner_id", ownerId).eq("request_id", focused).is("seen_at", null);
    if (error) console.error("Could not mark traveler notice as seen");
  }
  const [{ matches, hasNext }, { data: unseen, count: unread }, { data: outcomes }] = await Promise.all([
    proposalsView ? { matches: [], hasNext: false } : loadCompatibleRequests(admin, ownerId, listings, offset, pageSize, focused),
    admin.from("traveler_request_notices")
      .select("request_id,traveler_requests!inner(arrival,departure,guests,budget)", { count: "exact" })
      .eq("owner_id", ownerId).is("seen_at", null)
      .is("traveler_requests.closed_at", null).gte("traveler_requests.arrival", retaToday())
      .order("created_at", { ascending: false }).limit(10).returns<UnreadNotice[]>(),
    proposalsView ? admin.from("traveler_request_claims")
      .select("request_id,nightly_price,outcome,traveler_requests(arrival,departure,closed_at),establishments(name)")
      .eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(30) : { data: [] },
  ]);
  const newRequests = new Set((unseen ?? []).map(({ request_id }) => request_id));

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <header className="rounded-3xl bg-primary p-6 text-primary-foreground sm:p-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Solicitudes de viajeros</h1>
        <p className="mt-2 max-w-2xl">Encontrá pedidos para tus alojamientos en Reta, publicá una propuesta y contactá al viajero.</p>
      </header>
      <nav aria-label="Vistas de solicitudes" className="flex flex-wrap gap-2">
        <Link href="/dashboard/traveler-requests" aria-current={!proposalsView ? "page" : undefined} className={`rounded-xl px-4 py-2.5 text-sm font-bold ${!proposalsView ? "bg-primary text-primary-foreground" : "border border-border bg-card"}`}>Para responder {Boolean(unread) && <span aria-label={`${unread} avisos sin leer`}>· {unread}</span>}</Link>
        <Link href="?vista=propuestas" aria-current={proposalsView ? "page" : undefined} className={`rounded-xl px-4 py-2.5 text-sm font-bold ${proposalsView ? "bg-primary text-primary-foreground" : "border border-border bg-card"}`}>Mis propuestas</Link>
      </nav>
      {notice && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{notice}</p>}
      {publicada === "1" && matches.some(({ claim }) => claim) && (
        <p role="status" className="rounded-xl bg-primary/10 p-3 text-sm font-semibold text-primary">Tu propuesta ya está visible para el viajero.</p>
      )}
      {!proposalsView && (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <section aria-labelledby="requests-heading" className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="requests-heading" className="text-xl font-bold">{focused ? "Detalle del pedido" : "Pedidos compatibles"}</h2>
              {focused && <Link href="/dashboard/traveler-requests" className="text-sm font-semibold text-primary">Volver a todos los pedidos</Link>}
            </div>
            {!matches.length && (
              <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
                {focused ? "Este pedido ya no está disponible para tus alojamientos." : pageNumber > 1 ? "No hay más pedidos en esta página." : "Por ahora no hay pedidos compatibles con cupo para responder."}
              </p>
            )}
            {matches.map(({ request, options, claim }) => {
              const remaining = Math.max(0, request.contact_limit - request.contacts_used);
              const nights = (Date.parse(request.departure) - Date.parse(request.arrival)) / 86_400_000;

              return (
                <article key={request.id} className="overflow-hidden rounded-2xl border border-border bg-card">
                  <div className="space-y-4 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="text-xl font-bold">{request.guests} {request.guests === 1 ? "huésped" : "huéspedes"}</h3>
                      {newRequests.has(request.id) && <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Nuevo</span>}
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
                    <ul aria-label="Tus alojamientos compatibles" className="divide-y divide-border rounded-xl border border-border">
                      {options.map(({ listing, match }) => (
                        <li key={listing.id} className="space-y-1 px-3 py-2.5 text-sm">
                          <div className="flex flex-wrap items-center gap-2">
                            <strong>{listing.name}</strong>
                            {match.kind === "flexible" && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">Presupuesto cercano</span>}
                          </div>
                          {match.nightly !== null && (
                            <p className="text-muted-foreground">
                              Tu tarifa: {money.format(match.nightly)} por noche
                            </p>
                          )}
                          {match.kind === "flexible" && match.nightly !== null && <p className="font-semibold">Tu tarifa supera el presupuesto en {money.format(match.nightly - request.budget)} por noche.</p>}
                        </li>
                      ))}
                    </ul>
                    <p className={`text-sm font-semibold ${claim || remaining > 0 ? "text-primary" : "text-muted-foreground"}`}>
                      {claim ? `Propuesta publicada · ${money.format(claim.nightly_price)} por noche` : remaining === 0 ? "Cupos completos" : remaining === 1 ? "Queda 1 cupo de contacto" : `Quedan ${remaining} cupos de contacto`}
                    </p>
                  </div>
                  {(claim || remaining > 0) && (
                    <div className="space-y-3 border-t border-border p-5">
                      {claim && (
                        <form action={openTravelerProposalWhatsApp}>
                          <input type="hidden" name="request" value={request.id} />
                          <button className="min-h-11 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Abrir WhatsApp</button>
                        </form>
                      )}
                      <details>
                        <summary className={claim
                          ? "cursor-pointer text-sm font-bold text-primary"
                          : "w-fit cursor-pointer rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground"}>
                          {claim ? "Editar precio" : "Preparar propuesta"}
                        </summary>
                        <TravelerProposalForm
                          requestId={request.id}
                          listings={options.map(({ listing }) => ({ id: listing.id, name: listing.name }))}
                          budget={request.budget}
                          nights={nights}
                          initialPrice={claim?.nightly_price}
                        />
                      </details>
                    </div>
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
          <aside className="space-y-3">
            <details open={!focused} className="rounded-2xl border border-border bg-card p-4">
              <summary className="flex cursor-pointer items-center gap-2">
                <Bell className="size-4 shrink-0 text-primary" aria-hidden />
                <span className="text-base font-bold">Avisos de pedidos{unread ? ` · ${unread} sin leer` : ""}</span>
              </summary>
              {unseen?.length ? (
                <>
                  <ul className="mt-3 space-y-2">
                    {unseen.map(({ request_id, traveler_requests: trip }) => (
                      <li key={request_id}>
                        <Link
                          prefetch={false}
                          href={`?pedido=${request_id}`}
                          className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2.5 transition-colors hover:border-primary/50 hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
                        >
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold">{trip.guests} {trip.guests === 1 ? "huésped" : "huéspedes"}</span>
                            <span className="mt-0.5 block text-xs text-muted-foreground">{travelDateLabel(trip.arrival)} al {travelDateLabel(trip.departure)}</span>
                            <span className="mt-0.5 block text-xs text-muted-foreground">Hasta {money.format(trip.budget)} por noche</span>
                          </span>
                          <ChevronRight className="size-4 shrink-0 text-primary" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <form action={markTravelerNoticesSeen} className="mt-3">
                    <button className="min-h-10 text-sm font-semibold text-primary hover:underline">Marcar todos como leídos</button>
                  </form>
                </>
              ) : <p className="mt-2 text-sm text-muted-foreground">No tenés avisos nuevos.</p>}
            </details>
            <TravelerPushControls />
          </aside>
        </div>
      )}
      {proposalsView && (
        <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-bold">Seguimiento de propuestas</h2>
          {outcomes?.length
            ? <p className="text-sm text-muted-foreground">Últimas {outcomes.length} propuestas · {outcomes.filter((item) => item.outcome === "booked").length} reservas registradas.</p>
            : <p className="text-sm text-muted-foreground">Todavía no preparaste propuestas.</p>}
          {outcomes?.map((item) => {
            const trip = item.traveler_requests as unknown as { arrival: string; departure: string; closed_at: string | null } | null;
            const listing = item.establishments as unknown as { name: string } | null;
            return (
              <form key={item.request_id} action={saveTravelerOutcome} className="flex flex-wrap items-end gap-3 border-t border-border pt-3 text-sm">
                <input type="hidden" name="request" value={item.request_id} />
                <p className="mr-auto"><strong>{listing?.name ?? "Alojamiento"}</strong><br />
                  {trip && <>{travelDateLabel(trip.arrival)} al {travelDateLabel(trip.departure)} · </>}
                  {money.format(item.nightly_price)} por noche
                  {trip && !trip.closed_at && trip.arrival >= today && (
                    <><br /><Link prefetch={false} href={`?pedido=${item.request_id}`} className="font-semibold text-primary">Abrir pedido</Link></>
                  )}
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
