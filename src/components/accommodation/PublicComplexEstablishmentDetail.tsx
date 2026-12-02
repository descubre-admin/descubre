import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
} from "lucide-react";

import { BusinessLocationMap } from "@/components/businesses/BusinessLocationMap";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import type {
  PublicEstablishment,
} from "@/repositories/publicEstablishmentRepository";
import { ComplexPublicActions } from "@/components/accommodation/ComplexPublicActions";
import { ComplexAmenities } from "@/components/accommodation/ComplexAmenities";
import { MobileDetailHeaderPrice } from "@/components/accommodation/MobileDetailHeaderPrice";

import { ComplexUnitGrid } from "@/components/accommodation/ComplexUnitGrid";
import { formatComplexPrice } from "@/components/accommodation/formatComplexPrice";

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
  const maximumUnitCapacity = units.reduce(
    (maximum, unit) => Math.max(maximum, unit.capacity),
    0,
  );
  const cover =
    establishment.images.find((image) => image.isCover) ?? establishment.images[0];
  const galleryImages = establishment.images
    .filter((image) => image.id !== cover?.id);

  return (
    <main className="relative min-h-screen bg-background text-foreground">
      <MobileDetailHeaderPrice
        price={
          startingUnit?.pricePerNight != null
            ? formatComplexPrice(startingUnit.pricePerNight, startingUnit.currencyCode)
            : null
        }
      />

      <div className="mx-auto max-w-7xl px-4 pb-12 pt-2 sm:px-6 sm:pt-8 lg:px-8">
        <nav aria-label="Navegación" className="mb-3 flex items-center justify-between gap-4 sm:mb-5">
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

        <section aria-label="Fotos del complejo">
          <div className={`grid h-56 gap-2 overflow-hidden rounded-3xl sm:h-72 lg:h-80 ${galleryImages.length ? "sm:grid-cols-3 sm:grid-rows-2" : ""}`}>
            <div className={`relative min-h-0 bg-muted ${galleryImages.length ? "sm:col-span-2 sm:row-span-2" : ""}`}>
              {cover ? (
                <Image src={cover.publicUrl} alt={cover.altText ?? establishment.name} fill priority sizes="(max-width: 640px) 100vw, 75vw" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Sin fotos</div>
              )}
            </div>
            {galleryImages.slice(0, 2).map((image) => (
              <div key={image.id} className={`relative hidden bg-muted sm:block ${galleryImages.length === 1 ? "sm:row-span-2" : ""}`}>
                <Image src={image.publicUrl} alt={image.altText ?? establishment.name} fill sizes="33vw" className="object-cover" />
              </div>
            ))}
          </div>
          {galleryImages.length > 0 ? (
            <details className="mt-3">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center rounded-full border border-border bg-card px-4 text-sm font-bold text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                Ver fotos ({establishment.images.length})
              </summary>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[cover, ...galleryImages].map((image) => image ? (
                  <div key={image.id} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                    <Image src={image.publicUrl} alt={image.altText ?? establishment.name} fill sizes="(max-width: 640px) 50vw, 33vw" className="object-cover" />
                  </div>
                ) : null)}
              </div>
            </details>
          ) : null}
        </section>

        <div className="mt-4 sm:mt-6">
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{establishment.name}</h1>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
            {[establishment.address, establishment.cityName].filter(Boolean).join(", ")}
          </p>
          <p className="mt-2 text-sm font-semibold">
            {units.length} {units.length === 1 ? "unidad" : "unidades"}
            {maximumUnitCapacity > 0 ? ` · Hasta ${maximumUnitCapacity} huéspedes por unidad` : ""}
            {startingUnit?.pricePerNight != null
              ? ` · Desde ${formatComplexPrice(startingUnit.pricePerNight, startingUnit.currencyCode)} por noche`
              : " · Precio a consultar"}
          </p>
        </div>

        <ComplexPublicActions
          name={establishment.name}
          whatsapp={establishment.whatsapp}
          instagramUrl={establishment.instagramUrl}
          latitude={establishment.latitude}
          longitude={establishment.longitude}
        />

        {commonAmenities.length > 0 ? (
          <ComplexAmenities amenities={commonAmenities} />
        ) : null}

        <section id="units" className="scroll-mt-24 py-7 sm:py-12">
          <div className="mb-6 sm:mb-8">
            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
              Elegí tu unidad
            </h2>
          </div>

          {units.length ? (
            <ComplexUnitGrid
              units={units}
              complexName={establishment.name}
              whatsapp={establishment.whatsapp}
              commonAmenityNames={commonAmenities.map((amenity) => amenity.name)}
            />
          ) : (
            <div className="rounded-[26px] border border-dashed border-border bg-muted/40 p-8 text-center">
              <p className="font-extrabold">Las unidades se están preparando.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Consultá al complejo por las opciones disponibles.
              </p>
            </div>
          )}
        </section>

        {establishment.description ? (
          <section className="border-t border-border/70 py-6 sm:py-8">
            <h2 className="text-2xl font-black tracking-tight">Sobre el alojamiento</h2>
            <p className="mt-3 max-w-3xl whitespace-pre-line leading-7 text-muted-foreground">{establishment.description}</p>
          </section>
        ) : null}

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
            <div className="max-w-4xl overflow-hidden rounded-[26px] border border-border/70 bg-card shadow-sm [&>div]:!h-56 sm:[&>div]:!h-64">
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
            <div className="mt-4 flex items-center gap-4 rounded-[26px] border border-border/70 bg-card p-5 shadow-sm sm:max-w-xl sm:p-6">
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
