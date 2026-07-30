/* eslint-disable @next/next/no-img-element */

import type { Metadata } from "next";
import Link from "next/link";

import { getPublicEstablishmentPath } from "@/utils/publicEstablishmentPath";
import {
  ArrowRight,
  BedDouble,
  Car,
  CheckCircle2,
  ImageIcon,
  MapPin,
  PawPrint,
  ShowerHead,
  Users,
  Waves,
} from "lucide-react";

import { getPublishedAccommodations } from "@/services/accommodationService";

export const metadata: Metadata = {
  title: "Alojamientos en Reta",
  description:
    "Encontrá casas, departamentos y cabañas para hospedarte en Reta.",
};

export const dynamic = "force-dynamic";

export default async function AccommodationsPage() {
  const accommodations =
    await getPublishedAccommodations("reta");

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
            Descubre Reta
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Alojamientos
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
            Encontrá casas, departamentos y cabañas
            para disfrutar tu estadía en Reta.
          </p>

          <p className="mt-4 text-sm font-semibold text-muted-foreground">
            {accommodations.length}{" "}
            {accommodations.length === 1
              ? "alojamiento encontrado"
              : "alojamientos encontrados"}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {accommodations.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {accommodations.map(
              (accommodation) => (
                <article
                  key={accommodation.id}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/10"
                >
                  <Link
                    href={getPublicEstablishmentPath(accommodation.citySlug, accommodation.slug)}
                    className="relative block aspect-[4/3] overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                    aria-label={`Ver ${accommodation.name}`}
                  >
                    {accommodation.coverImageUrl ? (
                      <img
                        src={
                          accommodation.coverImageUrl
                        }
                        alt={
                          accommodation.coverImageAlt ??
                          accommodation.name
                        }
                        className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center bg-gradient-to-br from-secondary via-background to-muted">
                        <div className="flex flex-col items-center text-center text-muted-foreground">
                          <div className="flex size-16 items-center justify-center rounded-full bg-white/80 text-primary shadow-sm backdrop-blur">
                            <ImageIcon
                              className="size-8"
                              aria-hidden
                            />
                          </div>

                          <p className="mt-3 text-sm font-semibold">
                            Sin imagen de portada
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0D2B45]/45 to-transparent" />

                    <div className="absolute left-4 top-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm backdrop-blur ${
                          accommodation.isAvailable
                            ? "bg-white/95 text-primary"
                            : "bg-white/95 text-amber-700"
                        }`}
                      >
                        <CheckCircle2
                          className="size-3.5"
                          aria-hidden
                        />

                        {accommodation.isAvailable
                          ? "Disponible"
                          : "Consultar disponibilidad"}
                      </span>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-6">
                    <div>
                      <Link
                        href={getPublicEstablishmentPath(accommodation.citySlug, accommodation.slug)}
                        className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                      >
                        <h2 className="text-xl font-bold tracking-tight text-foreground transition group-hover:text-primary">
                          {accommodation.name}
                        </h2>
                      </Link>

                      <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin
                          className="size-4 shrink-0 text-primary"
                          aria-hidden
                        />

                        <span>Reta</span>
                      </div>
                    </div>

                    {accommodation.description && (
                      <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">
                        {accommodation.description}
                      </p>
                    )}

                    <div className="mt-5 grid grid-cols-3 gap-2">
                      <CardFeature
                        icon={
                          <Users className="size-4" />
                        }
                        value={`${accommodation.capacity}`}
                        label={
                          accommodation.capacity === 1
                            ? "huésped"
                            : "huéspedes"
                        }
                      />

                      <CardFeature
                        icon={
                          <BedDouble className="size-4" />
                        }
                        value={`${accommodation.bedrooms}`}
                        label={
                          accommodation.bedrooms === 1
                            ? "dormitorio"
                            : "dormitorios"
                        }
                      />

                      <CardFeature
                        icon={
                          <ShowerHead className="size-4" />
                        }
                        value={`${accommodation.bathrooms}`}
                        label={
                          accommodation.bathrooms === 1
                            ? "baño"
                            : "baños"
                        }
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {accommodation.hasGarage && (
                        <Badge
                          icon={
                            <Car className="size-3.5" />
                          }
                          text="Cochera"
                        />
                      )}

                      {accommodation.allowsPets && (
                        <Badge
                          icon={
                            <PawPrint className="size-3.5" />
                          }
                          text="Mascotas"
                        />
                      )}

                      {accommodation.distanceToBeach !==
                        null && (
                        <Badge
                          icon={
                            <Waves className="size-3.5" />
                          }
                          text={formatDistance(
                            accommodation.distanceToBeach,
                          )}
                        />
                      )}
                    </div>

                    <div className="mt-auto border-t border-border/60 pt-5">
                      <div className="flex items-end justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground/70">
                            Desde
                          </p>

                          {accommodation.pricePerNight !==
                          null ? (
                            <>
                              <p className="mt-1 truncate text-2xl font-bold text-foreground">
                                {formatPrice(
                                  accommodation.pricePerNight,
                                  accommodation.currencyCode,
                                )}
                              </p>

                              <p className="text-xs text-muted-foreground">
                                por noche
                              </p>
                            </>
                          ) : (
                            <p className="mt-1 text-lg font-bold text-foreground">
                              Precio a consultar
                            </p>
                          )}
                        </div>

                        <Link
                          href={getPublicEstablishmentPath(accommodation.citySlug, accommodation.slug)}
                          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white transition hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                          aria-label={`Ver detalles de ${accommodation.name}`}
                        >
                          Ver alojamiento

                          <ArrowRight
                            className="size-4"
                            aria-hidden
                          />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ),
            )}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-border bg-white px-6 py-16 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <BedDouble
                className="size-7"
                aria-hidden
              />
            </div>

            <h2 className="mt-5 text-xl font-bold text-foreground">
              Todavía no hay alojamientos publicados
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Volvé a consultar próximamente para conocer
              nuevas opciones de alojamiento en Reta.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

type CardFeatureProps = {
  icon: React.ReactNode;
  value: string;
  label: string;
};

function CardFeature({
  icon,
  value,
  label,
}: CardFeatureProps) {
  return (
    <div className="rounded-2xl bg-background px-3 py-3 text-center">
      <span className="mx-auto flex size-8 items-center justify-center rounded-lg bg-white text-primary shadow-sm">
        {icon}
      </span>

      <p className="mt-2 text-sm font-bold text-foreground">
        {value}
      </p>

      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

type BadgeProps = {
  icon: React.ReactNode;
  text: string;
};

function Badge({
  icon,
  text,
}: BadgeProps) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-primary">
      {icon}

      {text}
    </span>
  );
}

function formatPrice(
  value: number,
  currencyCode: string,
): string {
  try {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currencyCode} ${new Intl.NumberFormat(
      "es-AR",
    ).format(value)}`;
  }
}

function formatDistance(
  distanceInMeters: number,
): string {
  if (distanceInMeters < 1000) {
    return `${distanceInMeters} m de la playa`;
  }

  return `${new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 1,
  }).format(distanceInMeters / 1000)} km de la playa`;
}