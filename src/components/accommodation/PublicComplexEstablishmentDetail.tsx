import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BedDouble,
  CalendarDays,
  Car,
  Check,
  MapPin,
  PawPrint,
  ShowerHead,
  Sparkles,
  Users,
} from "lucide-react";

import { BusinessLocationMap } from "@/components/businesses/BusinessLocationMap";
import { PublicAvailabilityInquiry } from "@/components/calendar/PublicAvailabilityInquiry";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import type {
  PublicAccommodationUnit,
  PublicAmenity,
  PublicEstablishment,
} from "@/repositories/publicEstablishmentRepository";
import { ComplexPublicActions } from "@/components/accommodation/ComplexPublicActions";
import { UnitImageCarousel } from "@/components/accommodation/UnitImageCarousel";

export function PublicComplexEstablishmentDetail({
  establishment,
}: {
  establishment: PublicEstablishment;
}) {
  const units = establishment.units;
  const commonAmenities = establishment.accommodation?.amenities ?? [];
  const pricedUnits = [...units]
    .filter((unit) => unit.pricePerNight !== null)
    .sort((a, b) => (a.pricePerNight ?? 0) - (b.pricePerNight ?? 0));
  const startingUnit = pricedUnits[0];
  const cover =
    establishment.images.find((image) => image.isCover) ?? establishment.images[0];
  const galleryImages = establishment.images
    .filter((image) => image.id !== cover?.id)
    .slice(0, 4);

  return (
    <main className="min-h-screen bg-white text-foreground">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        <nav aria-label="Navegación" className="mb-5 flex items-center justify-between gap-4">
          <Link
            href="/accommodations"
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-2 text-sm font-semibold text-muted-foreground transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Volver a alojamientos
          </Link>

          <FavoriteButton
            establishmentId={establishment.id}
            establishmentName={establishment.name}
            className="shrink-0"
          />
        </nav>

        <section className="relative overflow-hidden rounded-[28px] border border-border/70 bg-muted shadow-sm sm:rounded-[32px]">
          <div className="relative aspect-[4/3] min-h-[390px] sm:aspect-[16/9] sm:min-h-[500px] lg:aspect-[21/9] lg:min-h-[520px]">
            {cover ? (
              <Image
                src={cover.publicUrl}
                alt={cover.altText ?? establishment.name}
                fill
                priority
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover"
              />
            ) : (
              <div className="size-full bg-gradient-to-br from-secondary via-background to-muted" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/5" />

            <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-white/95 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-primary shadow-sm backdrop-blur">
                  Complejo
                </span>
                <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                  {units.length} {units.length === 1 ? "unidad" : "unidades"}
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                    {establishment.name}
                  </h1>
                  <p className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-white/90 sm:text-base">
                    <MapPin className="size-4 shrink-0" />
                    <span>
                      {establishment.address ? `${establishment.address}, ` : ""}
                      {establishment.cityName}
                    </span>
                  </p>
                </div>

                <div className="shrink-0 rounded-2xl bg-white/95 px-4 py-3 text-foreground shadow-lg backdrop-blur sm:min-w-[170px] sm:px-5 sm:py-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
                    Desde
                  </p>
                  {startingUnit?.pricePerNight != null ? (
                    <>
                      <p className="mt-0.5 text-2xl font-black text-primary">
                        {formatPrice(startingUnit.pricePerNight, startingUnit.currencyCode)}
                      </p>
                      <p className="text-xs text-muted-foreground">por noche</p>
                    </>
                  ) : (
                    <p className="mt-1 font-extrabold">Consultar precio</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <ComplexPublicActions
          name={establishment.name}
          whatsapp={establishment.whatsapp}
          instagramUrl={establishment.instagramUrl}
          latitude={establishment.latitude}
          longitude={establishment.longitude}
        />

        {galleryImages.length > 0 ? (
          <section className="mt-4">
            <div className="flex gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 sm:overflow-visible">
              {galleryImages.map((image) => (
                <div
                  key={image.id}
                  className="relative aspect-[4/3] min-w-[145px] overflow-hidden rounded-2xl bg-muted sm:min-w-0"
                >
                  <Image
                    src={image.publicUrl}
                    alt={image.altText ?? establishment.name}
                    fill
                    sizes="(max-width: 640px) 145px, 25vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-8 grid gap-8 border-b border-border/70 pb-8 sm:mt-10 sm:pb-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
          <div>
            <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-primary">
              Sobre el complejo
            </span>
            <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              Conocé el lugar y elegí tu unidad
            </h2>
            <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
              {establishment.description ??
                "Conocé las distintas opciones de alojamiento disponibles dentro de este complejo."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            <InfoPill label="Unidades" value={`${units.length}`} />
            <InfoPill label="Precio" value={startingUnit?.pricePerNight != null ? "Desde" : "Consultar"} />
            <InfoPill label="Ubicación" value={establishment.cityName} />
            <InfoPill label="Contacto" value={establishment.whatsapp ? "WhatsApp" : "Consultar"} />
          </div>
        </section>

        {commonAmenities.length > 0 ? (
          <section className="border-b border-border/70 py-8 sm:py-10">
            <div className="max-w-3xl">
              <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-primary">
                Espacios compartidos
              </span>
              <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
                Amenities del complejo
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
                Estos servicios y espacios son comunes para los huéspedes de las distintas unidades.
              </p>
            </div>
            <AmenityGrid amenities={commonAmenities} />
          </section>
        ) : null}

        <section id="units" className="scroll-mt-24 py-9 sm:py-12">
          <div className="mb-6 sm:mb-8">
            <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-primary">
              Unidades disponibles
            </span>
            <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              Elegí dónde alojarte
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Mirá sus fotos, amenities y calendario antes de enviar la consulta.
            </p>
          </div>

          {units.length ? (
            <div className="space-y-5 sm:space-y-6">
              {units.map((unit) => (
                <UnitRow
                  key={unit.id}
                  unit={unit}
                  complexName={establishment.name}
                  whatsapp={establishment.whatsapp}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[26px] border border-dashed border-border bg-muted/40 p-8 text-center">
              <p className="font-extrabold">Las unidades se están preparando.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Consultá al complejo por las opciones disponibles.
              </p>
            </div>
          )}
        </section>

        {establishment.latitude !== null && establishment.longitude !== null ? (
          <section className="border-t border-border/70 pt-8 sm:pt-10">
            <div className="mb-5">
              <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-primary">
                Ubicación
              </span>
              <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
                Dónde está el complejo
              </h2>
            </div>
            <div className="max-w-4xl overflow-hidden rounded-[26px] border border-border/70 bg-white shadow-sm [&>div]:!h-56 sm:[&>div]:!h-64">
              <BusinessLocationMap
                latitude={establishment.latitude}
                longitude={establishment.longitude}
                name={establishment.name}
              />
            </div>
          </section>
        ) : null}

        {establishment.host ? (
          <section className="mt-10 border-t border-border/70 pt-8 sm:mt-12 sm:pt-10">
            <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-primary">
              Anfitrión
            </span>
            <div className="mt-4 flex items-center gap-4 rounded-[26px] border border-border/70 bg-white p-5 shadow-sm sm:max-w-xl sm:p-6">
              <HostAvatar
                name={`${establishment.host.firstName} ${establishment.host.lastName}`}
                avatarUrl={establishment.host.avatarUrl}
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Tu anfitrión en Descubre
                </p>
                <h2 className="mt-1 truncate text-xl font-black tracking-tight">
                  {establishment.host.firstName} {establishment.host.lastName}
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Podés consultar directamente por las unidades y condiciones de estadía.
                </p>
              </div>
            </div>
          </section>
        ) : null}
      </div>

    </main>
  );
}

function UnitRow({
  unit,
  complexName,
  whatsapp,
}: {
  unit: PublicAccommodationUnit;
  complexName: string;
  whatsapp: string | null;
}) {
  const images = [...unit.images].sort((a, b) => {
    if (a.isCover !== b.isCover) return a.isCover ? -1 : 1;
    return a.displayOrder - b.displayOrder;
  });

  return (
    <article className="overflow-hidden rounded-[26px] border border-border/70 bg-white shadow-sm">
      <div className="grid sm:grid-cols-[300px_minmax(0,1fr)_190px] lg:grid-cols-[360px_minmax(0,1fr)_200px]">
        <div className="relative min-w-0 bg-muted">
          <UnitImageCarousel images={images} unitName={unit.name} />
          <span className="absolute left-4 top-4 z-10 inline-flex rounded-full bg-white/95 px-3 py-1.5 text-xs font-extrabold text-primary shadow-sm backdrop-blur">
            {unitTypeLabel(unit.unitType)}
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-black tracking-tight sm:text-2xl">{unit.name}</h3>
              <p className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Users className="size-4 text-primary" />
                Hasta {unit.capacity} {unit.capacity === 1 ? "persona" : "personas"}
              </p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${unit.isAvailable ? "bg-emerald-50 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
              {unit.isAvailable ? "Recibe consultas" : "No disponible"}
            </span>
          </div>

          {unit.description ? (
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{unit.description}</p>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-muted-foreground sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="size-4 text-primary" />
              {unit.bedrooms} {unit.bedrooms === 1 ? "dormitorio" : "dormitorios"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShowerHead className="size-4 text-primary" />
              {unit.bathrooms} {unit.bathrooms === 1 ? "baño" : "baños"}
            </span>
            {unit.hasGarage ? (
              <span className="inline-flex items-center gap-1.5"><Car className="size-4 text-primary" /> Cochera</span>
            ) : null}
            {unit.allowsPets ? (
              <span className="inline-flex items-center gap-1.5"><PawPrint className="size-4 text-primary" /> Mascotas</span>
            ) : null}
          </div>

          {unit.amenities.length > 0 ? (
            <div className="mt-5 border-t border-border/60 pt-4">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted-foreground">Amenities de la unidad</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {unit.amenities.slice(0, 8).map((amenity) => (
                  <span key={amenity.id} className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-3 py-2 text-xs font-semibold text-foreground">
                    <Check className="size-3.5 text-primary" /> {amenity.name}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-end justify-between gap-4 border-t border-border/70 bg-muted/35 p-5 sm:flex-col sm:items-stretch sm:justify-center sm:border-l sm:border-t-0 sm:p-6">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">Precio</p>
            {unit.pricePerNight != null ? (
              <>
                <p className="mt-1 text-2xl font-black text-foreground">{formatPrice(unit.pricePerNight, unit.currencyCode)}</p>
                <p className="text-xs text-muted-foreground">por noche</p>
              </>
            ) : (
              <p className="mt-1 text-base font-extrabold">Consultar precio</p>
            )}
            <p className="mt-3 text-xs font-semibold text-muted-foreground">Mínimo {unit.minimumNights} {unit.minimumNights === 1 ? "noche" : "noches"}</p>
          </div>
          <a href="#availability" className="hidden" aria-hidden />
        </div>
      </div>

      <details className="group border-t border-border/70 bg-white">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold sm:px-6 [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2"><CalendarDays className="size-5 text-primary" /> Ver fechas disponibles</span>
          <span className="text-xs font-semibold text-muted-foreground group-open:hidden">Abrir calendario</span>
          <span className="hidden text-xs font-semibold text-muted-foreground group-open:inline">Cerrar</span>
        </summary>
        <div className="border-t border-border/60 bg-muted/20 p-5 sm:p-6">
          {unit.isAvailable ? (
            <PublicAvailabilityInquiry
              establishmentName={`${complexName} - ${unit.name}`}
              whatsapp={whatsapp}
              maximumGuests={unit.capacity}
              blockedPeriods={unit.blockedPeriods}
            />
          ) : (
            <div className="rounded-2xl border border-border bg-white p-5 text-sm text-muted-foreground">
              Esta unidad está marcada temporalmente como no disponible. Podés consultar al anfitrión por próximas fechas.
            </div>
          )}
        </div>
      </details>
    </article>
  );
}

function AmenityGrid({ amenities }: { amenities: PublicAmenity[] }) {
  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {amenities.map((amenity) => (
        <div key={amenity.id} className="flex items-center gap-3 rounded-2xl border border-border/70 bg-white px-4 py-3.5 shadow-sm">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Sparkles className="size-4" /></span>
          <span className="text-sm font-bold">{amenity.name}</span>
        </div>
      ))}
    </div>
  );
}

function HostAvatar({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  if (avatarUrl) {
    return (
      <div className="relative size-16 shrink-0 overflow-hidden rounded-full border border-border bg-muted sm:size-20">
        <Image src={avatarUrl} alt={name} fill sizes="80px" className="object-cover" />
      </div>
    );
  }
  const initials = name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
  return <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-secondary text-lg font-black text-primary sm:size-20">{initials || "A"}</div>;
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-muted/35 px-4 py-3">
      <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-sm font-extrabold text-foreground">{value}</p>
    </div>
  );
}

function unitTypeLabel(type: string) {
  return ({ cabin: "Cabaña", apartment: "Departamento", house: "Casa", room: "Habitación", other: "Unidad" } as Record<string, string>)[type] ?? "Unidad";
}

function formatPrice(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("es-AR", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString("es-AR")}`;
  }
}
