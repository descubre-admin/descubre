"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ImagePlus,
  MapPin,
  MessageCircle,
  Sparkles,
  X,
} from "lucide-react";
import { ChangeEvent, useActionState, useEffect, useMemo, useRef, useState } from "react";

import {
  createComplexDraft,
  uploadComplexCreationImage,
  type CreateComplexState,
} from "@/actions/complexEstablishmentActions";
import { EstablishmentLocationPicker } from "@/components/maps/EstablishmentLocationPicker";
import type { Amenity } from "@/types/amenity";
import type { EstablishmentRubric } from "@/types/rubric";
import { MAX_ESTABLISHMENT_IMAGE_SIZE } from "@/constants/establishmentImages";
import { optimizeImageUploads } from "@/utils/optimizeImageUpload";

type CityOption = { id: string; name: string };

type ComplexCreationWizardProps = {
  categoryId: string;
  cities: CityOption[];
  rubrics: EstablishmentRubric[];
  amenities: Amenity[];
  initialError?: string;
};

type PreviewImage = {
  key: string;
  url: string;
  name: string;
};

const steps = [
  { label: "Información", icon: Building2 },
  { label: "Ubicación", icon: MapPin },
  { label: "Servicios", icon: Sparkles },
  { label: "Fotos", icon: ImagePlus },
  { label: "Contacto", icon: MessageCircle },
  { label: "Revisar", icon: Check },
];

const inputClassName =
  "mt-2 w-full rounded-2xl border border-border bg-white px-4 py-3.5 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15";

export function ComplexCreationWizard({
  categoryId,
  cities,
  rubrics,
  amenities,
  initialError,
}: ComplexCreationWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [previews, setPreviews] = useState<PreviewImage[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const processedEstablishmentRef = useRef<string | null>(null);
  const initialState: CreateComplexState = { error: initialError ?? null, establishmentId: null };
  const [state, formAction, isPending] = useActionState(createComplexDraft, initialState);
  const progress = useMemo(() => ((step + 1) / steps.length) * 100, [step]);
  const CurrentIcon = steps[step].icon;

  useEffect(() => {
    const establishmentId = state.establishmentId;
    if (!establishmentId || processedEstablishmentRef.current === establishmentId) return;
    processedEstablishmentRef.current = establishmentId;

    let cancelled = false;
    async function finishCreation() {
      setIsUploadingImages(true);
      let uploaded = 0;
      for (const image of imageFiles) {
        const data = new FormData();
        if (establishmentId) {
          data.set("establishmentId", establishmentId);
        }
        data.set("image", image);
        const result = await uploadComplexCreationImage(data);
        if (result.error) break;
        uploaded += 1;
      }
      if (cancelled) return;
      const message = imageFiles.length > 0 && uploaded < imageFiles.length
        ? `Complejo creado. Se subieron ${uploaded} de ${imageFiles.length} fotos. Podés completar las demás después.`
        : "Complejo creado. Ahora agregá la primera unidad.";
      router.push(`/dashboard/establishments/${establishmentId}/units?message=${encodeURIComponent(message)}`);
      router.refresh();
    }
    void finishCreation();
    return () => { cancelled = true; };
  }, [state.establishmentId, imageFiles, router]);

  useEffect(() => {
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview.url));
  }, [previews]);

  function nextStep() {
    setStep((current) => Math.min(current + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function previousStep() {
    setStep((current) => Math.max(current - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleImagesChange(event: ChangeEvent<HTMLInputElement>) {
    previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    const files = Array.from(event.target.files ?? []).slice(0, 10);

    const oversized = files.find((file) => file.size > MAX_ESTABLISHMENT_IMAGE_SIZE);
    if (oversized) {
      event.target.value = "";
      setImageFiles([]);
      setPreviews([]);
      return;
    }

    const optimizedFiles = await optimizeImageUploads(files);
    setImageFiles(optimizedFiles);
    setPreviews(
      optimizedFiles.map((file, index) => ({
        key: `${file.name}-${file.lastModified}-${index}`,
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    );
  }

  function clearImages() {
    previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    setPreviews([]);
    setImageFiles([]);
    const input = document.getElementById("complexImages") as HTMLInputElement | null;
    if (input) input.value = "";
  }

  return (
    <form action={formAction} className="min-h-[70vh]">
      <input type="hidden" name="categoryId" value={categoryId} />

      <div className="sticky top-0 z-30 -mx-4 border-b border-border/70 bg-white/95 px-4 pb-4 pt-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/dashboard/establishments/new?category=accommodations"
              className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              Salir
            </Link>
            <span className="text-sm font-semibold text-foreground">
              Paso {step + 1} de {steps.length}
            </span>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 hidden grid-cols-6 gap-2 sm:grid">
            {steps.map((item, index) => (
              <span
                key={item.label}
                className={`text-center text-[11px] font-semibold ${index <= step ? "text-foreground" : "text-muted-foreground/60"}`}
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl py-8 sm:py-10">
        <div className="mb-8 flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
            <CurrentIcon className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-primary">Crear complejo</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {step === 0 && "Contanos sobre el complejo"}
              {step === 1 && "¿Dónde está ubicado?"}
              {step === 2 && "¿Qué ofrece el complejo?"}
              {step === 3 && "Mostrá el complejo"}
              {step === 4 && "¿Cómo pueden contactarte?"}
              {step === 5 && "Último paso"}
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
              {step === 0 && "Estos datos describen al complejo completo. Las cabañas, casas o departamentos se cargan después como unidades independientes."}
              {step === 1 && "La ubicación se comparte entre todas las unidades, así no tenés que repetirla."}
              {step === 2 && "Marcá únicamente servicios comunes del complejo. Cada unidad podrá tener sus propias características después."}
              {step === 3 && "Subí fotos generales: frente, parque, pileta, quincho y espacios compartidos. Las fotos de dormitorios y ambientes privados se cargan dentro de cada unidad."}
              {step === 4 && "Estos medios de contacto se mostrarán para el complejo."}
              {step === 5 && "Al continuar crearemos el complejo como borrador y te llevaremos a cargar la primera unidad."}
            </p>
          </div>
        </div>

        {state.error && (
          <div role="alert" className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            {state.error}
          </div>
        )}

        <section className={step === 0 ? "block" : "hidden"}>
          <div className="space-y-6 rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7">
            <div>
              <label htmlFor="name" className="text-sm font-semibold">Nombre del complejo *</label>
              <input id="name" name="name" minLength={3} maxLength={120} placeholder="Ejemplo: Complejo Las Dunas" className={inputClassName} />
            </div>
            <div>
              <label htmlFor="shortDescription" className="text-sm font-semibold">Descripción corta</label>
              <input id="shortDescription" name="shortDescription" maxLength={160} placeholder="Una frase breve para presentar el complejo." className={inputClassName} />
            </div>
            <div>
              <label htmlFor="description" className="text-sm font-semibold">Descripción completa</label>
              <textarea id="description" name="description" rows={7} maxLength={5000} placeholder="Contá cómo es el complejo, el entorno y qué lo hace especial." className={`${inputClassName} resize-y leading-6`} />
            </div>
            <div>
              <p className="text-sm font-semibold">Rubros *</p>
              <p className="mt-1 text-xs text-muted-foreground">Elegí entre 1 y 5.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {rubrics.map((rubric) => (
                  <label key={rubric.id} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border p-4 transition hover:border-primary/50">
                    <input type="checkbox" name="rubricIds" value={rubric.id} className="size-4" />
                    <span className="text-sm font-semibold">{rubric.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={step === 1 ? "block" : "hidden"}>
          <div className="space-y-6 rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="cityId" className="text-sm font-semibold">Ciudad *</label>
                <select id="cityId" name="cityId" defaultValue="" className={inputClassName}>
                  <option value="" disabled>Seleccioná una ciudad</option>
                  {cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="address" className="text-sm font-semibold">Dirección</label>
                <input id="address" name="address" maxLength={250} placeholder="Ejemplo: Calle 29 N.º 450" className={inputClassName} />
              </div>
            </div>
            <EstablishmentLocationPicker initialLatitude={null} initialLongitude={null} kind="accommodation" />
          </div>
        </section>

        <section className={step === 2 ? "block" : "hidden"}>
          <div className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7">
            <p className="text-sm font-semibold">Servicios comunes</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Pileta, parque, quincho, Wi-Fi u otros servicios que puedan usar varias unidades.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {amenities.map((amenity) => (
                <label key={amenity.id} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border p-4 transition hover:border-primary/50">
                  <input type="checkbox" name="amenityIds" value={amenity.id} className="size-4" />
                  <span className="text-sm font-semibold">{amenity.name}</span>
                </label>
              ))}
            </div>
          </div>
        </section>

        <section className={step === 3 ? "block" : "hidden"}>
          <div className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-bold">Fotos generales del complejo</h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">Podés seleccionar hasta 10 imágenes. La primera quedará como portada.</p>
              </div>
              {previews.length > 0 && (
                <button type="button" onClick={clearImages} className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
                  <X className="size-4" /> Limpiar
                </button>
              )}
            </div>

            <label htmlFor="complexImages" className="mt-6 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-border bg-muted/30 px-6 py-8 text-center transition hover:border-primary/60 hover:bg-secondary/40">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white shadow-sm">
                <ImagePlus className="size-6 text-primary" />
              </span>
              <span className="mt-4 font-bold">Seleccioná las fotos del complejo</span>
              <span className="mt-1 text-sm text-muted-foreground">JPG, PNG o WebP · hasta 15 MB originales · optimización automática</span>
              <span className="mt-4 rounded-xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background">Elegir fotos</span>
            </label>
            <input id="complexImages" type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={handleImagesChange} />

            {previews.length > 0 && (
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {previews.map((preview, index) => (
                  <div key={preview.key} className={`relative overflow-hidden rounded-2xl border bg-muted ${index === 0 ? "col-span-2 row-span-2 sm:col-span-2" : ""}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview.url} alt={preview.name} className={`w-full object-cover ${index === 0 ? "h-64 sm:h-72" : "h-32 sm:h-36"}`} />
                    {index === 0 && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold shadow-sm">Portada</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className={step === 4 ? "block" : "hidden"}>
          <div className="grid gap-6 rounded-3xl border border-border bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-7">
            <div>
              <label htmlFor="whatsapp" className="text-sm font-semibold">WhatsApp</label>
              <input id="whatsapp" name="whatsapp" type="tel" maxLength={25} placeholder="+54 9 341 123-4567" className={inputClassName} />
            </div>
            <div>
              <label htmlFor="instagramUrl" className="text-sm font-semibold">Instagram</label>
              <input id="instagramUrl" name="instagramUrl" maxLength={500} placeholder="@complejolasdunas" className={inputClassName} />
            </div>
          </div>
        </section>

        <section className={step === 5 ? "block" : "hidden"}>
          <div className="rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-8">
            <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
              <Check className="size-6" />
            </div>
            <h2 className="mt-5 text-2xl font-bold">El complejo queda separado de sus unidades</h2>
            <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">Al crear el borrador no se publica nada todavía. Las fotos de este paso pertenecen al complejo. A continuación vas a crear cada unidad con sus propias fotos, capacidad, precio y condiciones.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-muted/60 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Fotos del complejo</p>
                <p className="mt-1 font-semibold">{previews.length === 0 ? "Podés agregarlas después" : `${previews.length} ${previews.length === 1 ? "imagen seleccionada" : "imágenes seleccionadas"}`}</p>
              </div>
              <div className="rounded-2xl bg-muted/60 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Siguiente</p>
                <p className="mt-1 font-semibold">Crear la primera unidad</p>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-8 flex items-center justify-between gap-4 border-t border-border pt-6">
          <button type="button" onClick={previousStep} disabled={step === 0 || isPending || isUploadingImages} className="rounded-xl px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-secondary disabled:pointer-events-none disabled:opacity-0">Atrás</button>
          {step < steps.length - 1 ? (
            <button type="button" onClick={nextStep} className="inline-flex items-center gap-2 rounded-xl bg-foreground px-5 py-3 text-sm font-semibold text-background transition hover:opacity-90">Siguiente <ArrowRight className="size-4" /></button>
          ) : (
            <button type="submit" disabled={isPending || isUploadingImages} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60">
              {isPending ? "Creando complejo..." : isUploadingImages ? "Subiendo fotos..." : "Crear complejo y agregar unidades"}
              {!isPending && !isUploadingImages && <ArrowRight className="size-4" />}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
