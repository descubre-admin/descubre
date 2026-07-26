import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  notFound,
  redirect,
} from "next/navigation";

import { updateEstablishmentDraft } from "@/actions/updateEstablishmentActions";
import { AccommodationFields } from "@/components/dashboard/AccommodationFields";
import { createClient } from "@/lib/supabase/server";
import { getActiveAmenitiesService } from "@/services/amenityService";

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
  establishment_id: string;
  price_per_night: string | number | null;
  capacity: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  minimum_nights: number | null;
  distance_to_beach_meters: number | null;
  has_garage: boolean;
  allows_pets: boolean;
  is_available: boolean;
  accommodation_amenities: {
    amenity_id: string;
  }[];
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
        establishment_id,
        price_per_night,
        capacity,
        bedrooms,
        bathrooms,
        minimum_nights,
        distance_to_beach_meters,
        has_garage,
        allows_pets,
        is_available,
        accommodation_amenities (
          amenity_id
        )
      )
    `)
    .eq("id", id)
    .single<EstablishmentEditRow>();

  if (error || !establishment) {
    notFound();
  }

  const accommodation = establishment.accommodations;
  const amenities =
    await getActiveAmenitiesService(supabase);

  const selectedAmenityIds =
    accommodation?.accommodation_amenities.map(
      (item) => item.amenity_id,
    ) ?? [];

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
        {establishment.categories.slug === "accommodations" && (
          <AccommodationFields
            amenities={amenities}
            values={{
              pricePerNight:
                accommodation?.price_per_night ?? "",
              capacity: accommodation?.capacity ?? null,
              bedrooms: accommodation?.bedrooms ?? null,
              bathrooms: accommodation?.bathrooms ?? null,
              minimumNights:
                accommodation?.minimum_nights ?? 1,
              distanceToBeachMeters:
                accommodation?.distance_to_beach_meters ??
                null,
              hasGarage:
                accommodation?.has_garage ?? false,
              allowsPets:
                accommodation?.allows_pets ?? false,
              isAvailable:
                accommodation?.is_available ?? true,
              amenityIds: selectedAmenityIds,
            }}
          />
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