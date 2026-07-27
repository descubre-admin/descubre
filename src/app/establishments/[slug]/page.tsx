import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BedDouble,
  CalendarCheck2,
  Car,
  CheckCircle2,
  MapPin,
  MessageCircle,
  PawPrint,
  ShieldCheck,
  ShowerHead,
  Sparkles,
  Users,
  Waves,
} from "lucide-react";
import { PublicEstablishmentGallery } from "@/components/establishment/PublicEstablishmentGallery";
import { getPublicEstablishmentBySlug } from "@/services/publicEstablishmentService";

type PublicEstablishmentPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function PublicEstablishmentPage({
  params,
}: PublicEstablishmentPageProps) {
  const { slug } = await params;
  const establishment = await getPublicEstablishmentBySlug(slug);

  if (!establishment) {
    notFound();
  }

  const accommodation = establishment.accommodation;
  const whatsappHref = establishment.whatsapp
    ? `https://wa.me/${establishment.whatsapp.replace(/\D/g, "")}`
    : null;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        <nav aria-label="Navegación" className="mb-5">
          <Link
            href="/accommodations"
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-sky-700 hover:shadow-sm"
          >
            <ArrowLeft className="size-4" />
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
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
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
                        <CheckCircle2 className="size-3.5" />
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
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sky-700">
                      <MapPin className="size-5" />
                    </span>
                    <span className="font-medium">{establishment.cityName}</span>
                  </div>
                </div>

                {accommodation?.pricePerNight !== null &&
                  accommodation?.pricePerNight !== undefined && (
                    <div className="shrink-0 rounded-2xl bg-slate-950 px-5 py-4 text-white shadow-sm">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-300">
                        Desde
                      </p>
                      <p className="mt-1 text-2xl font-bold">
                        {formatPrice(
                          accommodation.pricePerNight,
                          accommodation.currencyCode,
                        )}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-300">por noche</p>
                    </div>
                  )}
              </div>

              {accommodation && (
                <div className="mt-8 grid grid-cols-2 gap-3 border-t border-slate-100 pt-8 sm:grid-cols-3">
                  <Feature
                    icon={<Users className="size-5" />}
                    value={`${accommodation.capacity}`}
                    label="huéspedes"
                  />
                  <Feature
                    icon={<BedDouble className="size-5" />}
                    value={`${accommodation.bedrooms}`}
                    label="dormitorios"
                  />
                  <Feature
                    icon={<ShowerHead className="size-5" />}
                    value={`${accommodation.bathrooms}`}
                    label="baños"
                  />
                  <Feature
                    icon={<Car className="size-5" />}
                    value={accommodation.hasGarage ? "Sí" : "No"}
                    label="cochera"
                  />
                  <Feature
                    icon={<PawPrint className="size-5" />}
                    value={accommodation.allowsPets ? "Sí" : "No"}
                    label="mascotas"
                  />
                  {accommodation.distanceToBeach !== null && (
                    <Feature
                      icon={<Waves className="size-5" />}
                      value={`${accommodation.distanceToBeach} m`}
                      label="de la playa"
                    />
                  )}
                </div>
              )}
            </section>

            {establishment.description && (
              <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                <SectionTitle
                  icon={<Sparkles className="size-5" />}
                  title="Sobre este alojamiento"
                  description="Conocé los detalles antes de hacer tu consulta."
                />

                <p className="mt-6 whitespace-pre-line text-base leading-8 text-slate-600">
                  {establishment.description}
                </p>
              </section>
            )}

            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <SectionTitle
                icon={<ShieldCheck className="size-5" />}
                title="Información clara para tu estadía"
                description="Consultá directamente con el establecimiento antes de reservar."
              />

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <InfoItem
                  icon={<MessageCircle className="size-5" />}
                  title="Contacto directo"
                  text="La consulta se realiza sin intermediarios con el responsable del alojamiento."
                />
                <InfoItem
                  icon={<CalendarCheck2 className="size-5" />}
                  title="Confirmá disponibilidad"
                  text="Fechas, tarifas finales y condiciones se coordinan al momento de consultar."
                />
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-lg shadow-slate-200/50">
              <div className="border-b border-slate-100 p-6">
                <p className="text-sm font-semibold text-slate-500">Consultá tu estadía</p>

                {accommodation?.pricePerNight !== null &&
                accommodation?.pricePerNight !== undefined ? (
                  <div className="mt-3 flex items-end gap-2">
                    <span className="text-3xl font-bold tracking-tight text-slate-950">
                      {formatPrice(
                        accommodation.pricePerNight,
                        accommodation.currencyCode,
                      )}
                    </span>
                    <span className="pb-1 text-sm text-slate-500">/ noche</span>
                  </div>
                ) : (
                  <p className="mt-3 text-2xl font-bold text-slate-950">
                    Precio a consultar
                  </p>
                )}

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Escribí para confirmar fechas, cantidad de huéspedes y condiciones de la estadía.
                </p>
              </div>

              <div className="space-y-3 p-6">
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                  >
                    <MessageCircle className="size-5" />
                    Consultar por WhatsApp
                  </a>
                ) : (
                  <div className="rounded-2xl bg-slate-100 px-4 py-3 text-center text-sm font-medium text-slate-500">
                    Este alojamiento todavía no publicó un medio de contacto.
                  </div>
                )}

                <Link
                  href="/accommodations"
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-slate-200 px-5 font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Ver otros alojamientos
                </Link>
              </div>

              <div className="flex items-start gap-3 bg-slate-50 px-6 py-5 text-sm leading-6 text-slate-500">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-sky-700" />
                <p>
                  Descubre muestra la información publicada por cada establecimiento. Verificá los detalles antes de concretar una reserva.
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
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 font-bold text-white"
          >
            <MessageCircle className="size-5" />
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

function Feature({ icon, value, label }: FeatureProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-sky-200 hover:bg-sky-50/50">
      <span className="flex size-10 items-center justify-center rounded-xl bg-white text-sky-700 shadow-sm">
        {icon}
      </span>
      <p className="mt-3 text-lg font-bold text-slate-950">{value}</p>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}

type SectionTitleProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
};

function SectionTitle({ icon, title, description }: SectionTitleProps) {
  return (
    <div className="flex items-start gap-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
        {icon}
      </span>
      <div>
        <h2 className="text-xl font-bold text-slate-950 sm:text-2xl">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
      </div>
    </div>
  );
}

type InfoItemProps = {
  icon: React.ReactNode;
  title: string;
  text: string;
};

function InfoItem({ icon, title, text }: InfoItemProps) {
  return (
    <div className="flex gap-4 rounded-2xl bg-slate-50 p-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-sky-700 shadow-sm">
        {icon}
      </span>
      <div>
        <h3 className="font-bold text-slate-900">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-500">{text}</p>
      </div>
    </div>
  );
}

function formatPrice(value: number, currencyCode: string) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(value);
}
