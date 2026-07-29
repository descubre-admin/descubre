/* eslint-disable @next/next/no-img-element */

import type { Metadata } from "next";
import Link from "next/link";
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
    <main className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-sky-700">
            Descubre Reta
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Alojamientos
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Encontrá casas, departamentos y cabañas
            para disfrutar tu estadía en Reta.
          </p>

          <p className="mt-4 text-sm font-semibold text-slate-500">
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
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-slate-200/70"
                >
                  <Link
                    href={`/establishments/${accommodation.slug}`}
                    className="relative block aspect-[4/3] overflow-hidden bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600"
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
                      <div className="flex size-full items-center justify-center bg-gradient-to-br from-emerald-100 via-sky-50 to-slate-100">
                        <div className="flex flex-col items-center text-center text-slate-500">
                          <div className="flex size-16 items-center justify-center rounded-full bg-white/80 text-emerald-700 shadow-sm backdrop-blur">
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

                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/35 to-transparent" />

                    <div className="absolute left-4 top-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm backdrop-blur ${
                          accommodation.isAvailable
                            ? "bg-white/95 text-emerald-700"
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
                        href={`/establishments/${accommodation.slug}`}
                        className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                      >
                        <h2 className="text-xl font-bold tracking-tight text-slate-950 transition group-hover:text-emerald-700">
                          {accommodation.name}
                        </h2>
                      </Link>

                      <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                        <MapPin
                          className="size-4 shrink-0 text-emerald-700"
                          aria-hidden
                        />

                        <span>Reta</span>
                      </div>
                    </div>

                    {accommodation.description && (
                      <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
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

                    <div className="mt-auto border-t border-slate-100 pt-5">
                      <div className="flex items-end justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Desde
                          </p>

                          {accommodation.pricePerNight !==
                          null ? (
                            <>
                              <p className="mt-1 truncate text-2xl font-bold text-slate-950">
                                {formatPrice(
                                  accommodation.pricePerNight,
                                  accommodation.currencyCode,
                                )}
                              </p>

                              <p className="text-xs text-slate-500">
                                por noche
                              </p>
                            </>
                          ) : (
                            <p className="mt-1 text-lg font-bold text-slate-950">
                              Precio a consultar
                            </p>
                          )}
                        </div>

                        <Link
                          href={`/establishments/${accommodation.slug}`}
                          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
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
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <BedDouble
                className="size-7"
                aria-hidden
              />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-950">
              Todavía no hay alojamientos publicados
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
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
    <div className="rounded-2xl bg-slate-50 px-3 py-3 text-center">
      <span className="mx-auto flex size-8 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm">
        {icon}
      </span>

      <p className="mt-2 text-sm font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-0.5 truncate text-[11px] text-slate-500">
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
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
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