import { ListingAnalyticsTracker } from "@/components/shared/ListingAnalyticsTracker";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Navigation,
  Wrench,
  BadgeCheck,
  BriefcaseBusiness,
  House,
} from "lucide-react";

import { BusinessLocationMap } from "@/components/businesses/BusinessLocationMap";
import { PublicBusinessCard } from "@/components/businesses/PublicBusinessCard";
import { PublicEstablishmentGallery } from "@/components/establishment/PublicEstablishmentGallery";
import { PublicRubricBadges } from "@/components/establishment/PublicRubricBadges";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { PublicPromotionList } from "@/components/promotions/PublicPromotionList";
import {
  getPublicEstablishmentByCityAndSlug,
  getPublishedServices,
} from "@/services/publicEstablishmentService";
import { getPublicEstablishmentPromotions } from "@/services/promotionService";
import {
  formatBusinessHoursDay,
  getBusinessDayLabel,
  getBusinessOpenStatus,
} from "@/utils/businessHours";

type ServicePageProps = {
  params: Promise<{
    citySlug: string;
    slug: string;
  }>;
};

function normalizeWhatsapp(whatsapp: string): string {
  return whatsapp.replace(/\D/g, "");
}

function createWhatsappUrl(
  whatsapp: string | null,
  serviceName: string,
): string | null {
  if (!whatsapp?.trim()) return null;

  const phoneNumber = normalizeWhatsapp(whatsapp);
  if (!phoneNumber) return null;

  const message = encodeURIComponent(
    `Hola, vi ${serviceName} en Descubre y quisiera realizar una consulta.`,
  );

  return `https://wa.me/${phoneNumber}?text=${message}`;
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { citySlug, slug } = await params;
  const service = await getPublicEstablishmentByCityAndSlug(citySlug, slug);

  if (!service || service.categorySlug !== "services") {
    return { title: "Servicio no encontrado" };
  }

  const description =
    service.description?.trim() ||
    `Conocé ${service.name}, un servicio disponible en ${service.cityName}.`;

  const coverImage =
    service.images.find((image) => image.isCover) ?? service.images[0];

  return {
    title: `${service.name} | ${service.cityName}`,
    description,
    openGraph: {
      title: service.name,
      description,
      type: "website",
      images: coverImage
        ? [{ url: coverImage.publicUrl, alt: coverImage.altText ?? service.name }]
        : undefined,
    },
  };
}

export default async function ServicePage({
  params,
}: ServicePageProps) {
  const { citySlug, slug } = await params;
  const service = await getPublicEstablishmentByCityAndSlug(citySlug, slug);

  if (!service || service.categorySlug !== "services") {
    notFound();
  }

  const [promotions, allServices] = await Promise.all([
    getPublicEstablishmentPromotions(service.id),
    getPublishedServices(citySlug),
  ]);

  const relatedServices = allServices
    .filter(
      (item) =>
        item.id !== service.id &&
        item.citySlug === service.citySlug,
    )
    .slice(0, 3);

  const whatsappUrl = createWhatsappUrl(service.whatsapp, service.name);
  const instagramUrl = service.instagramUrl?.trim() || null;

  const mapsQuery =
    service.latitude !== null && service.longitude !== null
      ? `${service.latitude},${service.longitude}`
      : service.address?.trim()
        ? `${service.address}, ${service.cityName}`
        : service.cityName;

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    mapsQuery,
  )}`;

  const openStatus = getBusinessOpenStatus(service.businessHours);
  const serviceLocationLabel =
    service.serviceDetails?.coverageArea?.trim() ||
    service.address?.trim() ||
    service.cityName;

  return (
    <main className="min-h-screen bg-background">
      <ListingAnalyticsTracker establishmentId={service.id} />
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        <nav aria-label="Navegación" className="mb-5">
          <Link
            href="/services"
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-card hover:text-primary hover:shadow-sm"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Volver a servicios
          </Link>
        </nav>

        <PublicEstablishmentGallery
          establishmentName={service.name}
          images={service.images}
        />

        <section className="border-b border-border/70 py-7 sm:py-9">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-primary">
                  Servicios
                </span>

                {service.businessHours.length > 0 ? (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                      openStatus.isOpen
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {openStatus.label}
                  </span>
                ) : null}
              </div>

              <div className="mt-4 flex items-start gap-3">
                <div className="min-w-0">
                  <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                    {service.name}
                  </h1>


                <div className="mt-3">
                  <PublicRubricBadges rubrics={service.rubrics} />
                </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground sm:text-base">
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="size-4 text-primary" aria-hidden />
                      {serviceLocationLabel}
                    </span>
                  </div>
                </div>

                <FavoriteButton
                  establishmentId={service.id}
                  establishmentName={service.name}
                  className="mt-1 shrink-0"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {whatsappUrl ? (
                <a
                  data-listing-whatsapp
                    href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 font-bold text-white transition hover:bg-primary/90"
                >
                  <MessageCircle className="size-5" aria-hidden />
                  WhatsApp
                </a>
              ) : null}

              {(service.latitude !== null || service.address?.trim()) ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-white px-5 font-semibold text-foreground transition hover:bg-muted"
                >
                  <Navigation className="size-5" aria-hidden />
                  Cómo llegar
                </a>
              ) : null}

              {instagramUrl ? (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-white px-5 font-semibold text-foreground transition hover:bg-muted"
                >
                  <ExternalLink className="size-5" aria-hidden />
                  Instagram
                </a>
              ) : null}
            </div>
          </div>
        </section>

        <PublicPromotionList promotions={promotions} contextLabel="servicio" />

        <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div className="min-w-0 space-y-10">
            <section>
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <Wrench className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-foreground">
                    Sobre {service.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Conocé qué servicio brinda y cómo contactarlo.
                  </p>
                </div>
              </div>

              {service.serviceDetails ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {service.serviceDetails.serviceCategory && <span className="rounded-full bg-secondary px-3 py-1.5 text-sm font-bold text-primary">{service.serviceDetails.serviceCategory}</span>}
                  {service.serviceDetails.availableToday && <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700">Disponible hoy</span>}
                  {service.serviceDetails.emergencyService && <span className="rounded-full bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-700">Urgencias</span>}
                  {["at_home", "both"].includes(service.serviceDetails.serviceMode) && <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1.5 text-sm font-bold text-sky-700"><House className="size-4"/> A domicilio</span>}
                </div>
              ) : null}

              <div className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">
                {service.description?.trim() ? (
                  <p className="whitespace-pre-line">{service.description}</p>
                ) : (
                  <p>
                    Este servicio todavía no agregó una descripción detallada.
                    Podés consultar directamente por WhatsApp para conocer más.
                  </p>
                )}
              </div>
            </section>

            {service.serviceDetails && (service.serviceDetails.specialties.length > 0 || service.serviceDetails.features.length > 0) ? (
              <section className="max-w-3xl rounded-3xl border border-border bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary"><BriefcaseBusiness className="size-5" /></span><div><h2 className="text-xl font-bold">Qué servicios ofrece</h2>{service.serviceDetails.coverageArea && <p className="mt-1 text-sm text-muted-foreground">Zona de atención: {service.serviceDetails.coverageArea}</p>}</div></div>
                {service.serviceDetails.specialties.length > 0 && <div className="mt-5 grid gap-2 sm:grid-cols-2">{service.serviceDetails.specialties.map((item) => <div key={item} className="flex items-center gap-2 rounded-xl bg-muted/60 px-4 py-3 text-sm font-semibold"><BadgeCheck className="size-4 text-primary"/>{item}</div>)}</div>}
                {service.serviceDetails.features.length > 0 && <div className="mt-5 flex flex-wrap gap-2">{service.serviceDetails.features.map((item) => <span key={item} className="rounded-full border border-border px-3 py-1.5 text-sm font-semibold">{item}</span>)}</div>}
                <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted-foreground">{service.serviceDetails.priceLabel && <span className="font-bold text-foreground">{service.serviceDetails.priceLabel}</span>}{service.serviceDetails.yearsExperience !== null && <span>{service.serviceDetails.yearsExperience} años de experiencia</span>}</div>
              </section>
            ) : null}

            <section className="max-w-3xl rounded-[1.5rem] border border-border bg-white shadow-sm lg:hidden">
              <details className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Clock className="size-5" aria-hidden />
                    </span>
                    <div>
                      <p className="font-bold text-foreground">Horarios de atención</p>
                      <p className={`text-sm font-bold ${openStatus.isOpen ? "text-emerald-700" : "text-muted-foreground"}`}>
                        {service.businessHours.length > 0 ? openStatus.label : "Sin horarios publicados"}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-primary group-open:hidden">Ver semana</span>
                  <span className="hidden text-sm font-bold text-primary group-open:inline">Cerrar</span>
                </summary>

                {service.businessHours.length > 0 ? (
                  <div className="divide-y divide-border border-t border-border px-5">
                    {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                      <div key={day} className="flex items-center justify-between gap-4 py-3 text-sm">
                        <span className="font-semibold text-foreground">{getBusinessDayLabel(day)}</span>
                        <span className="text-right text-muted-foreground">{formatBusinessHoursDay(day, service.businessHours)}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </details>
            </section>

            {service.latitude !== null && service.longitude !== null ? (
              <section className="max-w-3xl">
                <div className="mb-4">
                  <h2 className="text-2xl font-bold tracking-tight text-foreground">
                    Ubicación o zona de referencia
                  </h2>
                </div>

                <BusinessLocationMap
                  latitude={service.latitude}
                  longitude={service.longitude}
                  name={service.name}
                />
              </section>
            ) : null}
          </div>

          <aside className="hidden lg:sticky lg:top-24 lg:block">
            {service.businessHours.length > 0 ? (
              <section className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
                <div className="border-b border-border px-5 py-5">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Clock className="size-5" aria-hidden />
                    </span>
                    <div>
                      <h2 className="font-bold text-foreground">Horarios de atención</h2>
                      <p className={`text-sm font-bold ${openStatus.isOpen ? "text-emerald-700" : "text-muted-foreground"}`}>
                        {openStatus.label}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-border px-5">
                  {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                    <div key={day} className="flex items-center justify-between gap-4 py-3 text-sm">
                      <span className="font-semibold text-foreground">
                        {getBusinessDayLabel(day)}
                      </span>
                      <span className="text-right text-muted-foreground">
                        {formatBusinessHoursDay(day, service.businessHours)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <section className="rounded-3xl border border-border bg-white p-5">
                <Clock className="size-5 text-primary" aria-hidden />
                <h2 className="mt-3 font-bold text-foreground">Horarios</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Este servicio todavía no publicó sus horarios de atención.
                </p>
              </section>
            )}

            <p className="mt-4 px-1 text-xs leading-5 text-muted-foreground">
              Confirmá disponibilidad, alcance y precios directamente con el prestador.
            </p>
          </aside>
        </div>

        {relatedServices.length > 0 ? (
          <section className="border-t border-border/70 py-10 sm:py-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">
                  Seguí explorando
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Otros servicios que te pueden interesar
                </h2>
              </div>

              <Link href="/services" className="hidden text-sm font-bold text-primary hover:underline sm:inline">
                Ver todos
              </Link>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedServices.map((item) => (
                <PublicBusinessCard key={item.id} business={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
