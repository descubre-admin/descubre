import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  notFound,
  redirect,
} from "next/navigation";

import { updateEstablishmentDraft } from "@/actions/updateEstablishmentActions";
import { AccommodationFields } from "@/components/dashboard/AccommodationFields";
import { createClient } from "@/lib/supabase/server";

type EditEstablishmentPageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    error?: string;
  }>;
};

type EstablishmentEditRow = {
  id: string;
  name: string;
  short_description: string | null;
  description: string | null;
  address: string | null;
  whatsapp: string | null;

  categories: {
    name: string;
    slug: string;
  };

  accommodations: {
    price_per_night: string | number | null;
    capacity: number | null;
    bedrooms: number | null;
    bathrooms: number | null;
    distance_to_beach_meters: number | null;
    has_garage: boolean;
    allows_pets: boolean;
    is_available: boolean;
    } | null;
};

export default async function EditEstablishmentPage({
  params,
  searchParams,
}: EditEstablishmentPageProps) {
  const { id } = await params;
  const { error: pageError } =
    await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const {
    data: establishment,
    error,
  } = await supabase
    .from("establishments")
    .select(`
      id,
      name,
      short_description,
      description,
      address,
      whatsapp,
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
    .single<EstablishmentEditRow>();

  if (error || !establishment) {
    notFound();
  }

  const accommodation = establishment.accommodations;

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href={`/dashboard/establishments/${establishment.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950"
      >
        <ArrowLeft className="size-4" />
        Volver a la administración
      </Link>

      <div className="mt-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
          Editar publicación
        </p>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
          {establishment.name}
        </h1>

        <p className="mt-3 text-slate-600">
          Modificá la información y guardá los cambios.
        </p>
      </div>

      {pageError && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {pageError}
        </div>
      )}

      <form
        action={updateEstablishmentDraft}
        className="mt-10 space-y-6 rounded-2xl border bg-white p-6 shadow-sm sm:p-8"
      >
        <input
          type="hidden"
          name="establishmentId"
          value={establishment.id}
        />

        <input
          type="hidden"
          name="categorySlug"
          value={establishment.categories.slug}
        />

        <div>
          <label
            htmlFor="name"
            className="text-sm font-medium text-slate-700"
          >
            Nombre del establecimiento
          </label>

          <input
            id="name"
            name="name"
            type="text"
            minLength={3}
            required
            defaultValue={establishment.name}
            className="mt-2 w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>

        <div>
          <label
            htmlFor="shortDescription"
            className="text-sm font-medium text-slate-700"
          >
            Descripción corta
          </label>

          <input
            id="shortDescription"
            name="shortDescription"
            type="text"
            maxLength={160}
            defaultValue={
              establishment.short_description ??
              ""
            }
            className="mt-2 w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
          />

          <p className="mt-2 text-xs text-slate-500">
            Máximo 160 caracteres.
          </p>
        </div>

        <div>
          <label
            htmlFor="description"
            className="text-sm font-medium text-slate-700"
          >
            Descripción completa
          </label>

          <textarea
            id="description"
            name="description"
            rows={6}
            defaultValue={
              establishment.description ?? ""
            }
            className="mt-2 w-full resize-y rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>

        <div>
          <label
            htmlFor="address"
            className="text-sm font-medium text-slate-700"
          >
            Dirección
          </label>

          <input
            id="address"
            name="address"
            type="text"
            defaultValue={
              establishment.address ?? ""
            }
            className="mt-2 w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>

        <div>
          <label
            htmlFor="whatsapp"
            className="text-sm font-medium text-slate-700"
          >
            WhatsApp
          </label>

          <input
            id="whatsapp"
            name="whatsapp"
            type="tel"
            defaultValue={
              establishment.whatsapp ?? ""
            }
            className="mt-2 w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
          />

          <p className="mt-2 text-xs text-slate-500">
            Código de país, sin espacios ni símbolos.
          </p>
        </div>

        {establishment.categories.slug ===
          "accommodations" && (
          <fieldset className="space-y-6 border-t pt-8">
            <div>
              <legend className="text-xl font-semibold text-slate-950">
                Datos del alojamiento
              </legend>

              <p className="mt-2 text-sm text-slate-600">
                Actualizá los datos específicos de la publicación.
              </p>
            </div>

            <div>
              <label
                htmlFor="pricePerNight"
                className="text-sm font-medium text-slate-700"
              >
                Precio por noche
              </label>

              <div className="relative mt-2">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-500">
                  $
                </span>

                <input
                  id="pricePerNight"
                  name="pricePerNight"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={
                    accommodation?.price_per_night ??
                    ""
                  }
                  className="w-full rounded-lg border py-2.5 pl-8 pr-3 outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="capacity"
                  className="text-sm font-medium text-slate-700"
                >
                  Capacidad
                </label>

                <input
                  id="capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  step="1"
                  required
                  defaultValue={
                    accommodation?.capacity ?? ""
                  }
                  className="mt-2 w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div>
                <label
                  htmlFor="bedrooms"
                  className="text-sm font-medium text-slate-700"
                >
                  Dormitorios
                </label>

                <input
                  id="bedrooms"
                  name="bedrooms"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={
                    accommodation?.bedrooms ?? ""
                  }
                  className="mt-2 w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div>
                <label
                  htmlFor="bathrooms"
                  className="text-sm font-medium text-slate-700"
                >
                  Baños
                </label>

                <input
                  id="bathrooms"
                  name="bathrooms"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={
                    accommodation?.bathrooms ?? ""
                  }
                  className="mt-2 w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="distanceToBeachMeters"
                className="text-sm font-medium text-slate-700"
              >
                Distancia a la playa
              </label>

              <div className="relative mt-2">
                <input
                  id="distanceToBeachMeters"
                  name="distanceToBeachMeters"
                  type="number"
                  min="0"
                  step="1"
                  defaultValue={
                    accommodation
                      ?.distance_to_beach_meters ??
                    ""
                  }
                  className="w-full rounded-lg border py-2.5 pl-3 pr-20 outline-none focus:ring-2 focus:ring-sky-600"
                />

                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-500">
                  metros
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4">
                <input
                  name="hasGarage"
                  type="checkbox"
                  defaultChecked={
                    accommodation?.has_garage ??
                    false
                  }
                  className="mt-1 size-4"
                />

                <span className="text-sm font-medium text-slate-950">
                  Cochera
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4">
                <input
                  name="allowsPets"
                  type="checkbox"
                  defaultChecked={
                    accommodation?.allows_pets ??
                    false
                  }
                  className="mt-1 size-4"
                />

                <span className="text-sm font-medium text-slate-950">
                  Acepta mascotas
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4">
                <input
                  name="isAvailable"
                  type="checkbox"
                  defaultChecked={
                    accommodation?.is_available ??
                    true
                  }
                  className="mt-1 size-4"
                />

                <span className="text-sm font-medium text-slate-950">
                  Disponible
                </span>
              </label>
            </div>
          </fieldset>
        )}

        <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
          <Link
            href={`/dashboard/establishments/${establishment.id}`}
            className="inline-flex items-center justify-center rounded-lg border px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </Link>

          <button
            type="submit"
            className="rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Guardar cambios
          </button>
        </div>
      </form>
    </section>
  );
}