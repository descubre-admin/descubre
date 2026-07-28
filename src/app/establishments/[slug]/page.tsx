import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AirVent,
  ArrowLeft,
  BedDouble,
  CalendarCheck2,
  Car,
  Check,
  CheckCircle2,
  ChefHat,
  CircleParking,
  Flame,
  MapPin,
  MessageCircle,
  PawPrint,
  Refrigerator,
  ShieldCheck,
  ShowerHead,
  Sparkles,
  Tv,
  Users,
  UtensilsCrossed,
  WashingMachine,
  Waves,
  Wifi,
} from "lucide-react";

import { PublicEstablishmentGallery } from "@/components/establishment/PublicEstablishmentGallery";
import { getPublicEstablishmentBySlug } from "@/services/publicEstablishmentService";
import { AvailabilityCalendar } from "@/components/calendar/AvailabilityCalendar";
import { getPublicAccommodationBlockedPeriods } from "@/services/accommodationBlockedPeriodService";

type PublicEstablishmentPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: PublicEstablishmentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const establishment =
    await getPublicEstablishmentBySlug(slug);

  if (!establishment) {
    return {
      title: "Alojamiento no encontrado",
    };
  }

  const description =
    establishment.description?.trim() ||
    `Conocé ${establishment.name}, un alojamiento ubicado en ${establishment.cityName}.`;

  const coverImage =
    establishment.images.find(
      (image) => image.isCover,
    ) ?? establishment.images[0];

  return {
    title: `${establishment.name} | ${establishment.cityName}`,
    description,
    openGraph: {
      title: establishment.name,
      description,
      type: "website",
      images: coverImage
        ? [
            {
              url: coverImage.publicUrl,
              alt:
                coverImage.altText ??
                establishment.name,
            },
          ]
        : undefined,
    },
  };
}

export default async function PublicEstablishmentPage({
  params,
}: PublicEstablishmentPageProps) {
  const { slug } = await params;

  const establishment =
    await getPublicEstablishmentBySlug(slug);

  if (!establishment) {
    notFound();
  }

  const accommodation =
    establishment.accommodation;

  const blockedPeriods =
    accommodation
      ? await getPublicAccommodationBlockedPeriods(
          establishment.id,
        )
      : [];

  const whatsappHref = buildWhatsappHref(
    establishment.whatsapp,
    establishment.name,
  );

  const formattedPrice =
    accommodation?.pricePerNight !== null &&
    accommodation?.pricePerNight !== undefined
      ? formatPrice(
          accommodation.pricePerNight,
          accommodation.currencyCode,
        )
      : null;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 sm:pb-20 sm:pt-8 lg:px-8">
        <nav
          aria-label="Navegación"
          className="mb-5"
        >
          <Link
            href="/accommodations"
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-emerald-700 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <ArrowLeft
              className="size-4"
              aria-hidden="true"
            />

            Volver a alojamientos
          </Link>
        </nav>

        <PublicEstablishmentGallery
          establishmentName={establishment.name}
          images={establishment.images}
        />

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="min-w-0 space-y-8">
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-sky-700">
                      {establishment.categoryName}
                    </span>

                    {accommodation && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          accommodation.isAvailable
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        <CheckCircle2
                          className="size-3.5"
                          aria-hidden="true"
                        />

                        {accommodation.isAvailable
                          ? "Disponible"
                          : "Consultar disponibilidad"}
                      </span>
                    )}
                  </div>

                  <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
                    {establishment.name}
                  </h1>

                  <div className="mt-4 flex items-center gap-2 text-base text-slate-600">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-emerald-700">
                      <MapPin
                        className="size-5"
                        aria-hidden="true"
                      />
                    </span>

                    <span className="font-medium">
                      {establishment.cityName}
                    </span>
                  </div>
                </div>

                {formattedPrice && (
                  <div className="w-fit shrink-0 rounded-2xl bg-slate-950 px-5 py-4 text-white shadow-sm">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-300">
                      Desde
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                      {formattedPrice}
                    </p>

                    <p className="mt-0.5 text-sm text-slate-300">
                      por noche
                    </p>
                  </div>
                )}
              </div>

              {accommodation && (
                <div className="mt-8 grid grid-cols-2 gap-3 border-t border-slate-100 pt-8 sm:grid-cols-3">
                  <Feature
                    icon={
                      <Users className="size-5" />
                    }
                    value={`${accommodation.capacity}`}
                    label={formatLabel(
                      accommodation.capacity,
                      "huésped",
                      "huéspedes",
                    )}
                  />

                  <Feature
                    icon={
                      <BedDouble className="size-5" />
                    }
                    value={`${accommodation.bedrooms}`}
                    label={formatLabel(
                      accommodation.bedrooms,
                      "dormitorio",
                      "dormitorios",
                    )}
                  />

                  <Feature
                    icon={
                      <ShowerHead className="size-5" />
                    }
                    value={`${accommodation.bathrooms}`}
                    label={formatLabel(
                      accommodation.bathrooms,
                      "baño",
                      "baños",
                    )}
                  />

                  <Feature
                    icon={
                      <Car className="size-5" />
                    }
                    value={
                      accommodation.hasGarage
                        ? "Sí"
                        : "No"
                    }
                    label="cochera"
                  />

                  <Feature
                    icon={
                      <PawPrint className="size-5" />
                    }
                    value={
                      accommodation.allowsPets
                        ? "Sí"
                        : "No"
                    }
                    label="mascotas"
                  />

                  {accommodation.distanceToBeach !==
                    null && (
                    <Feature
                      icon={
                        <Waves className="size-5" />
                      }
                      value={formatDistance(
                        accommodation.distanceToBeach,
                      )}
                      label="de la playa"
                    />
                  )}
                </div>
              )}
            </section>

            {establishment.description && (
              <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                <SectionTitle
                  icon={
                    <Sparkles className="size-5" />
                  }
                  title="Sobre este alojamiento"
                  description="Conocé sus principales características antes de realizar tu consulta."
                />

                <p className="mt-6 whitespace-pre-line text-base leading-8 text-slate-600">
                  {establishment.description}
                </p>
              </section>
            )}

            {accommodation &&
  accommodation.amenities.length > 0 && (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
      <SectionTitle
        icon={<Sparkles className="size-5" />}
        title="Comodidades"
        description="Todo lo que este alojamiento ofrece durante tu estadía."
      />

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {accommodation.amenities.map((amenity) => (
              <AmenityItem
                key={amenity.id}
                name={amenity.name}
                slug={amenity.slug}
                iconName={amenity.iconName}
              />
            ))}
          </div>
        </section>
      )}
            {accommodation && (
              <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                <SectionTitle
                  icon={
                    <CalendarCheck2 className="size-5" />
                  }
                  title="Disponibilidad"
                  description="Consultá las fechas disponibles antes de comunicarte con el alojamiento."
                />

                <div className="mt-6">
                  <AvailabilityCalendar
                    blockedPeriods={blockedPeriods}
                  />
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-600">
                    🟢 <strong>Disponible</strong>
                  </p>

                  <p className="mt-2 text-sm text-slate-600">
                    🔴 <strong>No disponible</strong>
                  </p>

                  <p className="mt-4 text-xs text-slate-500">
                    Las fechas marcadas en rojo ya se encuentran ocupadas o bloqueadas por el propietario.
                  </p>
                </div>
              </section>
            )}

            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <SectionTitle
                icon={
                  <ShieldCheck className="size-5" />
                }
                title="Información para tu estadía"
                description="Confirmá los detalles directamente con el responsable del alojamiento."
              />

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <InfoItem
                  icon={
                    <MessageCircle className="size-5" />
                  }
                  title="Contacto directo"
                  text="La consulta se realiza directamente con el responsable del alojamiento, sin intermediarios."
                />

                <InfoItem
                  icon={
                    <CalendarCheck2 className="size-5" />
                  }
                  title="Confirmá disponibilidad"
                  text="Consultá las fechas, la tarifa final y las condiciones antes de confirmar la estadía."
                />
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-lg shadow-slate-200/50">
              <div className="border-b border-slate-100 p-6">
                <p className="text-sm font-semibold text-slate-500">
                  Consultá tu estadía
                </p>

                {formattedPrice ? (
                  <div className="mt-3 flex flex-wrap items-end gap-2">
                    <span className="text-3xl font-bold tracking-tight text-slate-950">
                      {formattedPrice}
                    </span>

                    <span className="pb-1 text-sm text-slate-500">
                      / noche
                    </span>
                  </div>
                ) : (
                  <p className="mt-3 text-2xl font-bold text-slate-950">
                    Precio a consultar
                  </p>
                )}

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Escribí para confirmar fechas,
                  cantidad de huéspedes, precio final
                  y condiciones.
                </p>
              </div>

              <div className="space-y-3 p-6">
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-center font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                  >
                    <MessageCircle
                      className="size-5"
                      aria-hidden="true"
                    />

                    Consultar por WhatsApp
                  </a>
                ) : (
                  <div className="rounded-2xl bg-slate-100 px-4 py-3 text-center text-sm font-medium leading-6 text-slate-500">
                    Este alojamiento todavía no
                    publicó un medio de contacto.
                  </div>
                )}

                <Link
                  href="/accommodations"
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-slate-200 px-5 text-center font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                >
                  Ver otros alojamientos
                </Link>
              </div>

              <div className="flex items-start gap-3 bg-slate-50 px-6 py-5 text-sm leading-6 text-slate-500">
                <ShieldCheck
                  className="mt-0.5 size-5 shrink-0 text-sky-700"
                  aria-hidden="true"
                />

                <p>
                  Descubre muestra la información
                  publicada por cada establecimiento.
                  Verificá los detalles antes de
                  concretar una reserva.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {whatsappHref && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-center font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <MessageCircle
              className="size-5"
              aria-hidden="true"
            />

            Consultar por WhatsApp
          </a>
        </div>
      )}
    </main>
  );
}

type FeatureProps = {
  icon: React.ReactNode;
  value: string;
  label: string;
};

function Feature({
  icon,
  value,
  label,
}: FeatureProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/40">
      <span className="flex size-10 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
        {icon}
      </span>

      <p className="mt-3 text-lg font-bold text-slate-950">
        {value}
      </p>

      <p className="text-sm text-slate-500">
        {label}
      </p>
    </div>
  );
}

type AmenityItemProps = {
  name: string;
  slug: string;
  iconName: string | null;
};

function AmenityItem({
  name,
  slug,
  iconName,
}: AmenityItemProps) {
  return (
    <div className="flex min-h-16 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 transition hover:border-emerald-200 hover:bg-emerald-50/50">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
        {getAmenityIcon(slug, iconName)}
      </span>

      <span className="text-sm font-semibold text-slate-800">
        {name}
      </span>
    </div>
  );
}

function getAmenityIcon(
  slug: string,
  iconName: string | null,
): React.ReactNode {
  const normalizedValue =
    `${slug} ${iconName ?? ""}`.toLowerCase();

  if (
    normalizedValue.includes("wifi") ||
    normalizedValue.includes("internet")
  ) {
    return <Wifi className="size-5" aria-hidden="true" />;
  }

  if (
    normalizedValue.includes("pileta") ||
    normalizedValue.includes("piscina") ||
    normalizedValue.includes("pool")
  ) {
    return <Waves className="size-5" aria-hidden="true" />;
  }

  if (
    normalizedValue.includes("parrilla") ||
    normalizedValue.includes("grill") ||
    normalizedValue.includes("barbecue")
  ) {
    return <Flame className="size-5" aria-hidden="true" />;
  }

  if (
    normalizedValue.includes("aire") ||
    normalizedValue.includes("air-conditioning") ||
    normalizedValue.includes("air_conditioning")
  ) {
    return <AirVent className="size-5" aria-hidden="true" />;
  }

  if (
    normalizedValue.includes("television") ||
    normalizedValue.includes("smart-tv") ||
    normalizedValue.includes("smart_tv") ||
    normalizedValue.includes("tv")
  ) {
    return <Tv className="size-5" aria-hidden="true" />;
  }

  if (
    normalizedValue.includes("cocina") ||
    normalizedValue.includes("kitchen")
  ) {
    return <ChefHat className="size-5" aria-hidden="true" />;
  }

  if (
    normalizedValue.includes("comedor") ||
    normalizedValue.includes("vajilla") ||
    normalizedValue.includes("utensil")
  ) {
    return (
      <UtensilsCrossed
        className="size-5"
        aria-hidden="true"
      />
    );
  }

  if (
    normalizedValue.includes("heladera") ||
    normalizedValue.includes("refrigerador") ||
    normalizedValue.includes("refrigerator")
  ) {
    return (
      <Refrigerator
        className="size-5"
        aria-hidden="true"
      />
    );
  }

  if (
    normalizedValue.includes("lavarropas") ||
    normalizedValue.includes("lavadora") ||
    normalizedValue.includes("washing")
  ) {
    return (
      <WashingMachine
        className="size-5"
        aria-hidden="true"
      />
    );
  }

  if (
    normalizedValue.includes("cochera") ||
    normalizedValue.includes("garage") ||
    normalizedValue.includes("parking")
  ) {
    return (
      <CircleParking
        className="size-5"
        aria-hidden="true"
      />
    );
  }

  if (
    normalizedValue.includes("mascota") ||
    normalizedValue.includes("pet")
  ) {
    return (
      <PawPrint className="size-5" aria-hidden="true" />
    );
  }

  if (
    normalizedValue.includes("cama") ||
    normalizedValue.includes("bed")
  ) {
    return (
      <BedDouble className="size-5" aria-hidden="true" />
    );
  }

  if (
    normalizedValue.includes("baño") ||
    normalizedValue.includes("ducha") ||
    normalizedValue.includes("bathroom") ||
    normalizedValue.includes("shower")
  ) {
    return (
      <ShowerHead className="size-5" aria-hidden="true" />
    );
  }

  if (
    normalizedValue.includes("auto") ||
    normalizedValue.includes("car")
  ) {
    return <Car className="size-5" aria-hidden="true" />;
  }

  return <Check className="size-5" aria-hidden="true" />;
}
type SectionTitleProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
};

function SectionTitle({
  icon,
  title,
  description,
}: SectionTitleProps) {
  return (
    <div className="flex items-start gap-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        {icon}
      </span>

      <div>
        <h2 className="text-xl font-bold text-slate-950 sm:text-2xl">
          {title}
        </h2>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

type InfoItemProps = {
  icon: React.ReactNode;
  title: string;
  text: string;
};

function InfoItem({
  icon,
  title,
  text,
}: InfoItemProps) {
  return (
    <div className="flex gap-4 rounded-2xl bg-slate-50 p-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
        {icon}
      </span>

      <div>
        <h3 className="font-bold text-slate-900">
          {title}
        </h3>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          {text}
        </p>
      </div>
    </div>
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

function formatLabel(
  value: number,
  singular: string,
  plural: string,
): string {
  return value === 1 ? singular : plural;
}

function formatDistance(
  distanceInMeters: number,
): string {
  if (distanceInMeters < 1000) {
    return `${distanceInMeters} m`;
  }

  return `${new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 1,
  }).format(distanceInMeters / 1000)} km`;
}

function buildWhatsappHref(
  whatsapp: string | null,
  establishmentName: string,
): string | null {
  if (!whatsapp) {
    return null;
  }

  const phoneNumber = whatsapp.replace(/\D/g, "");

  if (!phoneNumber) {
    return null;
  }

  const message = encodeURIComponent(
    `Hola, vi ${establishmentName} en Descubre y quisiera consultar disponibilidad y tarifas.`,
  );

  return `https://wa.me/${phoneNumber}?text=${message}`;
}