"use client";

import { useState } from "react";

import { submitTravelerRequest } from "@/actions/travelerRequestActions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { travelDateLabel } from "@/lib/travelerRequestMatching";

const field = "mt-1 block min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground";
const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

export function TravelerRequestForm({ today }: { today: string }) {
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [guests, setGuests] = useState("2");
  const [budget, setBudget] = useState("");
  const [pet, setPet] = useState(false);
  const arrivalTime = Date.parse(arrival);
  const departureMin = Number.isFinite(arrivalTime)
    ? new Date(arrivalTime + 86_400_000).toISOString().slice(0, 10)
    : today;
  const summary = [
    ["Estadía", arrival && departure >= departureMin ? `${travelDateLabel(arrival)} al ${travelDateLabel(departure)}` : "Elegí tus fechas"],
    ["Huéspedes", guests || "Por definir"],
    ["Presupuesto", budget ? `${money.format(Number(budget))} por noche` : "Por definir"],
    ["Mascota", pet ? "Sí" : "No"],
  ];

  return (
    <div className="mt-5 grid items-start gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <form action={submitTravelerRequest} className="space-y-5 rounded-3xl border border-border bg-card p-5 sm:p-7">
        <section aria-labelledby="stay-heading">
          <h2 id="stay-heading" className="text-xl font-bold">Tu estadía</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">Llegada
              <input name="arrival" type="date" min={today} required className={field} value={arrival} onChange={(event) => setArrival(event.target.value)} />
            </label>
            <label className="text-sm font-semibold">Salida
              <input name="departure" type="date" min={departureMin} required className={field} value={departure} onChange={(event) => setDeparture(event.target.value)} />
            </label>
            <label className="text-sm font-semibold">Huéspedes
              <input name="guests" type="number" min={1} max={50} required className={field} value={guests} onChange={(event) => setGuests(event.target.value)} />
            </label>
            <label className="text-sm font-semibold">Máximo por noche (ARS)
              <input name="budget" type="number" min={1} max={100000000} step={1} placeholder="Ej. 85000" required className={field} value={budget} onChange={(event) => setBudget(event.target.value)} />
            </label>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input name="pet" type="checkbox" value="yes" checked={pet} onChange={(event) => setPet(event.target.checked)} /> Viajo con mascota
          </label>
        </section>
        <section aria-labelledby="contact-heading" className="border-t border-border pt-5">
          <h2 id="contact-heading" className="text-xl font-bold">Cómo te contactan</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">Tu nombre
              <input name="travelerName" type="text" autoComplete="given-name" maxLength={80} placeholder="Ej. Sofía" required className={field} />
            </label>
            <label className="text-sm font-semibold">Tu WhatsApp
              <input name="whatsapp" type="tel" autoComplete="tel" maxLength={30} placeholder="+54 9 341…" required className={field} />
              <span className="mt-1 block font-normal text-muted-foreground">Incluí el código de país y de área.</span>
            </label>
          </div>
          <label className="mt-4 flex items-start gap-2 text-sm">
            <input name="consent" type="checkbox" value="yes" required className="mt-1" />
            <span>Autorizo a que hasta tres propietarios me contacten por WhatsApp por este pedido. Puedo cerrarlo o solicitar más opciones desde Mis solicitudes.</span>
          </label>
        </section>
        <AuthSubmitButton idleLabel="Publicar mi solicitud" pendingLabel="Publicando…" />
      </form>
      <aside className="rounded-3xl border border-border bg-muted p-5 sm:p-6">
        <h2 className="text-xl font-bold">Tu búsqueda</h2>
        <dl className="mt-2 divide-y divide-border text-sm">
          {summary.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 py-3">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-sm text-muted-foreground">Podés seguir tus pedidos desde Mis solicitudes en este navegador.</p>
      </aside>
    </div>
  );
}
