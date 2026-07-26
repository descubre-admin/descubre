import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BedDouble,
  Car,
  MapPin,
  PawPrint,
  ShowerHead,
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

  const establishment =
    await getPublicEstablishmentBySlug(slug);

  if (!establishment) {
    notFound();
  }

  const accommodation =
    establishment.accommodation;

  return (
  <main className="min-h-screen bg-slate-50">
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/accommodations"
        className="text-sm font-medium text-sky-700 hover:text-sky-800"
      >
        ← Volver a alojamientos
      </Link>

      <div className="mt-6">
        <PublicEstablishmentGallery
          establishmentName={establishment.name}
          images={establishment.images}
        />
      </div>

      <section className="mt-6 rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">
              {establishment.categoryName}
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">
              {establishment.name}
            </h1>

            <div className="mt-4 flex items-center gap-2 text-slate-600">
              <MapPin className="size-5" />
              <span>{establishment.cityName}</span>
            </div>
          </div>

          {accommodation &&
            accommodation.pricePerNight !== null && (
              <div className="rounded-2xl bg-slate-950 px-5 py-4 text-white">
                <p className="text-sm text-slate-300">
                  Precio por noche
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {new Intl.NumberFormat("es-AR", {
                    style: "currency",
                    currency:
                      accommodation.currencyCode,
                    maximumFractionDigits: 0,
                  }).format(
                    accommodation.pricePerNight,
                  )}
                </p>
              </div>
            )}
        </div>

        {establishment.description && (
          <div className="mt-8 border-t pt-8">
            <h2 className="text-xl font-semibold text-slate-950">
              Sobre este alojamiento
            </h2>

            <p className="mt-4 whitespace-pre-line leading-7 text-slate-600">
              {establishment.description}
            </p>
          </div>
        )}

        {accommodation && (
          <div className="mt-8 border-t pt-8">
            <h2 className="text-xl font-semibold text-slate-950">
              Características
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Feature
                icon={<Users className="size-5" />}
                label={`${accommodation.capacity} personas`}
              />

              <Feature
                icon={<BedDouble className="size-5" />}
                label={`${accommodation.bedrooms} dormitorios`}
              />

              <Feature
                icon={<ShowerHead className="size-5" />}
                label={`${accommodation.bathrooms} baños`}
              />

              <Feature
                icon={<Car className="size-5" />}
                label={
                  accommodation.hasGarage
                    ? "Con cochera"
                    : "Sin cochera"
                }
              />

              <Feature
                icon={<PawPrint className="size-5" />}
                label={
                  accommodation.allowsPets
                    ? "Acepta mascotas"
                    : "No acepta mascotas"
                }
              />

              {accommodation.distanceToBeach !==
                null && (
                <Feature
                  icon={<Waves className="size-5" />}
                  label={`${accommodation.distanceToBeach} m de la playa`}
                />
              )}
            </div>
          </div>
        )}

        {establishment.whatsapp && (
          <div className="mt-8 border-t pt-8">
            <a
              href={`https://wa.me/${establishment.whatsapp.replace(
                /\D/g,
                "",
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-600 px-6 font-semibold text-white transition hover:bg-emerald-700"
            >
              Consultar por WhatsApp
            </a>
          </div>
        )}
      </section>
    </div>
  </main>
);
}

type FeatureProps = {
  icon: React.ReactNode;
  label: string;
};

function Feature({
  icon,
  label,
}: FeatureProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border bg-slate-50 p-4 text-slate-700">
      <span className="text-sky-700">
        {icon}
      </span>

      <span className="font-medium">
        {label}
      </span>
    </div>
  );
}