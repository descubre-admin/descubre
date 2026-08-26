import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  MapPin,
  MessageCircle,
  Home,
} from "lucide-react";
import { redirect } from "next/navigation";

import { AccommodationFields } from "@/components/dashboard/AccommodationFields";
import { ServiceFields } from "@/components/dashboard/ServiceFields";
import { EstablishmentLocationPicker } from "@/components/maps/EstablishmentLocationPicker";
import { CategoryChoiceCard } from "@/components/dashboard/CategoryChoiceCard";
import { CreateEstablishmentForm } from "@/components/dashboard/CreateEstablishmentForm";
import { FormSection } from "@/components/dashboard/FormSection";
import { RubricSelector } from "@/components/dashboard/RubricSelector";
import { FormSubmitButton } from "@/components/dashboard/FormSubmitButton";
import { UnsavedChangesGuard } from "@/components/dashboard/UnsavedChangesGuard";
import { isEstablishmentCategoryEnabledInBeta } from "@/constants/betaFeatures";
import { createClient } from "@/lib/supabase/server";
import { getActiveAmenitiesService } from "@/services/amenityService";
import { getLatestSubscription } from "@/services/subscriptionService";
import { resolvePlanEntitlement } from "@/services/planEntitlementService";
import { getAllowedCategory } from "@/lib/planPermissions";
import type { BillingPeriod, PricingPlanId } from "@/lib/pricing";
import { getEstablishmentFormOptions } from "@/services/catalogService";
import { getUserCategoryPermissions } from "@/services/categoryPermissionService";
import { getActiveRubricsByCategory } from "@/services/rubricService";

type NewEstablishmentPageProps = {
  searchParams: Promise<{
    category?: string;
    error?: string;
    accommodationMode?: "individual" | "complex";
  }>;
};

const inputClassName =
  "mt-2 w-full rounded-xl border border-border bg-white px-3.5 py-3 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15";

export default async function NewEstablishmentPage({
  searchParams,
}: NewEstablishmentPageProps) {
  const {
    category: selectedCategoryId,
    error,
    accommodationMode,
  } = await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: profile }, subscription] = await Promise.all([
    supabase
      .from("profiles")
      .select("role, selected_plan_id, billing_period")
      .eq("id", user.id)
      .maybeSingle<{
        role: "owner" | "admin";
        selected_plan_id: PricingPlanId | null;
        billing_period: BillingPeriod | null;
      }>(),
    getLatestSubscription(user.id),
  ]);

  const entitlement = resolvePlanEntitlement({
    subscription,
    legacyPlanId: profile?.selected_plan_id ?? null,
    legacyBillingPeriod: profile?.billing_period ?? null,
  });
  const allowedCategory = getAllowedCategory(entitlement.planId);
  const isAdmin = profile?.role === "admin";
  const additionalPermissions = isAdmin ? [] : await getUserCategoryPermissions(user.id);
  const allowedCategories = Array.from(new Set([
    ...(allowedCategory ? [allowedCategory] : []),
    ...additionalPermissions.map((permission) => permission.category),
  ]));

  if (!isAdmin && allowedCategories.length === 0) {
    redirect("/pricing#planes");
  }

  if (!isAdmin && !selectedCategoryId && allowedCategories.length === 1) {
    redirect(`/dashboard/establishments/new?category=${allowedCategories[0]}`);
  }

  const { cities, categories } =
    await getEstablishmentFormOptions();

  const amenities =
    await getActiveAmenitiesService(supabase);

  const visibleCategories = isAdmin
    ? categories
    : categories.filter((category) =>
        allowedCategories.includes(category.slug as (typeof allowedCategories)[number]),
      );

  const selectedCategory = visibleCategories.find(
    (category) =>
      category.id === selectedCategoryId ||
      category.slug === selectedCategoryId,
  );

  if (!isAdmin && selectedCategoryId && !selectedCategory && allowedCategories.length > 0) {
    const fallbackCategory = visibleCategories[0];

    if (!fallbackCategory) {
      redirect("/dashboard?error=No encontramos una categoría habilitada para tu plan.");
    }

    redirect(
      `/dashboard/establishments/new?category=${fallbackCategory.slug}&error=${encodeURIComponent("Tu cuenta no tiene permiso para crear esa categoría.")}`,
    );
  }

  const isSelectedCategoryEnabled =
    selectedCategory
      ? isEstablishmentCategoryEnabledInBeta(
          selectedCategory.slug,
        )
      : false;


  const isAccommodation =
  selectedCategory?.slug === "accommodations";

  const isBusiness =
    selectedCategory?.slug === "businesses";

  const isService =
    selectedCategory?.slug === "services";

  const rubrics = selectedCategory
    ? await getActiveRubricsByCategory(supabase, selectedCategory.slug)
    : [];

  const publicationTypeLabel = isAccommodation
    ? "alojamiento"
    : isBusiness
      ? "comercio"
      : isService
        ? "servicio"
        : "establecimiento";

  const publicationNamePlaceholder =
    isAccommodation
      ? "Ejemplo: Casa del Mar"
      : isBusiness
        ? "Ejemplo: Mercado del Centro"
        : isService
          ? "Ejemplo: Electricidad Reta"
          : "Ejemplo: Mi establecimiento";

  const publicationDescriptionPlaceholder =
    isAccommodation
      ? "Contá qué ofrece el alojamiento y por qué deberían elegirlo."
      : isBusiness
        ? "Contá qué ofrece el comercio, qué productos brinda y por qué deberían visitarlo."
        : isService
          ? "Contá qué servicio brindás, en qué zona trabajás y cómo pueden contratarte."
          : "Contá qué ofrece el establecimiento y por qué deberían elegirlo.";

  if (
    selectedCategory &&
    !isSelectedCategoryEnabled
  ) {
    redirect(
      "/dashboard/establishments/new?error=Esta categoría todavía no está disponible en la versión beta.",
    );
  }

  if (!selectedCategory) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft
            className="size-4"
            aria-hidden
          />

          Volver al panel
        </Link>

        <div className="mt-8 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
            Paso 1 de 2
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            ¿Qué querés publicar en Descubre?
          </h1>

          <p className="mt-3 text-base leading-7 text-muted-foreground">
            Elegí el tipo de establecimiento que querés crear.
            Podrás completar sus datos, agregar fotografías y
            administrar la publicación desde el dashboard.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {visibleCategories.map((category) => (
            <CategoryChoiceCard
              key={category.id}
              category={category}
              isEnabled={isEstablishmentCategoryEnabledInBeta(
                category.slug,
              )}
            />
          ))}
        </div>
      </section>
    );
  }

  if (isAccommodation && !accommodationMode) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/dashboard/establishments/new" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Volver
        </Link>

        <div className="mt-8 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Alojamiento</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">¿Qué tipo de alojamiento querés publicar?</h1>
          <p className="mt-3 leading-7 text-muted-foreground">Elegí individual para una sola propiedad o complejo si tenés varias cabañas, departamentos, casas o habitaciones en la misma ubicación.</p>
        </div>

        <div className="mt-9 grid gap-4 md:grid-cols-2">
          <Link href={`/dashboard/establishments/new?category=${selectedCategory.id}&accommodationMode=individual`} className="rounded-3xl border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
            <Building2 className="size-7 text-primary" />
            <h2 className="mt-5 text-xl font-bold">Alojamiento individual</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Una casa, un departamento, una cabaña o una propiedad independiente.</p>
          </Link>
          <Link href={`/dashboard/establishments/new/complex?category=${selectedCategory.id}`} className="rounded-3xl border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
            <Home className="size-7 text-primary" />
            <h2 className="mt-5 text-xl font-bold">Complejo de alojamientos</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Una sola ubicación con varias unidades que pueden tener precios y capacidades diferentes.</p>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <UnsavedChangesGuard formId="new-establishment-form">
      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="sticky top-0 z-20 -mx-4 border-b border-border/80 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
            <Link
              href={isAdmin || allowedCategories.length > 1 ? "/dashboard/establishments/new" : "/dashboard"}
              className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft
                className="size-4"
                aria-hidden
              />

              <span className="hidden sm:inline">
                Cambiar categoría
              </span>

              <span className="sm:hidden">
                Volver
              </span>
            </Link>

            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                Paso 2 de 2
              </p>

              <p className="text-sm font-medium text-foreground">
                Nuevo {publicationTypeLabel}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Completá los datos de tu {publicationTypeLabel}
          </h1>

          <p className="mt-3 text-base leading-7 text-muted-foreground">
            Estás creando una publicación de{" "}
            {publicationTypeLabel}. Podrás administrar las
            fotos después de guardar el borrador.
          </p>
        </div>

        <CreateEstablishmentForm
          initialError={error}
        >
          <input
            type="hidden"
            name="categoryId"
            value={selectedCategory.id}
          />

          <FormSection
            title="Información general"
            description={`Los datos principales con los que se presentará tu ${publicationTypeLabel}.`}
            icon={Building2}
          >
            <div>
              <label
                htmlFor="name"
                className="text-sm font-semibold text-foreground"
              >
                Nombre del {publicationTypeLabel}{" "}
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
                placeholder={publicationNamePlaceholder}
                className={inputClassName}
              />

              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Debe tener entre 3 y 120 caracteres.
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
                placeholder="Una frase breve para las tarjetas."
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
                placeholder={publicationDescriptionPlaceholder}                
                className={`${inputClassName} resize-y leading-6`}
              />

              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Máximo 5.000 caracteres.
              </p>
            </div>
          </FormSection>

          <RubricSelector
            rubrics={rubrics}
            publicationTypeLabel={publicationTypeLabel}
            categorySlug={selectedCategory?.slug ?? ""}
          />

          <FormSection
            title="Ubicación"
            description={isService
              ? "La ubicación es opcional. Podés marcar una base o zona de referencia si atendés a domicilio."
              : "Indicá dónde se encuentra para que las personas puedan ubicarlo fácilmente."}
            icon={MapPin}
          >
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cityId"
                  className="text-sm font-semibold text-foreground"
                >
                  Ciudad{" "}
                  <span className="text-red-500">
                    *
                  </span>
                </label>

                <select
                  id="cityId"
                  name="cityId"
                  required
                  defaultValue=""
                  className={inputClassName}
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
                  placeholder="Ejemplo: Calle 29 N.º 450"
                  className={inputClassName}
                />

                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Máximo 250 caracteres.
                </p>
              </div>
            </div>

            <EstablishmentLocationPicker
              initialLatitude={null}
              initialLongitude={null}
              kind={
                selectedCategory.slug === "accommodations"
                  ? "accommodation"
                  : "business"
              }
            />
          </FormSection>

          <FormSection
            title="Contacto y redes"
            description="Agregá los medios que podrán usar los visitantes para comunicarse y conocer tu publicación."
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
                  placeholder="Ejemplo: +54 9 341 123-4567"
                  className={inputClassName}
                />

                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Podés escribirlo con espacios o símbolos. Se
                  guardará únicamente el número con código de
                  país.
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
                  placeholder="@mi_negocio o instagram.com/mi_negocio"
                  className={inputClassName}
                />

                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Podés ingresar el usuario con @ o pegar el
                  enlace completo del perfil.
                </p>
              </div>
            </div>
          </FormSection>

          {isService && <ServiceFields />}

          {isAccommodation && (
            <AccommodationFields amenities={amenities} />
          )}

          <div className="flex flex-col-reverse gap-3 rounded-2xl border border-border bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <p className="text-sm text-muted-foreground">
              Los campos marcados con * son
              obligatorios.
            </p>

            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground/80 transition hover:bg-background"
              >
                Cancelar
              </Link>

              <FormSubmitButton
                idleText={`Crear ${publicationTypeLabel}`}
                pendingText={`Creando ${publicationTypeLabel}...`}
              />
            </div>
          </div>
        </CreateEstablishmentForm>
      </section>
    </UnsavedChangesGuard>
  );
}