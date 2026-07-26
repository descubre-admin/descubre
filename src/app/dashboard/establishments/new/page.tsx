import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";

import { createEstablishmentDraft } from "@/actions/establishmentActions";
import { CategoryChoiceCard } from "@/components/dashboard/CategoryChoiceCard";
import { createClient } from "@/lib/supabase/server";
import { getEstablishmentFormOptions } from "@/services/catalogService";
import { AccommodationFields } from "@/components/dashboard/AccommodationFields";
import { getActiveAmenitiesService } from "@/services/amenityService";

type NewEstablishmentPageProps = {
  searchParams: Promise<{
    category?: string;
    error?: string;
  }>;
};

export default async function NewEstablishmentPage({
  searchParams,
}: NewEstablishmentPageProps) {
  const { category: selectedCategoryId, error } =
    await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { cities, categories } =
    await getEstablishmentFormOptions();

  const amenities =
    await getActiveAmenitiesService(supabase);

  const selectedCategory = categories.find(
    (category) =>
      category.id === selectedCategoryId,
  );

  if (!selectedCategory) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950"
        >
          <ArrowLeft className="size-4" />
          Volver al panel
        </Link>

        <div className="mt-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
            Paso 1 de 2
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
            ¿Qué querés publicar?
          </h1>

          <p className="mt-3 text-slate-600">
            Elegí la categoría que mejor representa tu establecimiento.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {categories.map((category) => (
            <CategoryChoiceCard
              key={category.id}
              category={category}
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/dashboard/establishments/new"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950"
      >
        <ArrowLeft className="size-4" />
        Cambiar categoría
      </Link>

      <div className="mt-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
          Paso 2 de 2
        </p>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
          Datos básicos
        </h1>

        <p className="mt-3 text-slate-600">
          Estás creando una publicación en{" "}
          <strong>{selectedCategory.name}</strong>.
        </p>
      </div>

      {error && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        action={createEstablishmentDraft}
        className="mt-10 space-y-6 rounded-2xl border bg-white p-6 shadow-sm sm:p-8"
      >
        <input
          type="hidden"
          name="categoryId"
          value={selectedCategory.id}
        />
        <input
          type="hidden"
          name="categorySlug"
          value={selectedCategory.slug}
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
            placeholder="Ejemplo: Casa del Mar"
            className="mt-2 w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>

        <div>
          <label
            htmlFor="cityId"
            className="text-sm font-medium text-slate-700"
          >
            Ciudad
          </label>

          <select
            id="cityId"
            name="cityId"
            required
            defaultValue=""
            className="mt-2 w-full rounded-lg border bg-white px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
          >
            <option value="" disabled>
              Seleccioná una ciudad
            </option>

            {cities.map((city) => (
              <option
                key={city.id}
                value={city.id}
              >
                {city.name}
              </option>
            ))}
          </select>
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
            placeholder="Una descripción breve para las tarjetas."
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
            placeholder="Contá qué ofrece el establecimiento y por qué deberían elegirlo."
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
            placeholder="Ejemplo: Calle 29 N.º 450"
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
            placeholder="Ejemplo: 5492983123456"
            className="mt-2 w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
          />

          <p className="mt-2 text-xs text-slate-500">
            Ingresalo con código de país y sin espacios.
          </p>
        </div>
        {selectedCategory.slug ===
          "accommodations" && (
          <AccommodationFields amenities={amenities}  />
        )}

        <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-lg border px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </Link>

          <button
            type="submit"
            className="rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Guardar borrador
          </button>
        </div>
      </form>
    </section>
  );
}