"use client";

import { useState, type FormEvent } from "react";
import { BedDouble, CalendarDays, MessageCircle, Users } from "lucide-react";

import { formatComplexPrice } from "@/components/accommodation/formatComplexPrice";
import { UnitImageCarousel } from "@/components/accommodation/UnitImageCarousel";
import { PublicAvailabilityInquiry } from "@/components/calendar/PublicAvailabilityInquiry";
import { normalizeWhatsappNumber } from "@/lib/whatsapp";
import type { PublicAccommodationUnit } from "@/repositories/publicEstablishmentRepository";

type Stay = { start: string; end: string; guests: number };

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeZone: "UTC",
});

function matchesStay(unit: PublicAccommodationUnit, stay: Stay) {
  const nights = (Date.parse(stay.end) - Date.parse(stay.start)) / 86_400_000;
  return unit.isAvailable && unit.capacity >= stay.guests && nights >= unit.minimumNights &&
    !unit.blockedPeriods.some(({ startDate, endDate }) => startDate <= stay.end && endDate >= stay.start);
}

function getInquiryLink(phone: string, complex: string, unit: string, stay: Stay) {
  const arrival = dateFormatter.format(new Date(stay.start));
  const departure = dateFormatter.format(new Date(stay.end));
  const guests = stay.guests === 1 ? "1 huésped" : `${stay.guests} huéspedes`;
  const text = `Hola, vi ${unit} de ${complex} en Descubre. ¿Me confirmás disponibilidad y precio del ${arrival} al ${departure} para ${guests}?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function ComplexUnitGrid({
  units, complexName, whatsapp, commonAmenityNames,
}: {
  units: PublicAccommodationUnit[];
  complexName: string;
  whatsapp: string | null;
  commonAmenityNames: string[];
}) {
  const [stay, setStay] = useState<Stay | null>(null);
  const [error, setError] = useState("");
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date());
  const visibleUnits = stay ? units.filter((unit) => matchesStay(unit, stay)) : units;
  const phone = whatsapp ? normalizeWhatsappNumber(whatsapp) : null;

  function applyFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const start = String(values.get("start") ?? "");
    const end = String(values.get("end") ?? "");
    const guests = Number(values.get("guests"));

    if (!start || !end || start < today || end <= start || !Number.isInteger(guests) || guests < 1) {
      setError("Elegí una fecha de salida posterior al ingreso e indicá cuántas personas viajan.");
      return;
    }
    setError("");
    setStay({ start, end, guests });
  }

  function clearFilter() {
    setStay(null);
    setError("");
  }

  const inputClass = "min-h-11 w-full min-w-0 rounded-xl border border-border bg-background px-3 text-base text-foreground";
  const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <>
      <form onSubmit={applyFilter} onReset={clearFilter} className="mb-6 rounded-2xl border border-border bg-card p-4">
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_0.7fr_auto] lg:items-end">
          <label className="grid gap-1 text-sm font-semibold">Ingreso<input className={inputClass} type="date" name="start" min={today} required /></label>
          <label className="grid gap-1 text-sm font-semibold">Salida<input className={inputClass} type="date" name="end" min={today} required /></label>
          <label className="grid gap-1 text-sm font-semibold">Huéspedes<input className={inputClass} type="number" name="guests" min="1" step="1" defaultValue="2" required /></label>
          <div className="flex flex-wrap gap-2 sm:col-span-3 lg:col-span-1">
            <button className={buttonClass} type="submit">Buscar disponibilidad</button>
            {stay || error ? <button type="reset" className="min-h-11 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-muted">Limpiar</button> : null}
          </div>
        </div>
        {error ? <p role="alert" className="mt-3 text-sm text-destructive">{error}</p> : null}
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          {stay ? `${visibleUnits.length} ${visibleUnits.length === 1 ? "unidad coincide" : "unidades coinciden"} con tu búsqueda.` : ""}
        </p>
      </form>

      {visibleUnits.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-5 text-muted-foreground">No hay unidades que coincidan. Probá con otras fechas o ajustá la cantidad de huéspedes.</p>
      ) : (
        <div className="grid items-start gap-5 sm:grid-cols-2">
          {visibleUnits.map((unit) => {
            const images = [...unit.images].sort((a, b) => Number(b.isCover) - Number(a.isCover) || a.displayOrder - b.displayOrder);
            const features = [...new Set([
              ...unit.amenities.map(({ name }) => name),
              ...(unit.hasGarage ? ["Cochera"] : []),
              ...(unit.allowsPets ? ["Acepta mascotas"] : []),
            ])].filter((name) => !commonAmenityNames.includes(name));
            const inquiry = stay && phone ? getInquiryLink(phone, complexName, unit.name, stay) : null;

            return (
              <article key={unit.id} className="min-w-0 overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm">
                <div className="aspect-[16/10] overflow-hidden bg-muted sm:aspect-auto sm:h-[245px]">
                  <UnitImageCarousel images={images} unitName={unit.name} />
                </div>
                <div className="p-4 sm:p-5">
                  <h3 className="text-xl font-bold tracking-tight sm:text-2xl">{unit.name}</h3>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><Users className="size-4 text-primary" aria-hidden /> Hasta {unit.capacity} {unit.capacity === 1 ? "persona" : "personas"}</span>
                    <span className="inline-flex items-center gap-1.5"><BedDouble className="size-4 text-primary" aria-hidden /> {unit.bedrooms} {unit.bedrooms === 1 ? "dormitorio" : "dormitorios"}</span>
                    <span>{unit.bathrooms} {unit.bathrooms === 1 ? "baño" : "baños"}</span>
                  </div>
                  {features.length ? (
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {features.slice(0, 3).map((feature) => <li key={feature} className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">{feature}</li>)}
                    </ul>
                  ) : null}
                  {unit.description || features.length > 3 ? (
                    <details className="mt-3 text-sm text-muted-foreground">
                      <summary className="cursor-pointer font-semibold text-primary">Detalles de la unidad</summary>
                      {unit.description ? <p className="mt-2 whitespace-pre-line">{unit.description}</p> : null}
                      {features.length > 3 ? <p className="mt-2">{features.slice(3).join(" · ")}</p> : null}
                    </details>
                  ) : null}
                </div>

                <details className="group border-t border-border">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 p-4 focus-visible:outline-2 focus-visible:outline-primary sm:px-5 [&::-webkit-details-marker]:hidden">
                    <span className="grid gap-1">
                      <span className="font-bold">{unit.pricePerNight === null ? "Consultar precio" : <>{formatComplexPrice(unit.pricePerNight, unit.currencyCode)} <span className="text-xs font-normal text-muted-foreground">/ noche</span></>}</span>
                      <span className="text-xs text-muted-foreground">Mínimo {unit.minimumNights} {unit.minimumNights === 1 ? "noche" : "noches"}</span>
                    </span>
                    <span className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-border px-3 text-sm font-bold text-primary">
                      <CalendarDays className="size-4" aria-hidden />
                      <span className="group-open:hidden">Ver fechas</span>
                      <span className="hidden group-open:inline">Cerrar</span>
                    </span>
                  </summary>
                  <div className="border-t border-border bg-muted/30 p-3 sm:p-4">
                    {unit.isAvailable ? (
                      <div className="mx-auto w-full max-w-md">
                        <PublicAvailabilityInquiry establishmentName={`${complexName} - ${unit.name}`} whatsapp={whatsapp} maximumGuests={unit.capacity} blockedPeriods={unit.blockedPeriods} />
                      </div>
                    ) : <p className="text-sm text-muted-foreground">Esta unidad está temporalmente fuera de disponibilidad.</p>}
                  </div>
                </details>
                {stay ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4 sm:px-5">
                    <p className="text-sm font-semibold text-primary">Disponible para tus fechas</p>
                    {inquiry ? <a href={inquiry} target="_blank" rel="noopener noreferrer" className={buttonClass}><MessageCircle className="size-4" aria-hidden /> Consultar por WhatsApp</a> : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
