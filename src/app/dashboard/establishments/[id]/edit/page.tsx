import Link from "next/link";
import { ArrowLeft, Building2, MapPin, MessageCircle } from "lucide-react";
import {
  notFound,
  redirect,
} from "next/navigation";
import { getEstablishmentForEdit } from "@/services/establishmentService";
import { updateEstablishmentDraft } from "@/actions/updateEstablishmentActions";
import { AccommodationFields } from "@/components/dashboard/AccommodationFields";
import { FormSection } from "@/components/dashboard/FormSection";
import { createClient } from "@/lib/supabase/server";
import { getActiveAmenitiesService } from "@/services/amenityService";
import { FormSubmitButton } from "@/components/dashboard/FormSubmitButton";
import { UnsavedChangesGuard } from "@/components/dashboard/UnsavedChangesGuard";
type EditEstablishmentPageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    error?: string;
  }>;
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

  const establishment =
  await getEstablishmentForEdit(id);

  if (!establishment) {
    notFound();
  }

 const accommodation =
  establishment.accommodation;

  const amenities =
    await getActiveAmenitiesService(supabase);

  const inputClassName =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-100";

  return (
    <UnsavedChangesGuard formId="edit-establishment-form">
        <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="sticky top-0 z-20 -mx-4 border-b border-slate-200/80 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
            <Link href={`/dashboard/establishments/${establishment.id}`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-950">
              <ArrowLeft className="size-4" /> Volver
            </Link>
            <p className="text-sm font-semibold text-slate-950">Editar publicación</p>
          </div>
        </div>

        <div className="mt-8 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">{establishment.category.name}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{establishment.name}</h1>
          <p className="mt-3 text-base leading-7 text-slate-600">Actualizá la información de tu establecimiento y guardá los cambios.</p>
        </div>

        {pageError && <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{pageError}</div>}

        <form id="edit-establishment-form" action={updateEstablishmentDraft} className="mt-8 space-y-6">
          <input type="hidden" name="establishmentId" value={establishment.id} />
          <input type="hidden" name="categorySlug" value={establishment.category.slug} />

          <FormSection title="Información general" description="Los datos principales que verán las personas en tu publicación." icon={Building2}>
            <div>
              <label htmlFor="name" className="text-sm font-semibold text-slate-800">Nombre del establecimiento <span className="text-red-500">*</span></label>
              <input id="name" name="name" type="text" minLength={3} required defaultValue={establishment.name} className={inputClassName} />
            </div>
            <div>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="shortDescription" className="text-sm font-semibold text-slate-800">Descripción corta</label>
                <span className="text-xs text-slate-500">Opcional · 160 caracteres</span>
              </div>
              <input id="shortDescription" name="shortDescription" type="text" maxLength={160} defaultValue={establishment.shortDescription ?? ""} className={inputClassName} />
            </div>
            <div>
              <label htmlFor="description" className="text-sm font-semibold text-slate-800">Descripción completa <span className="font-normal text-slate-500">(opcional)</span></label>
              <textarea id="description" name="description" rows={7} defaultValue={establishment.description ?? ""} className={`${inputClassName} resize-y leading-6`} />
            </div>
          </FormSection>

          <FormSection title="Ubicación" description="La dirección ayuda a que los visitantes sepan dónde encontrarte." icon={MapPin}>
            <div>
              <label htmlFor="address" className="text-sm font-semibold text-slate-800">Dirección <span className="font-normal text-slate-500">(opcional)</span></label>
              <input id="address" name="address" type="text" defaultValue={establishment.address ?? ""} className={inputClassName} />
            </div>
          </FormSection>

          <FormSection title="Contacto" description="Número disponible para recibir consultas desde la publicación." icon={MessageCircle}>
            <div>
              <label htmlFor="whatsapp" className="text-sm font-semibold text-slate-800">WhatsApp <span className="font-normal text-slate-500">(opcional)</span></label>
              <input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" defaultValue={establishment.whatsapp ?? ""} className={inputClassName} />
              <p className="mt-2 text-xs leading-5 text-slate-500">Código de país, sin espacios ni símbolos.</p>
            </div>
          </FormSection>

          {establishment.category.slug === "accommodations" && (
            <AccommodationFields
              amenities={amenities}
              values={{
                pricePerNight:
                  accommodation?.pricePerNight ?? "",
                capacity:
                  accommodation?.capacity ?? null,
                bedrooms:
                  accommodation?.bedrooms ?? null,
                bathrooms:
                  accommodation?.bathrooms ?? null,
                minimumNights:
                  accommodation?.minimumNights ?? 1,
                distanceToBeachMeters:
                  accommodation?.distanceToBeachMeters ??
                  null,
                hasGarage:
                  accommodation?.hasGarage ?? false,
                allowsPets:
                  accommodation?.allowsPets ?? false,
                isAvailable:
                  accommodation?.isAvailable ?? true,
                amenityIds:
                  accommodation?.amenityIds ?? [],
              }}
            />
          )}

          <div className="flex flex-col-reverse gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <p className="text-sm text-slate-500">Revisá la información antes de guardar.</p>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Link href={`/dashboard/establishments/${establishment.id}`} className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Cancelar</Link>
              <FormSubmitButton
                idleText="Guardar cambios"
                pendingText="Guardando cambios..."
              />
            </div>
          </div>
        </form>
      </section>
    </UnsavedChangesGuard>
    
  );
}
