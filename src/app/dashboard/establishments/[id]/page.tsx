import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Car,
  Check,
  CheckCircle2,
  PawPrint,
  Users,
  Waves,
  X,
  Images,
  Pencil
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/utils/formatCurrency";

type EstablishmentPageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    message?: string;
  }>;
};

type EstablishmentRow = {
  id: string;
  name: string;
  status: string;
  short_description: string | null;

  categories: {
    name: string;
    slug: string;
  };

  accommodations: {
    price_per_night: string | number | null;
    capacity: number;
    bedrooms: number;
    bathrooms: number;
    distance_to_beach_meters: number | null;
    has_garage: boolean;
    allows_pets: boolean;
    is_available: boolean;
  } | null;
};

export default async function EstablishmentPage({
  params,
  searchParams,
}: EstablishmentPageProps) {
  const { id } = await params;
  const { message } = await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: establishment, error } =
    await supabase
      .from("establishments")
      .select(`
        id,
        name,
        status,
        short_description,
        categories!inner (
          name,
          slug
        ),
        accommodations (
          price_per_night,
          capacity,
          bedrooms,
          bathrooms,
          distance_to_beach_meters,
          has_garage,
          allows_pets,
          is_available
        )
      `)
      .eq("id", id)
      .single<EstablishmentRow>();

  if (error || !establishment) {
    notFound();
  }

  const accommodation = establishment.accommodations;

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950"
      >
        <ArrowLeft className="size-4" />
        Volver al panel
      </Link>

      {message && (
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" />

          <p>{message}</p>
        </div>
      )}

      <div className="mt-8 rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
          Administración
        </p>

        <div className="flex flex-wrap gap-3">
          <Link
            href={`/dashboard/establishments/${establishment.id}/photos`}
            className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Images className="size-4" />
            Administrar fotos
          </Link>

          <Link
            href={`/dashboard/establishments/${establishment.id}/edit`}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <Pencil className="size-4" />
            Editar información
          </Link>
        </div>

        <p className="mt-3 text-slate-600">
          {establishment.short_description ??
            "Todavía no agregaste una descripción corta."}
        </p>

        <div className="mt-8 rounded-xl border border-dashed bg-slate-50 p-6">
          <p className="font-medium text-slate-950">
            Estado: {establishment.status}
          </p>

          <p className="mt-2 text-sm text-slate-600">
            Desde aquí podrás administrar la información de tu publicación.
          </p>
        </div>

        {establishment.categories.slug ===
          "accommodations" &&
          accommodation && (
            <div className="mt-8 border-t pt-8">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">
                  Información del alojamiento
                </h2>

                <p className="mt-1 text-sm text-slate-600">
                  Estos datos aparecerán en la publicación.
                </p>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border p-4">
                  <p className="text-sm text-slate-500">
                    Precio por noche
                  </p>

                  <p className="mt-2 font-semibold text-slate-950">
                    {accommodation.price_per_night !== null
                      ? formatCurrency(
                          Number(accommodation.price_per_night),
                        )
                      : "Consultar"}
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="flex items-center gap-2 text-sm text-slate-500">
                    <Users className="size-4" />
                    Capacidad
                  </p>

                  <p className="mt-2 font-semibold text-slate-950">
                    {accommodation.capacity} personas
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="flex items-center gap-2 text-sm text-slate-500">
                    <BedDouble className="size-4" />
                    Dormitorios
                  </p>

                  <p className="mt-2 font-semibold text-slate-950">
                    {accommodation.bedrooms}
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="flex items-center gap-2 text-sm text-slate-500">
                    <Bath className="size-4" />
                    Baños
                  </p>

                  <p className="mt-2 font-semibold text-slate-950">
                    {accommodation.bathrooms}
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="flex items-center gap-2 text-sm text-slate-500">
                    <Waves className="size-4" />
                    Distancia a la playa
                  </p>

                  <p className="mt-2 font-semibold text-slate-950">
                    {accommodation.distance_to_beach_meters !==
                    null
                      ? `${accommodation.distance_to_beach_meters} metros`
                      : "Sin especificar"}
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="text-sm text-slate-500">
                    Disponibilidad
                  </p>

                  <p className="mt-2 flex items-center gap-2 font-semibold text-slate-950">
                    {accommodation.is_available ? (
                      <>
                        <Check className="size-4" />
                        Disponible
                      </>
                    ) : (
                      <>
                        <X className="size-4" />
                        No disponible
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-xl border p-4">
                  <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <Car className="size-4" />
                    Cochera
                  </span>

                  <span className="text-sm font-semibold text-slate-950">
                    {accommodation.has_garage
                      ? "Sí"
                      : "No"}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border p-4">
                  <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <PawPrint className="size-4" />
                    Mascotas
                  </span>

                  <span className="text-sm font-semibold text-slate-950">
                    {accommodation.allows_pets
                      ? "Permitidas"
                      : "No permitidas"}
                  </span>
                </div>
              </div>
            </div>
          )}
      </div>
    </section>
  );
}