import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Store,
} from "lucide-react";

import { PublicEstablishmentGallery } from "@/components/establishment/PublicEstablishmentGallery";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { PublicPromotionList } from "@/components/promotions/PublicPromotionList";
import { getPublicEstablishmentByCityAndSlug } from "@/services/publicEstablishmentService";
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

function normalizeWhatsapp(
  whatsapp: string,
): string {
  return whatsapp.replace(/\D/g, "");
}

function createWhatsappUrl(
  whatsapp: string | null,
  businessName: string,
): string | null {
  if (!whatsapp?.trim()) {
    return null;
  }

  const phoneNumber =
    normalizeWhatsapp(whatsapp);

  if (!phoneNumber) {
    return null;
  }

  const message = encodeURIComponent(
    `Hola, vi ${businessName} en Descubre y quisiera realizar una consulta.`,
  );

  return `https://wa.me/${phoneNumber}?text=${message}`;
}

export async function generateMetadata({
  params,
}: BusinessPageProps): Promise<Metadata> {
  const { citySlug, slug } =
    await params;

  const business =
    await getPublicEstablishmentByCityAndSlug(
      citySlug,
      slug,
    );

  if (
    !business ||
    business.categorySlug ===
      "accommodations"
  ) {
    return {
      title: "Negocio no encontrado",
    };
  }

  const description =
    business.description?.trim() ||
    `Conocé ${business.name}, un negocio ubicado en ${business.cityName}.`;

  const coverImage =
    business.images.find(
      (image) => image.isCover,
    ) ?? business.images[0];

  return {
    title: `${business.name} | ${business.cityName}`,
    description,
    openGraph: {
      title: business.name,
      description,
      type: "website",
      images: coverImage
        ? [
            {
              url:
                coverImage.publicUrl,
              alt:
                coverImage.altText ??
                business.name,
            },
          ]
        : undefined,
    },
  };
}

export default async function BusinessPage({
  params,
}: BusinessPageProps) {
  const { citySlug, slug } =
    await params;

  const business =
    await getPublicEstablishmentByCityAndSlug(
      citySlug,
      slug,
    );

  if (
    !business ||
    business.categorySlug ===
      "accommodations"
  ) {
    notFound();
  }

  const promotions =
    await getPublicEstablishmentPromotions(
      business.id,
    );

  const whatsappUrl =
    createWhatsappUrl(
      business.whatsapp,
      business.name,
    );

  const instagramUrl =
    business.instagramUrl?.trim() ||
    null;

  const mapsUrl = business.address?.trim()
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${business.address}, ${business.cityName}`,
      )}`
    : null;

  const openStatus = getBusinessOpenStatus(
    business.businessHours,
  );

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 sm:pb-20 sm:pt-8 lg:px-8">
        <nav
          aria-label="Navegación"
          className="mb-5"
        >
          <Link
            href="/businesses"
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-white hover:text-primary hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <ArrowLeft
              className="size-4"
              aria-hidden
            />

            Volver a negocios
          </Link>
        </nav>

        <PublicEstablishmentGallery
          establishmentName={
            business.name
          }
          images={business.images}
        />

        <PublicPromotionList
          promotions={promotions}
        />

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="min-w-0 space-y-8">
            <section className="rounded-3xl border border-border/80 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-primary">
                      <Building2
                        className="size-3.5"
                        aria-hidden
                      />

                      {
                        business.categoryName
                      }
                    </span>
                  </div>

                  <h1 className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
                    {business.name}
                  </h1>

                  <div className="mt-4 flex items-start gap-3 text-base text-muted-foreground">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-primary">
                      <MapPin
                        className="size-5"
                        aria-hidden
                      />
                    </span>

                    <div>
                      <p className="font-medium text-foreground">
                        {business.address?.trim()
                          ? business.address
                          : business.cityName}
                      </p>

                      {business.address?.trim() && (
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {
                            business.cityName
                          }
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <FavoriteButton
                  establishmentId={
                    business.id
                  }
                  establishmentName={
                    business.name
                  }
                  className="shrink-0"
                />
              </div>
            </section>

            <section className="rounded-3xl border border-border/80 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <Store
                    className="size-5"
                    aria-hidden
                  />
                </span>

                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    Sobre este negocio
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    Conocé su propuesta y
                    todo lo que tiene para
                    ofrecer.
                  </p>
                </div>
              </div>

              {business.description?.trim() ? (
                <p className="mt-6 whitespace-pre-line text-base leading-8 text-muted-foreground">
                  {
                    business.description
                  }
                </p>
              ) : (
                <p className="mt-6 text-base leading-8 text-muted-foreground">
                  Este negocio todavía no
                  agregó una descripción
                  detallada.
                </p>
              )}
            </section>

            {business.businessHours.length > 0 ? (
              <section className="rounded-3xl border border-border/80 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <Clock className="size-5" aria-hidden />
                  </span>

                  <div>
                    <h2 className="text-xl font-bold text-foreground">Horarios</h2>
                    <p className={`mt-1 text-sm font-bold ${openStatus.isOpen ? "text-emerald-700" : "text-muted-foreground"}`}>
                      {openStatus.label}
                    </p>
                  </div>
                </div>

                <div className="mt-6 divide-y divide-border rounded-2xl border border-border bg-background/60 px-4">
                  {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                    <div key={day} className="flex items-center justify-between gap-4 py-3 text-sm">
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
            ) : null}

            <section className="rounded-3xl border border-border/80 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <ShieldCheck
                    className="size-5"
                    aria-hidden
                  />
                </span>

                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    Información importante
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    Confirmá directamente
                    con el negocio los
                    detalles de tu consulta.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-background/70 p-5">
                  <MessageCircle
                    className="size-5 text-primary"
                    aria-hidden
                  />

                  <h3 className="mt-4 font-bold text-foreground">
                    Contacto directo
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    La consulta se realiza
                    directamente con el
                    responsable del negocio.
                  </p>
                </div>

                <div className="rounded-2xl border border-border bg-background/70 p-5">
                  <ShieldCheck
                    className="size-5 text-primary"
                    aria-hidden
                  />

                  <h3 className="mt-4 font-bold text-foreground">
                    Verificá la información
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Consultá precios,
                    horarios, disponibilidad
                    y condiciones antes de
                    concretar una compra o
                    servicio.
                  </p>
                </div>
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-3xl border border-border/80 bg-white shadow-lg shadow-primary/10/50">
              <div className="border-b border-border/60 p-6">
                <p className="text-sm font-semibold text-muted-foreground">
                  Contactá al negocio
                </p>

                <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                  ¿Querés hacer una
                  consulta?
                </h2>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  Comunicate directamente
                  para consultar horarios,
                  productos, servicios o
                  disponibilidad.
                </p>
              </div>

              <div className="space-y-3 p-6">
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-center font-bold text-white transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <MessageCircle
                      className="size-5"
                      aria-hidden
                    />

                    Consultar por WhatsApp
                  </a>
                ) : (
                  <div className="rounded-2xl bg-muted px-4 py-4 text-center text-sm font-semibold text-muted-foreground">
                    WhatsApp no disponible
                  </div>
                )}

                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-background px-5 text-center font-semibold text-foreground transition hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <MapPin className="size-5" aria-hidden />
                    Cómo llegar
                  </a>
                )}

                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-background px-5 text-center font-semibold text-foreground transition hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <ExternalLink
                      className="size-5"
                      aria-hidden
                    />

                    Ver Instagram
                  </a>
                )}

                <Link
                  href="/businesses"
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-border px-5 text-center font-semibold text-foreground/80 transition hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  Ver otros negocios
                </Link>
              </div>

              <div className="flex items-start gap-3 bg-background px-6 py-5 text-sm leading-6 text-muted-foreground">
                <ShieldCheck
                  className="mt-0.5 size-5 shrink-0 text-primary"
                  aria-hidden
                />

                <p>
                  Descubre muestra la
                  información publicada por
                  cada negocio. Confirmá los
                  detalles directamente antes
                  de realizar una compra o
                  contratación.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}