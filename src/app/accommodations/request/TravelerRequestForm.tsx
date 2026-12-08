"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";

import { submitTravelerRequest } from "@/actions/travelerRequestActions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { travelDateLabel } from "@/lib/travelerRequestMatching";

const field = "mt-1 block min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground";
const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

export function TravelerRequestForm({ today, initialCity, localities }: {
  today: string;
  initialCity: string;
  localities: { slug: string; name: string }[];
}) {
  const [result, action] = useActionState(submitTravelerRequest, null);
  const formRef = useRef<HTMLFormElement>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [city, setCity] = useState(initialCity);
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [guests, setGuests] = useState("2");
  const [budget, setBudget] = useState("");
  const [pet, setPet] = useState(false);
  useEffect(() => {
    if (result?.field) {
      const input = formRef.current?.elements.namedItem(result.field);
      if (input instanceof HTMLElement) input.focus();
    }
  }, [result]);

  function errorAttributes(name: string) {
    return result?.field === name
      ? { "aria-invalid": true as const, "aria-describedby": "traveler-request-error" }
      : {};
  }

  const arrivalTime = Date.parse(arrival);
  const departureMin = Number.isFinite(arrivalTime)
    ? new Date(arrivalTime + 86_400_000).toISOString().slice(0, 10)
    : today;
  const summary = [
    ["Destino", localities.find(({ slug }) => slug === city)?.name ?? "Elegí una localidad"],
    ["Estadía", arrival && departure >= departureMin ? `${travelDateLabel(arrival)} al ${travelDateLabel(departure)}` : "Elegí tus fechas"],
    ["Huéspedes", guests || "Por definir"],
    ["Presupuesto", budget ? `${money.format(Number(budget))} por noche` : "Por definir"],
    ["Mascota", pet ? "Sí" : "No"],
  ];

  function changeDestination(slug: string) {
    setCity(slug);
    const url = new URL(window.location.href);
    url.searchParams.set("localidad", slug);
    window.history.replaceState(null, "", url);
  }

  return (
    <>
    <Link href={city ? `/localidades/${encodeURIComponent(city)}/alojamientos` : "/"} className="mt-4 inline-block text-sm font-semibold text-primary">Volver a alojamientos</Link>
    <div className="mt-5 grid items-start gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <form action={action} ref={formRef} className="space-y-5 rounded-3xl border border-border bg-card p-5 sm:p-7">
        <section aria-labelledby="stay-heading">
          <h2 id="stay-heading" className="text-xl font-bold">Tu estadía</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold sm:col-span-2">Destino
              <select name="citySlug" {...errorAttributes("citySlug")} required className={field} value={city} onChange={(event) => changeDestination(event.target.value)}>
                <option value="" disabled>Elegí una localidad</option>
                {localities.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold">Llegada
              <input name="arrival" {...errorAttributes("arrival")} type="date" min={today} required className={field} value={arrival} onChange={(event) => setArrival(event.target.value)} />
            </label>
            <label className="text-sm font-semibold">Salida
              <input name="departure" {...errorAttributes("departure")} type="date" min={departureMin} required className={field} value={departure} onChange={(event) => setDeparture(event.target.value)} />
            </label>
            <label className="text-sm font-semibold">Huéspedes
              <input name="guests" {...errorAttributes("guests")} type="number" min={1} max={50} required className={field} value={guests} onChange={(event) => setGuests(event.target.value)} />
            </label>
            <label className="text-sm font-semibold">Máximo por noche (ARS)
              <input name="budget" {...errorAttributes("budget")} type="number" min={1} max={100000000} step={1} placeholder="Ej. 85000" required className={field} value={budget} onChange={(event) => setBudget(event.target.value)} />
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
              <input name="travelerName" {...errorAttributes("travelerName")} type="text" autoComplete="given-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} placeholder="Ej. Sofía" required className={field} />
            </label>
            <label className="text-sm font-semibold">Tu WhatsApp
              <input name="whatsapp" {...errorAttributes("whatsapp")} type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={30} placeholder="+54 9 341…" required className={field} />
              <span className="mt-1 block font-normal text-muted-foreground">Incluí el código de país y de área.</span>
            </label>
          </div>
          <label className="mt-4 flex items-start gap-2 text-sm">
            <input name="consent" {...errorAttributes("consent")} type="checkbox" value="yes" checked={consent} onChange={(event) => setConsent(event.target.checked)} required className="mt-1" />
            <span>Autorizo a que hasta tres propietarios me contacten por WhatsApp por este pedido. Puedo cerrarlo o solicitar más opciones desde Mis solicitudes.</span>
          </label>
        </section>
        {result && <p id="traveler-request-error" role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{result.message}</p>}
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
    </>
  );
}
