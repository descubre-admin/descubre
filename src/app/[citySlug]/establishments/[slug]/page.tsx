import { ListingAnalyticsTracker } from "@/components/shared/ListingAnalyticsTracker";

import type { ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AirVent,
  ArrowLeft,
  BedDouble,
  CalendarDays,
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
  Tv,
  Users,
  UserRound,
  UtensilsCrossed,
  WashingMachine,
  Waves,
  Wifi,
} from "lucide-react";

import { PublicAvailabilityInquiry } from "@/components/calendar/PublicAvailabilityInquiry";
import { MobileAccommodationInquiryCta } from "@/components/accommodation/MobileAccommodationInquiryCta";
import { PublicComplexEstablishmentDetail } from "@/components/accommodation/PublicComplexEstablishmentDetail";
import { PublicEstablishmentGallery } from "@/components/establishment/PublicEstablishmentGallery";
import { PublicRubricBadges } from "@/components/establishment/PublicRubricBadges";
import { BusinessLocationMap } from "@/components/businesses/BusinessLocationMap";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { PublicPromotionList } from "@/components/promotions/PublicPromotionList";
import { getPublicAccommodationBlockedPeriods } from "@/services/accommodationBlockedPeriodService";
import { getPublicEstablishmentByCityAndSlug } from "@/services/publicEstablishmentService";
import { getPublicEstablishmentPromotions } from "@/services/promotionService";
import { formatSummerBlockedPeriod, getSummerAvailability } from "@/lib/accommodationSeason";
import { getSiteUrl } from "@/lib/siteUrl";
import { formatStoryStay } from "@/utils/createPromotionStory";
import { formatCurrency } from "@/utils/formatCurrency";
import { normalizeWhatsappNumber } from "@/lib/whatsapp";

type PublicEstablishmentPageProps = {
  searchParams: Promise<{ promo?: string | string[] }>;
  params: Promise<{
    citySlug: string;
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
  searchParams,
}: PublicEstablishmentPageProps): Promise<Metadata> {
  const { citySlug, slug } = await params;
  const establishment =
    await getPublicEstablishmentByCityAndSlug(citySlug, slug);

  if (!establishment) {
    return {
      title: "Alojamiento no encontrado",
    };
  }

  const { promo } = await searchParams;
  const promotion = typeof promo === "string"
    ? (await getPublicEstablishmentPromotions(establishment.id)).find(({ id }) => id === promo)
    : undefined;
  const promotionTitle = promotion && `${promotion.title} | ${establishment.name}`;
  const promotionPrice = promotion?.promotionalPrice != null
    ? formatCurrency(promotion.promotionalPrice, promotion.currencyCode)
    : null;
  const stay = promotion && (
    formatStoryStay(promotion.description) ?? formatStoryStay(promotion.shortDescription)
  );
  const promotionDescription = promotion && [
    promotionPrice && `Precio promocional: ${promotionPrice}`,
    stay || promotion.shortDescription?.trim() || promotion.description?.trim(),
    "Consultá disponibilidad en Descubre.",
  ].filter(Boolean).join(" · ");
  const description =
    establishment.description?.trim() ||
    `Conocé ${establishment.name}, un alojamiento ubicado en ${establishment.cityName}.`;
  const promotionUrl = new URL(
    `/${encodeURIComponent(citySlug)}/establishments/${encodeURIComponent(slug)}`,
    getSiteUrl(),
  );
  if (promotion) promotionUrl.searchParams.set("promo", promotion.id);

  const coverImage =
    establishment.images.find((image) => image.isCover) ??
    establishment.images[0];

  return {
    title: `${establishment.name} | ${establishment.cityName}`,
    description,
    openGraph: {
      title: promotionTitle || establishment.name,
      description: promotionDescription || description,
      url: promotionUrl.href,
      siteName: "Descubre",
      type: "website",
      images: coverImage
        ? [
            {
              url: coverImage.publicUrl,
              alt: coverImage.altText ?? establishment.name,
            },
          ]
        : undefined,
    },
  };
}

export default async function PublicEstablishmentPage({
  params,
}: PublicEstablishmentPageProps) {
  const { citySlug, slug } = await params;

  const establishment =
    await getPublicEstablishmentByCityAndSlug(citySlug, slug);

  if (!establishment) {
    notFound();
  }

  if (establishment.accommodationMode === "complex") {
    return <PublicComplexEstablishmentDetail establishment={establishment} />;
  }

  const promotions = await getPublicEstablishmentPromotions(
    establishment.id,
  );

  const accommodation = establishment.accommodation;

  const blockedPeriods = accommodation
    ? await getPublicAccommodationBlockedPeriods(establishment.id)
    : [];

  const summer = accommodation?.isAvailable
    ? getSummerAvailability(blockedPeriods)
    : null;
  const hasSummerBlocks = Boolean(summer?.periods.length);
  const availabilityLabel = summer?.label ??
    (accommodation?.isAvailable ? "Consultar disponibilidad" : "No disponible");

  const pricePerNight = accommodation?.pricePerNight;
  const formattedPrice =
    accommodation && pricePerNight != null && pricePerNight > 0
      ? formatPrice(pricePerNight, accommodation.currencyCode)
      : null;

  const whatsappHref = establishment.whatsapp
    ? buildWhatsappHref(
        establishment.whatsapp,
        establishment.name,
      )
    : null;

  return (
    <main className="min-h-screen bg-white">
      <ListingAnalyticsTracker establishmentId={establishment.id} />
      <div className="mx-auto max-w-7xl px-4 pb-32 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        <nav aria-label="Navegación" className="mb-5">
          <Link
            href="/accommodations"
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-2 text-sm font-semibold text-muted-foreground transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Volver a alojamientos
          </Link>
        </nav>

        <PublicEstablishmentGallery
          establishmentName={establishment.name}
          images={establishment.images}
        />

        <div className="mt-7 flex items-start justify-between gap-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-primary">
                {establishment.categoryName}
              </span>

              {accommodation && !hasSummerBlocks && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    accommodation.isAvailable
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  <CheckCircle2 className="size-3.5" aria-hidden />
                  {availabilityLabel}
                </span>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-black tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
              {establishment.name}
            </h1>

            {summer && summer.periods.length > 0 && (
              <div className="mt-4 flex max-w-md items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-amber-950 sm:p-4 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
                <CalendarDays className="mt-0.5 size-5 shrink-0" aria-hidden />
                <div className="min-w-0">
                  <p className="text-base font-bold leading-snug">{summer.label ?? "Fechas ocupadas"}</p>
                  <ul className="mt-1 space-y-1 text-base font-semibold leading-snug">
                    {summer.periods.map((period) => (
                      <li key={period.startDate}>{formatSummerBlockedPeriod(period)}</li>
                    ))}
                  </ul>
                  <a
                    href="#availability"
                    className="mt-1 inline-flex min-h-11 items-center rounded-sm text-sm font-bold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
                  >
                    Consultar otras fechas
                  </a>
                </div>
              </div>
            )}

            <div className="mt-3">
              <PublicRubricBadges rubrics={establishment.rubrics} />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground sm:text-base">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground/80">
                <MapPin className="size-4 text-primary" aria-hidden />
                {establishment.cityName}
              </span>

              {establishment.address && (
                <>
                  <span className="hidden text-border sm:inline">•</span>
                  <span>{establishment.address}</span>
                </>
              )}

              {accommodation?.distanceToBeach !== null &&
                accommodation?.distanceToBeach !== undefined && (
                  <>
                    <span className="hidden text-border sm:inline">•</span>
                    <span>
                      A {formatDistance(accommodation.distanceToBeach)} de la playa
                    </span>
                  </>
                )}
            </div>
          </div>

          <FavoriteButton
            establishmentId={establishment.id}
            establishmentName={establishment.name}
            className="mt-1 shrink-0"
          />
        </div>

        {accommodation && (
          <div className="mt-7 grid grid-cols-2 gap-x-2 gap-y-4 border-y border-border/70 py-5 sm:flex sm:flex-wrap sm:gap-x-0">
            <CompactFeature
              icon={<Users className="size-5" />}
              value={`${accommodation.capacity}`}
              label={formatLabel(
                accommodation.capacity,
                "huésped",
                "huéspedes",
              )}
            />
            <CompactFeature
              icon={<BedDouble className="size-5" />}
              value={`${accommodation.bedrooms}`}
              label={formatLabel(
                accommodation.bedrooms,
                "dormitorio",
                "dormitorios",
              )}
            />
            <CompactFeature
              icon={<ShowerHead className="size-5" />}
              value={`${accommodation.bathrooms}`}
              label={formatLabel(
                accommodation.bathrooms,
                "baño",
                "baños",
              )}
            />
            <CompactFeature
              icon={<Car className="size-5" />}
              value={accommodation.hasGarage ? "Sí" : "No"}
              label="cochera"
            />
            <CompactFeature
              icon={<PawPrint className="size-5" />}
              value={accommodation.allowsPets ? "Sí" : "No"}
              label="mascotas"
            />
            {accommodation.distanceToBeach !== null && (
              <CompactFeature
                icon={<Waves className="size-5" />}
                value={formatDistance(accommodation.distanceToBeach)}
                label="de la playa"
              />
            )}
          </div>
        )}

        <div className="mt-3 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-12">
          <div className="min-w-0">
            {establishment.description && (
              <section className="border-b border-border/70 py-8 sm:py-10">
                <SectionHeading
                  title="Sobre este alojamiento"
                  description="Conocé el espacio y todo lo que vas a encontrar durante tu estadía."
                />

                <p className="mt-5 max-w-3xl whitespace-pre-line text-base leading-8 text-muted-foreground sm:text-[1.05rem]">
                  {establishment.description}
                </p>
              </section>
            )}

            {establishment.latitude !== null && establishment.longitude !== null && (
              <section className="border-b border-border/70 py-8 sm:py-10">
                <SectionHeading title="Ubicación" description="Mirá dónde está ubicado este alojamiento." />
                <div className="mt-6">
                  <BusinessLocationMap latitude={establishment.latitude} longitude={establishment.longitude} name={establishment.name} />
                </div>
              </section>
            )}

            {accommodation && accommodation.amenities.length > 0 && (
              <section className="border-b border-border/70 py-7 sm:py-9">
                <SectionHeading title="Lo que ofrece" description="Comodidades y servicios disponibles en este alojamiento." />
                <div className="mt-4 flex flex-wrap gap-2 sm:gap-2.5">
                  {accommodation.amenities.slice(0, 6).map((amenity) => (
                    <AmenityItem
                      key={amenity.id}
                      name={amenity.name}
                      slug={amenity.slug}
                      iconName={amenity.iconName}
                    />
                  ))}
                </div>

                {accommodation.amenities.length > 6 ? (
                  <details className="group mt-4 open:flex open:flex-col">
                    <summary className="inline-flex min-h-10 w-fit cursor-pointer list-none items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 group-open:order-2 group-open:mt-4 [&::-webkit-details-marker]:hidden">
                      <span className="group-open:hidden">
                        Ver todos los amenities ({accommodation.amenities.length})
                      </span>
                      <span className="hidden group-open:inline">
                        Ver menos
                      </span>
                    </summary>

                    <div className="mt-4 flex flex-wrap gap-2 sm:gap-2.5 group-open:order-1 group-open:mt-0">
                      {accommodation.amenities.slice(6).map((amenity) => (
                        <AmenityItem
                          key={amenity.id}
                          name={amenity.name}
                          slug={amenity.slug}
                          iconName={amenity.iconName}
                        />
                      ))}
                    </div>
                  </details>
                ) : null}
              </section>
            )}

            <PublicPromotionList
              promotions={promotions}
              establishment={{
                name: establishment.name,
                whatsapp: establishment.whatsapp,
                url: new URL(
                  `/${encodeURIComponent(citySlug)}/establishments/${encodeURIComponent(slug)}`,
                  getSiteUrl(),
                ).href,
              }}
            />

            {accommodation && (
              <section
                id="availability"
                className="scroll-mt-24 border-b border-border/70 py-8 sm:py-10"
              >
                <SectionHeading
                  title="Disponibilidad"
                  description="Elegí tus fechas y la cantidad de huéspedes para enviar una consulta completa."
                />

                <div className="mt-6 rounded-3xl bg-background/70 p-4 sm:p-6">
                  <PublicAvailabilityInquiry
                    establishmentName={establishment.name}
                    whatsapp={establishment.whatsapp}
                    maximumGuests={accommodation.capacity}
                    blockedPeriods={blockedPeriods}
                  />
                </div>
              </section>
            )}

            <section className="border-b border-border/70 py-8 lg:hidden">
              <SectionHeading
                title="Anfitrión"
                description="Conocé quién está detrás de este alojamiento."
              />

              <div className="mt-5 rounded-3xl border border-border/80 bg-white p-5 shadow-lg shadow-slate-900/5 dark:bg-card">
                <HostSummary
                  host={establishment.host}
                  establishmentName={establishment.name}
                />
              </div>
            </section>

            <section className="py-8 sm:py-10">
              <SectionHeading
                title="Antes de reservar"
                description="Descubre conecta viajeros con alojamientos para que puedan coordinar directamente."
              />

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <InfoItem
                  icon={<MessageCircle className="size-5" />}
                  title="Contacto directo"
                  text="La consulta se realiza directamente con el responsable del alojamiento, sin intermediarios."
                />
                <InfoItem
                  icon={<ShieldCheck className="size-5" />}
                  title="Confirmá los detalles"
                  text="Verificá disponibilidad, tarifa final y condiciones antes de concretar la estadía."
                />
              </div>
            </section>
          </div>

          <aside className="hidden lg:block lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-3xl border border-border/80 bg-white shadow-xl shadow-slate-900/10">
              <div className="p-6">
                {formattedPrice ? (
                  <div className="flex items-end gap-2">
                    <span className="text-3xl font-black tracking-tight text-primary">
                      {formattedPrice}
                    </span>
                    <span className="pb-1 text-sm text-muted-foreground">
                      / noche
                    </span>
                  </div>
                ) : (
                  <p className="text-2xl font-black text-foreground">
                    Precio a consultar
                  </p>
                )}

                <p className="mt-2 text-sm text-muted-foreground">
                  Confirmá el precio final con el alojamiento.
                </p>

                {accommodation && (
                  <div
                    className={`mt-5 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold ${
                      accommodation.isAvailable && !summer?.label
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    <CheckCircle2 className="size-5" aria-hidden />
                    {availabilityLabel}
                  </div>
                )}

                <a
                  href="#availability"
                  className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-primary px-5 text-center font-bold text-white shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  {hasSummerBlocks ? "Consultar otras fechas" : "Consultar disponibilidad"}
                </a>

                {whatsappHref && (
                  <a
                    data-listing-whatsapp
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-primary/35 px-5 text-center font-bold text-primary transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <MessageCircle className="size-5" aria-hidden />
                    Contactar por WhatsApp
                  </a>
                )}

                <div className="mt-5 flex items-start gap-3 rounded-2xl bg-secondary/70 p-4">
                  <ShieldCheck
                    className="mt-0.5 size-5 shrink-0 text-primary"
                    aria-hidden
                  />
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      Contacto sin intermediarios
                    </p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      Descubre no cobra por realizar la consulta. Confirmá los datos antes de reservar.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-3xl border border-border/80 bg-white p-6 shadow-lg shadow-slate-900/5">
              <h2 className="text-lg font-black tracking-tight text-foreground">
                Anfitrión
              </h2>

              <div className="mt-4">
                <HostSummary
                  host={establishment.host}
                  establishmentName={establishment.name}
                />
              </div>
            </div>
          </aside>
        </div>
      </div>

      {accommodation && (
        <MobileAccommodationInquiryCta
          formattedPrice={formattedPrice}
          availabilityLabel={availabilityLabel}
          actionLabel={hasSummerBlocks ? "Otras fechas" : "Consultar"}
        />
      )}

    </main>
  );
}

function HostSummary({
  host,
  establishmentName,
}: {
  host:
    | {
        firstName: string;
        lastName: string;
        avatarUrl: string | null;
      }
    | null
    | undefined;
  establishmentName: string;
}) {
  const hostName = host
    ? formatHostName(host.firstName, host.lastName)
    : `Anfitrión de ${establishmentName}`;

  return (
    <div className="flex items-center gap-4">
      <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-lg font-black text-primary">
        {host?.avatarUrl ? (
          <Image
            src={host.avatarUrl}
            alt={`Foto de ${hostName}`}
            fill
            sizes="56px"
            className="object-cover"
          />
        ) : host ? (
          getInitials(host.firstName, host.lastName)
        ) : (
          <UserRound className="size-6" aria-hidden />
        )}
      </div>

      <div className="min-w-0">
        <p className="truncate font-bold text-foreground">{hostName}</p>
        <p className="mt-1 text-sm font-medium text-primary">
          Anfitrión en Descubre
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Contacto directo con el responsable del alojamiento.
        </p>
      </div>
    </div>
  );
}

function formatHostName(firstName: string, lastName: string): string {
  const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
  return fullName || "Anfitrión";
}

function getInitials(firstName: string, lastName: string): string {
  const firstInitial = firstName.trim().charAt(0);
  const lastInitial = lastName.trim().charAt(0);
  return `${firstInitial}${lastInitial}`.toUpperCase() || "A";
}

type CompactFeatureProps = {
  icon: ReactNode;
  value: string;
  label: string;
};

function CompactFeature({
  icon,
  value,
  label,
}: CompactFeatureProps) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 border-border/70 px-1 sm:min-w-[145px] sm:flex-1 sm:gap-3 sm:border-r sm:px-5 sm:first:pl-0 sm:last:border-r-0">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="font-bold leading-tight text-foreground">{value}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
      </div>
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
    <div className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border/70 bg-white px-3 py-2 transition hover:border-primary/25 hover:bg-secondary/25 dark:bg-card">
      <span className="flex size-6 shrink-0 items-center justify-center text-primary [&>svg]:size-4">
        {getAmenityIcon(slug, iconName)}
      </span>
      <span className="text-xs font-semibold text-foreground sm:text-sm">{name}</span>
    </div>
  );
}

function getAmenityIcon(
  slug: string,
  iconName: string | null,
): ReactNode {
  const normalizedValue = `${slug} ${iconName ?? ""}`.toLowerCase();

  if (
    normalizedValue.includes("wifi") ||
    normalizedValue.includes("internet")
  ) {
    return <Wifi className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("pileta") ||
    normalizedValue.includes("piscina") ||
    normalizedValue.includes("pool")
  ) {
    return <Waves className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("parrilla") ||
    normalizedValue.includes("grill") ||
    normalizedValue.includes("barbecue")
  ) {
    return <Flame className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("aire") ||
    normalizedValue.includes("air-conditioning") ||
    normalizedValue.includes("air_conditioning")
  ) {
    return <AirVent className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("television") ||
    normalizedValue.includes("smart-tv") ||
    normalizedValue.includes("smart_tv") ||
    normalizedValue.includes("tv")
  ) {
    return <Tv className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("cocina") ||
    normalizedValue.includes("kitchen")
  ) {
    return <ChefHat className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("comedor") ||
    normalizedValue.includes("vajilla") ||
    normalizedValue.includes("utensil")
  ) {
    return <UtensilsCrossed className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("heladera") ||
    normalizedValue.includes("refrigerador") ||
    normalizedValue.includes("refrigerator")
  ) {
    return <Refrigerator className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("lavarropas") ||
    normalizedValue.includes("lavadora") ||
    normalizedValue.includes("washing")
  ) {
    return <WashingMachine className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("cochera") ||
    normalizedValue.includes("garage") ||
    normalizedValue.includes("parking")
  ) {
    return <CircleParking className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("mascota") ||
    normalizedValue.includes("pet")
  ) {
    return <PawPrint className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("cama") ||
    normalizedValue.includes("bed")
  ) {
    return <BedDouble className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("baño") ||
    normalizedValue.includes("ducha") ||
    normalizedValue.includes("bathroom") ||
    normalizedValue.includes("shower")
  ) {
    return <ShowerHead className="size-5" aria-hidden />;
  }

  if (
    normalizedValue.includes("auto") ||
    normalizedValue.includes("car")
  ) {
    return <Car className="size-5" aria-hidden />;
  }

  return <Check className="size-5" aria-hidden />;
}

type SectionHeadingProps = {
  title: string;
  description: string;
};

function SectionHeading({
  title,
  description,
}: SectionHeadingProps) {
  return (
    <div>
      <h2 className="text-2xl font-black tracking-tight text-foreground">
        {title}
      </h2>
      <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

type InfoItemProps = {
  icon: ReactNode;
  title: string;
  text: string;
};

function InfoItem({
  icon,
  title,
  text,
}: InfoItemProps) {
  return (
    <div className="flex gap-4 rounded-2xl bg-background/70 p-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
        {icon}
      </span>
      <div>
        <h3 className="font-bold text-foreground">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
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
    return `${currencyCode} ${new Intl.NumberFormat("es-AR").format(value)}`;
  }
}

function formatLabel(
  value: number,
  singular: string,
  plural: string,
): string {
  return value === 1 ? singular : plural;
}

function formatDistance(distanceInMeters: number): string {
  if (distanceInMeters < 1000) {
    return `${distanceInMeters} m`;
  }

  return `${new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 1,
  }).format(distanceInMeters / 1000)} km`;
}

function buildWhatsappHref(
  whatsapp: string,
  establishmentName: string,
): string | null {
  const phoneNumber = normalizeWhatsappNumber(whatsapp);

  if (!phoneNumber) {
    return null;
  }

  const message = encodeURIComponent(
    `Hola, vi ${establishmentName} en Descubre y quisiera consultar disponibilidad y condiciones.`,
  );

  return `https://wa.me/${phoneNumber}?text=${message}`;
}
