import { ListingAnalyticsTracker } from "@/components/shared/ListingAnalyticsTracker";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Store,
  Utensils,
} from "lucide-react";

import { BusinessLocationMap } from "@/components/businesses/BusinessLocationMap";
import { PublicBusinessCatalog } from "@/components/businesses/PublicBusinessCatalog";
import { PublicBusinessCard } from "@/components/businesses/PublicBusinessCard";
import { PublicBusinessShareButton } from "@/components/businesses/PublicBusinessShareButton";
import { PublicEstablishmentGallery } from "@/components/establishment/PublicEstablishmentGallery";
import { PublicRubricBadges } from "@/components/establishment/PublicRubricBadges";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { PublicPromotionList } from "@/components/promotions/PublicPromotionList";
import {
  getPublicEstablishmentByCityAndSlug,
  getPublishedBusinesses,
} from "@/services/publicEstablishmentService";
import { getPublicEstablishmentPromotions } from "@/services/promotionService";
import { getPublicBusinessCatalog } from "@/services/businessCatalogService";
import { getBusinessWhatsappSettings } from "@/services/businessWhatsappSettingsService";
import { findBusinessMenuItems } from "@/repositories/businessMenuRepository";
import {
  formatBusinessHoursDay,
  getBusinessDayLabel,
  getBusinessOpenStatus,
} from "@/utils/businessHours";

type BusinessPageProps = {
  params: Promise<{
    citySlug: string;
    slug: string;
  }>;
};

function WhatsappIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12.04 2a9.84 9.84 0 0 0-8.46 14.86L2 22l5.28-1.55A9.96 9.96 0 1 0 12.04 2Zm0 17.93a8.1 8.1 0 0 1-4.12-1.13l-.3-.18-3.13.92.94-3.05-.2-.31A8.08 8.08 0 1 1 12.04 19.93Zm4.44-6.06c-.24-.12-1.44-.71-1.66-.79-.22-.08-.38-.12-.54.12-.16.24-.62.79-.76.95-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2a7.3 7.3 0 0 1-1.34-1.67c-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.4-.54-.41h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.39 1.37.5.58.18 1.1.16 1.51.1.46-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.46-.28Z"/>
    </svg>
  );
}

function InstagramIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function normalizeWhatsapp(whatsapp: string): string {
  return whatsapp.replace(/\D/g, "");
}

function createWhatsappUrl(
  whatsapp: string | null,
  businessName: string,
): string | null {
  if (!whatsapp?.trim()) return null;

  const phoneNumber = normalizeWhatsapp(whatsapp);
  if (!phoneNumber) return null;

  const message = encodeURIComponent(
    `Hola, vi ${businessName} en Descubre y quisiera realizar una consulta.`,
  );

  return `https://wa.me/${phoneNumber}?text=${message}`;
}

export async function generateMetadata({
  params,
}: BusinessPageProps): Promise<Metadata> {
  const { citySlug, slug } = await params;
  const business = await getPublicEstablishmentByCityAndSlug(citySlug, slug);

  if (!business || business.categorySlug !== "businesses") {
    return { title: "Negocio no encontrado" };
  }

  const description =
    business.description?.trim() ||
    `Conocé ${business.name}, un negocio ubicado en ${business.cityName}.`;

  const coverImage =
    business.images.find((image) => image.isCover) ?? business.images[0];

  return {
    title: `${business.name} | ${business.cityName}`,
    description,
    openGraph: {
      title: business.name,
      description,
      type: "website",
      images: coverImage
        ? [{ url: coverImage.publicUrl, alt: coverImage.altText ?? business.name }]
        : undefined,
    },
  };
}

export default async function BusinessPage({ params }: BusinessPageProps) {
  const { citySlug, slug } = await params;

  const business = await getPublicEstablishmentByCityAndSlug(citySlug, slug);

  if (!business || business.categorySlug !== "businesses") {
    notFound();
  }

  const [promotions, allBusinesses, catalogItems, whatsappSettings, menuItems] = await Promise.all([
    getPublicEstablishmentPromotions(business.id),
    getPublishedBusinesses(citySlug),
    getPublicBusinessCatalog(business.id),
    getBusinessWhatsappSettings(business.id),
    findBusinessMenuItems(business.id),
  ]);

  const relatedBusinesses = allBusinesses
    .filter(
      (item) =>
        item.id !== business.id &&
        item.citySlug === business.citySlug &&
        item.categorySlug === business.categorySlug,
    )
    .slice(0, 3);

  const whatsappNumber = business.whatsapp?.trim() ? normalizeWhatsapp(business.whatsapp) || null : null;
  const whatsappUrl = createWhatsappUrl(business.whatsapp, business.name);
  const instagramUrl = business.instagramUrl?.trim() || null;

  const mapsQuery =
    business.latitude !== null && business.longitude !== null
      ? `${business.latitude},${business.longitude}`
      : business.address?.trim()
        ? `${business.address}, ${business.cityName}`
        : business.cityName;

  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    mapsQuery,
  )}`;

  const openStatus = getBusinessOpenStatus(business.businessHours);
  const locationLabel = business.address?.trim() || business.cityName;

  return (
    <main className="min-h-screen bg-background">
      <ListingAnalyticsTracker establishmentId={business.id} />
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        <nav aria-label="Navegación" className="mb-5">
          <Link
            href="/businesses"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-muted-foreground shadow-sm backdrop-blur transition hover:bg-card hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Volver a negocios
          </Link>
        </nav>

        <div className="relative">
          <PublicEstablishmentGallery
            establishmentName={business.name}
            images={business.images}
          />

          <section className="relative z-10 mx-3 -mt-10 rounded-[1.75rem] border border-border/70 bg-white/95 p-5 shadow-xl shadow-black/5 backdrop-blur sm:mx-6 sm:-mt-14 sm:p-7 lg:mx-10 lg:-mt-16 lg:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-primary">
                    {business.categoryName}
                  </span>

                </div>

                <div className="mt-4 flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                      {business.name}
                    </h1>

                    <div className="mt-3">
                      <PublicRubricBadges rubrics={business.rubrics} />
                    </div>

                    {business.businessHours.length > 0 ? (
                      <div
                        className={`mt-2 inline-flex items-center gap-2 text-sm font-bold sm:text-base ${
                          openStatus.isOpen
                            ? "text-emerald-700"
                            : "text-muted-foreground"
                        }`}
                      >
                        <span
                          className={`size-2.5 shrink-0 rounded-full ${
                            openStatus.isOpen ? "bg-emerald-500" : "bg-muted-foreground"
                          }`}
                          aria-hidden
                        />
                        <span>{openStatus.label}</span>
                      </div>
                    ) : null}

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground sm:text-base">
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
                        {locationLabel}
                      </span>
                      {business.address?.trim() ? <span>{business.cityName}</span> : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <PublicBusinessShareButton businessName={business.name} />
                    <FavoriteButton
                      establishmentId={business.id}
                      establishmentName={business.name}
                      className="shrink-0"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                {menuItems.length > 0 ? (
                  <Link href={`/menu/${business.id}`} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#0D2B45] px-5 font-bold text-white shadow-sm transition hover:bg-[#123a59]">
                    <Utensils className="size-5" />
                    Ver menú
                  </Link>
                ) : null}
                {whatsappUrl ? (
                  <a
                    data-listing-whatsapp
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 font-bold text-white shadow-sm transition hover:bg-primary/90"
                  >
                    <WhatsappIcon className="size-5" />
                    Consultar por WhatsApp
                  </a>
                ) : null}

                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-white px-5 font-semibold text-foreground transition hover:bg-muted"
                >
                  <Navigation className="size-5 text-primary" aria-hidden />
                  Cómo llegar
                </a>

                {instagramUrl ? (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-white px-5 font-semibold text-foreground transition hover:bg-muted lg:hidden"
                  >
                    <InstagramIcon className="size-5 text-primary" />
                    Instagram
                  </a>
                ) : null}
              </div>
            </div>
          </section>
        </div>

        <div className="mt-7">
          <PublicPromotionList promotions={promotions} contextLabel="negocio" />
        </div>

        <div className="grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="min-w-0 space-y-8">
            <PublicBusinessCatalog
              establishmentId={business.id}
              items={catalogItems}
              businessName={business.name}
              whatsappNumber={whatsappNumber}
              whatsappSettings={whatsappSettings}
            />

            <section className="rounded-[1.75rem] border border-border/70 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <Store className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
                    Conocé el lugar
                  </p>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                    Sobre {business.name}
                  </h2>
                </div>
              </div>

              <div className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">
                {business.description?.trim() ? (
                  <p className="whitespace-pre-line">{business.description}</p>
                ) : (
                  <p>
                    Este negocio todavía no agregó una descripción detallada. Podés
                    consultar directamente por WhatsApp para conocer más.
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-[1.5rem] border border-border/70 bg-white shadow-sm lg:hidden">
              <details className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Clock className="size-5" aria-hidden />
                    </span>
                    <div>
                      <p className="font-bold text-foreground">Horarios</p>
                      <p className={`text-sm font-bold ${openStatus.isOpen ? "text-emerald-700" : "text-muted-foreground"}`}>
                        {business.businessHours.length > 0 ? openStatus.label : "Sin horarios publicados"}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-primary group-open:hidden">Ver semana</span>
                  <span className="hidden text-sm font-bold text-primary group-open:inline">Cerrar</span>
                </summary>

                {business.businessHours.length > 0 ? (
                  <div className="divide-y divide-border/70 border-t border-border/70 px-5">
                    {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                      <div key={day} className="flex items-center justify-between gap-4 py-3 text-sm">
                        <span className="font-semibold text-foreground">{getBusinessDayLabel(day)}</span>
                        <span className="text-right text-muted-foreground">{formatBusinessHoursDay(day, business.businessHours)}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </details>
            </section>

            {business.latitude !== null && business.longitude !== null ? (
              <section className="overflow-hidden rounded-[1.75rem] border border-border/70 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
                      Dónde estamos
                    </p>
                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                      Ubicación
                    </h2>
                  </div>

                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
                  >
                    Abrir en Google Maps
                    <ExternalLink className="size-4" aria-hidden />
                  </a>
                </div>

                <BusinessLocationMap
                  latitude={business.latitude}
                  longitude={business.longitude}
                  name={business.name}
                />

                <div className="mt-4 hidden items-start gap-2 rounded-xl bg-muted/55 px-4 py-3 text-sm text-muted-foreground lg:flex">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span>{locationLabel}</span>
                </div>
              </section>
            ) : null}
          </div>

          <aside className="hidden space-y-5 lg:sticky lg:top-24 lg:block">
            <section className="overflow-hidden rounded-[1.75rem] border border-border/70 bg-white shadow-sm">
              <div className="border-b border-border/70 bg-secondary/20 px-5 py-4">
                <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
                  Todo a mano
                </p>
                <h2 className="mt-0.5 text-lg font-bold text-foreground">
                  Información rápida
                </h2>
              </div>

              <div className="divide-y divide-border/70 px-5">
                {business.businessHours.length > 0 ? (
                  <div className="flex items-start gap-3 py-3.5">
                    <Clock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground">Estado de hoy</p>
                      <p
                        className={`mt-0.5 text-sm font-bold ${
                          openStatus.isOpen ? "text-emerald-700" : "text-muted-foreground"
                        }`}
                      >
                        {openStatus.label}
                      </p>
                    </div>
                  </div>
                ) : null}

                <div className="flex items-start gap-3 py-3.5">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">Ubicación</p>
                    <p className="mt-0.5 text-sm leading-5 text-muted-foreground">
                      {locationLabel}
                    </p>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex text-sm font-bold text-primary hover:underline"
                    >
                      Ver en el mapa
                    </a>
                  </div>
                </div>

                {whatsappUrl ? (
                  <div className="flex items-start gap-3 py-3.5">
                    <WhatsappIcon className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground">WhatsApp</p>
                      <a
                        data-listing-whatsapp
                    href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-flex text-sm font-bold text-primary hover:underline"
                      >
                        Consultar ahora
                      </a>
                    </div>
                  </div>
                ) : null}

                {instagramUrl ? (
                  <div className="flex items-start gap-3 py-3.5">
                    <InstagramIcon className="mt-0.5 size-5 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground">Instagram</p>
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"
                      >
                        Visitar perfil
                        <ExternalLink className="size-3.5" aria-hidden />
                      </a>
                    </div>
                  </div>
                ) : null}
              </div>
            </section>

            {business.businessHours.length > 0 ? (
              <section className="overflow-hidden rounded-[1.75rem] border border-border/70 bg-white shadow-sm">
                <div className="border-b border-border/70 px-5 py-5">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Clock className="size-5" aria-hidden />
                    </span>
                    <div>
                      <h2 className="font-bold text-foreground">Horarios</h2>
                      <p className="text-sm text-muted-foreground">Semana completa</p>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-border/70 px-5">
                  {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                    <div
                      key={day}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <span className="font-semibold text-foreground">
                        {getBusinessDayLabel(day)}
                      </span>
                      <span className="text-right text-muted-foreground">
                        {formatBusinessHoursDay(day, business.businessHours)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <section className="rounded-[1.75rem] border border-border/70 bg-white p-5 shadow-sm">
                <Clock className="size-5 text-primary" aria-hidden />
                <h2 className="mt-3 font-bold text-foreground">Horarios</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Este negocio todavía no publicó sus horarios.
                </p>
              </section>
            )}

            <p className="px-1 text-xs leading-5 text-muted-foreground">
              Los horarios, precios y disponibilidad pueden cambiar. Confirmá los
              detalles directamente con el negocio.
            </p>
          </aside>
        </div>

        {relatedBusinesses.length > 0 ? (
          <section className="border-t border-border/70 py-10 sm:py-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">
                  Seguí explorando
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Otros lugares que te pueden interesar
                </h2>
              </div>

              <Link
                href="/businesses"
                className="hidden text-sm font-bold text-primary hover:underline sm:inline"
              >
                Ver todos
              </Link>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedBusinesses.map((item) => (
                <PublicBusinessCard key={item.id} business={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
