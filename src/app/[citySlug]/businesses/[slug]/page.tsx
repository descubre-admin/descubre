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
  Store,
} from "lucide-react";

import { BusinessLocationMap } from "@/components/businesses/BusinessLocationMap";
import { PublicBusinessCard } from "@/components/businesses/PublicBusinessCard";
import { PublicEstablishmentGallery } from "@/components/establishment/PublicEstablishmentGallery";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { PublicPromotionList } from "@/components/promotions/PublicPromotionList";
import {
  getPublicEstablishmentByCityAndSlug,
  getPublishedBusinesses,
} from "@/services/publicEstablishmentService";
import { getPublicEstablishmentPromotions } from "@/services/promotionService";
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

  if (!business || business.categorySlug === "accommodations") {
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

export default async function BusinessPage({
  params,
}: BusinessPageProps) {
  const { citySlug, slug } = await params;

  const business = await getPublicEstablishmentByCityAndSlug(citySlug, slug);

  if (!business || business.categorySlug === "accommodations") {
    notFound();
  }

  const [promotions, allBusinesses] = await Promise.all([
    getPublicEstablishmentPromotions(business.id),
    getPublishedBusinesses(),
  ]);

  const relatedBusinesses = allBusinesses
    .filter(
      (item) =>
        item.id !== business.id &&
        item.citySlug === business.citySlug &&
        item.categorySlug === business.categorySlug,
    )
    .slice(0, 3);

  const whatsappUrl = createWhatsappUrl(business.whatsapp, business.name);
  const instagramUrl = business.instagramUrl?.trim() || null;

  const mapsQuery =
    business.latitude !== null && business.longitude !== null
      ? `${business.latitude},${business.longitude}`
      : business.address?.trim()
        ? `${business.address}, ${business.cityName}`
        : business.cityName;

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    mapsQuery,
  )}`;

  const openStatus = getBusinessOpenStatus(business.businessHours);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        <nav aria-label="Navegación" className="mb-5">
          <Link
            href="/businesses"
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-white hover:text-primary hover:shadow-sm"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Volver a negocios
          </Link>
        </nav>

        <PublicEstablishmentGallery
          establishmentName={business.name}
          images={business.images}
        />

        <section className="border-b border-border/70 py-7 sm:py-9">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-primary">
                  {business.categoryName}
                </span>

                {business.businessHours.length > 0 ? (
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
                    {business.name}
                  </h1>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground sm:text-base">
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="size-4 text-primary" aria-hidden />
                      {business.address?.trim() || business.cityName}
                    </span>

                    {business.address?.trim() ? (
                      <span>{business.cityName}</span>
                    ) : null}
                  </div>
                </div>

                <FavoriteButton
                  establishmentId={business.id}
                  establishmentName={business.name}
                  className="mt-1 shrink-0"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 font-bold text-white transition hover:bg-primary/90"
                >
                  <MessageCircle className="size-5" aria-hidden />
                  WhatsApp
                </a>
              ) : null}

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-white px-5 font-semibold text-foreground transition hover:bg-muted"
              >
                <Navigation className="size-5" aria-hidden />
                Cómo llegar
              </a>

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

        <PublicPromotionList promotions={promotions} contextLabel="negocio" />

        <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div className="min-w-0 space-y-10">
            <section>
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <Store className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-foreground">
                    Sobre {business.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Conocé la propuesta del lugar.
                  </p>
                </div>
              </div>

              <div className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">
                {business.description?.trim() ? (
                  <p className="whitespace-pre-line">{business.description}</p>
                ) : (
                  <p>
                    Este negocio todavía no agregó una descripción detallada.
                    Podés consultar directamente por WhatsApp para conocer más.
                  </p>
                )}
              </div>
            </section>

            {business.latitude !== null && business.longitude !== null ? (
              <section className="max-w-3xl">
                <div className="mb-4">
                  <h2 className="text-2xl font-bold tracking-tight text-foreground">
                    Ubicación
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Mirá dónde está {business.name} y abrí las indicaciones cuando quieras.
                  </p>
                </div>

                <BusinessLocationMap
                  latitude={business.latitude}
                  longitude={business.longitude}
                  name={business.name}
                />

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    <span>{business.address?.trim() || business.cityName}</span>
                  </div>

                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
                  >
                    Cómo llegar
                    <ExternalLink className="size-4" aria-hidden />
                  </a>
                </div>
              </section>
            ) : null}
          </div>

          <aside className="lg:sticky lg:top-24">
            {business.businessHours.length > 0 ? (
              <section className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
                <div className="border-b border-border px-5 py-5">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Clock className="size-5" aria-hidden />
                    </span>
                    <div>
                      <h2 className="font-bold text-foreground">Horarios</h2>
                      <p
                        className={`text-sm font-bold ${
                          openStatus.isOpen ? "text-emerald-700" : "text-muted-foreground"
                        }`}
                      >
                        {openStatus.label}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-border px-5">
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
              <section className="rounded-3xl border border-border bg-white p-5">
                <Clock className="size-5 text-primary" aria-hidden />
                <h2 className="mt-3 font-bold text-foreground">Horarios</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Este negocio todavía no publicó sus horarios.
                </p>
              </section>
            )}

            <p className="mt-4 px-1 text-xs leading-5 text-muted-foreground">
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
                  SeguÍ explorando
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
