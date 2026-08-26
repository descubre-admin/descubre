import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  MapPin,
  MessageCircle,
  Home,
} from "lucide-react";
import {
  notFound,
  redirect,
} from "next/navigation";

import { AccommodationFields } from "@/components/dashboard/AccommodationFields";
import { ServiceFields } from "@/components/dashboard/ServiceFields";
import { EstablishmentLocationPicker } from "@/components/maps/EstablishmentLocationPicker";
import { FormSection } from "@/components/dashboard/FormSection";
import { RubricSelector } from "@/components/dashboard/RubricSelector";
import { FormSubmitButton } from "@/components/dashboard/FormSubmitButton";
import { UnsavedChangesGuard } from "@/components/dashboard/UnsavedChangesGuard";
import { createClient } from "@/lib/supabase/server";
import { getActiveAmenitiesService } from "@/services/amenityService";
import { getEstablishmentForEdit } from "@/services/establishmentService";
import { getActiveRubricsByCategory } from "@/services/rubricService";
import { UpdateEstablishmentForm } from "@/components/dashboard/UpdateEstablishmentForm";

type EditEstablishmentPageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    error?: string;
  }>;
};

const inputClassName =
  "mt-2 w-full rounded-xl border border-border bg-white px-3.5 py-3 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15";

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

  const establishment =
    await getEstablishmentForEdit(id);

  if (!establishment) {
    notFound();
  }

  const accommodation =
    establishment.accommodation;

  const isService =
    establishment.category.slug === "services";

  const amenities =
    await getActiveAmenitiesService(supabase);

  const rubrics = await getActiveRubricsByCategory(
    supabase,
    establishment.category.slug,
  );

  let serviceDetails = null;

  if (isService) {
    const { data, error: serviceDetailsError } = await supabase
      .from("service_details")
      .select(
        "service_category, coverage_area, service_mode, price_label, years_experience, specialties, features, emergency_service, available_today",
      )
      .eq("establishment_id", id)
      .maybeSingle();

    if (serviceDetailsError) {
      console.error("Could not load service details:", serviceDetailsError);
      redirect(
        `/dashboard/establishments/${id}?error=${encodeURIComponent(
          "No pudimos cargar los datos específicos del servicio. No se modificó ninguna información.",
        )}`,
      );
    }

    serviceDetails = data;
  }

  return (
    <UnsavedChangesGuard formId="edit-establishment-form">
      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="sticky top-0 z-20 -mx-4 border-b border-border/80 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
            <Link
              href={`/dashboard/establishments/${establishment.id}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft
                className="size-4"
                aria-hidden
              />
              Volver
            </Link>

            <p className="text-sm font-semibold text-foreground">
              Editar publicación
            </p>
          </div>
        </div>

        <div className="mt-8 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
            {establishment.category.name}
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {establishment.name}
          </h1>

          <p className="mt-3 text-base leading-7 text-muted-foreground">
            {isService
              ? "Actualizá la información de tu servicio y guardá los cambios."
              : "Actualizá la información de tu establecimiento y guardá los cambios."}
          </p>
        </div>

        <UpdateEstablishmentForm
          initialError={pageError}
        >
          <input
            type="hidden"
            name="establishmentId"
            value={establishment.id}
          />

          <FormSection
            title="Información general"
            description="Los datos principales que verán las personas en tu publicación."
            icon={Building2}
          >
            <div>
              <label
                htmlFor="name"
                className="text-sm font-semibold text-foreground"
              >
                Nombre del establecimiento{" "}
                <span className="text-red-500">
                  *
                </span>
              </label>

              <input
                id="name"
                name="name"
                type="text"
                minLength={3}
                maxLength={120}
                required
                defaultValue={establishment.name}
                className={inputClassName}
              />

              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Debe tener entre 3 y 120
                caracteres.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="shortDescription"
                  className="text-sm font-semibold text-foreground"
                >
                  Descripción corta
                </label>

                <span className="text-xs text-muted-foreground">
                  Opcional · 160 caracteres
                </span>
              </div>

              <input
                id="shortDescription"
                name="shortDescription"
                type="text"
                maxLength={160}
                defaultValue={
                  establishment.shortDescription ??
                  ""
                }
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="text-sm font-semibold text-foreground"
              >
                Descripción completa{" "}
                <span className="font-normal text-muted-foreground">
                  (opcional)
                </span>
              </label>

              <textarea
                id="description"
                name="description"
                rows={7}
                maxLength={5000}
                defaultValue={
                  establishment.description ?? ""
                }
                className={`${inputClassName} resize-y leading-6`}
              />

              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Máximo 5.000 caracteres.
              </p>
            </div>
          </FormSection>

          <RubricSelector
            rubrics={rubrics}
            selectedIds={establishment.rubricIds}
            publicationTypeLabel={
              establishment.category.slug === "accommodations"
                ? "alojamiento"
                : establishment.category.slug === "businesses"
                  ? "comercio"
                  : "servicio"
            }
            categorySlug={establishment.category.slug}
          />

          <FormSection
            title="Ubicación"
            description={isService
              ? "La dirección o ubicación es opcional si trabajás a domicilio o por zona."
              : "La dirección ayuda a que los visitantes sepan dónde encontrarte."}
            icon={MapPin}
          >
            <div>
              <label
                htmlFor="address"
                className="text-sm font-semibold text-foreground"
              >
                Dirección{" "}
                <span className="font-normal text-muted-foreground">
                  (opcional)
                </span>
              </label>

              <input
                id="address"
                name="address"
                type="text"
                maxLength={250}
                defaultValue={
                  establishment.address ?? ""
                }
                className={inputClassName}
              />

              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Máximo 250 caracteres.
              </p>
            </div>

            <EstablishmentLocationPicker
              initialLatitude={establishment.latitude}
              initialLongitude={establishment.longitude}
              kind={
                establishment.category.slug === "accommodations"
                  ? "accommodation"
                  : "business"
              }
            />
          </FormSection>

          <FormSection
            title="Contacto y redes"
            description="Elegí cómo podrán encontrarte los visitantes."
            icon={MessageCircle}
          >
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="whatsapp"
                  className="text-sm font-semibold text-foreground"
                >
                  WhatsApp{" "}
                  <span className="font-normal text-muted-foreground">
                    (opcional)
                  </span>
                </label>

                <input
                  id="whatsapp"
                  name="whatsapp"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={25}
                  defaultValue={
                    establishment.whatsapp ?? ""
                  }
                  placeholder="Ejemplo: +54 9 341 123-4567"
                  className={inputClassName}
                />

                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Podés escribirlo con espacios o símbolos.
                  Se guardará únicamente el número con código
                  de país.
                </p>
              </div>

              <div>
                <label
                  htmlFor="instagramUrl"
                  className="text-sm font-semibold text-foreground"
                >
                  Instagram{" "}
                  <span className="font-normal text-muted-foreground">
                    (opcional)
                  </span>
                </label>

                <input
                  id="instagramUrl"
                  name="instagramUrl"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  maxLength={500}
                  defaultValue={
                    establishment.instagramUrl ?? ""
                  }
                  placeholder="@mi_negocio o instagram.com/mi_negocio"
                  className={inputClassName}
                />

                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Podés ingresar el usuario o el enlace completo
                  del perfil.
                </p>
              </div>
            </div>
          </FormSection>

          {isService && (
            <ServiceFields value={serviceDetails ? {
              coverageArea: serviceDetails.coverage_area,
              serviceMode: serviceDetails.service_mode,
              priceLabel: serviceDetails.price_label,
              yearsExperience: serviceDetails.years_experience,
              specialties: serviceDetails.specialties ?? [],
              features: serviceDetails.features ?? [],
              emergencyService: serviceDetails.emergency_service,
              availableToday: serviceDetails.available_today,
            } : {}} />
          )}

          {establishment.category.slug === "accommodations" && establishment.accommodationMode !== "complex" && (
            <AccommodationFields
              amenities={amenities}
              values={{
                pricePerNight: accommodation?.pricePerNight ?? "",
                capacity: accommodation?.capacity ?? null,
                bedrooms: accommodation?.bedrooms ?? null,
                bathrooms: accommodation?.bathrooms ?? null,
                minimumNights: accommodation?.minimumNights ?? 1,
                distanceToBeachMeters: accommodation?.distanceToBeachMeters ?? null,
                hasGarage: accommodation?.hasGarage ?? false,
                allowsPets: accommodation?.allowsPets ?? false,
                isAvailable: accommodation?.isAvailable ?? true,
                amenityIds: accommodation?.amenityIds ?? [],
                latitude: establishment.latitude,
                longitude: establishment.longitude,
              }}
            />
          )}

          {establishment.category.slug === "accommodations" && establishment.accommodationMode === "complex" && (
            <>
              <input type="hidden" name="capacity" value={accommodation?.capacity ?? 1} />
              <input type="hidden" name="bedrooms" value={accommodation?.bedrooms ?? 0} />
              <input type="hidden" name="bathrooms" value={accommodation?.bathrooms ?? 0} />
              <input type="hidden" name="minimumNights" value={accommodation?.minimumNights ?? 1} />
              <input type="hidden" name="isAvailable" value="on" />
              <FormSection title="Unidades del complejo" description="Los datos de cada cabaña, departamento o casa se administran por separado." icon={Home}>
                <Link href={`/dashboard/establishments/${establishment.id}/units`} className="inline-flex rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">Administrar unidades</Link>
              </FormSection>
            </>
          )}

          <div className="flex flex-col-reverse gap-3 rounded-2xl border border-border bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <p className="text-sm text-muted-foreground">
              Revisá la información antes de
              guardar.
            </p>

            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Link
                href={`/dashboard/establishments/${establishment.id}`}
                className="inline-flex items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground/80 transition hover:bg-background"
              >
                Cancelar
              </Link>

              <FormSubmitButton
                idleText="Guardar cambios"
                pendingText="Guardando cambios..."
              />
            </div>
          </div>
        </UpdateEstablishmentForm>
      </section>
    </UnsavedChangesGuard>
  );
}

