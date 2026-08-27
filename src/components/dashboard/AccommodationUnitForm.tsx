"use client";

import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  Home,
  ImagePlus,
  PawPrint,
  Users,
  WalletCards,
  X,
} from "lucide-react";
import { ChangeEvent, useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Amenity } from "@/types/amenity";
import { MAX_ESTABLISHMENT_IMAGE_SIZE } from "@/constants/establishmentImages";
import { optimizeImageUploads } from "@/utils/optimizeImageUpload";

import {
  createAccommodationUnit,
  uploadAccommodationUnitImage,
  type AccommodationUnitActionState,
} from "@/actions/accommodationUnitActions";

const steps = [
  { label: "Unidad", icon: Home },
  { label: "Capacidad", icon: Users },
  { label: "Amenities", icon: Check },
  { label: "Precio", icon: WalletCards },
  { label: "Fotos", icon: ImagePlus },
  { label: "Revisar", icon: Check },
];

const inputClassName =
  "mt-2 w-full rounded-2xl border border-border bg-white px-4 py-3 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15";

type PreviewImage = { key: string; url: string; name: string };

export function AccommodationUnitForm({ establishmentId, amenities }: { establishmentId: string; amenities: Amenity[] }) {
  const router = useRouter();
  const initialState: AccommodationUnitActionState = { error: null, success: false, unitId: null };
  const [state, action, pending] = useActionState(createAccommodationUnit, initialState);
  const [step, setStep] = useState(0);
  const [previews, setPreviews] = useState<PreviewImage[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const uploadedUnitRef = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const progress = useMemo(() => ((step + 1) / steps.length) * 100, [step]);
  const CurrentIcon = steps[step].icon;

  useEffect(() => {
    const unitId = state.unitId;
    if (!state.success || !unitId || uploadedUnitRef.current === unitId) return;
    uploadedUnitRef.current = unitId;

    let cancelled = false;
    async function finishUnit() {
      setIsUploadingImages(true);
      let uploaded = 0;
      for (const image of imageFiles) {
        const data = new FormData();
        data.set("establishmentId", establishmentId);
        if (unitId) {
          data.set("unitId", unitId);
        }
        data.set("image", image);
        const result = await uploadAccommodationUnitImage(data);
        if (result.error) break;
        uploaded += 1;
      }
      if (cancelled) return;
      if (imageFiles.length > 0 && uploaded < imageFiles.length) {
        setUploadNote(`La unidad se creó. Se subieron ${uploaded} de ${imageFiles.length} fotos; podés completar las demás después.`);
      } else {
        setUploadNote(imageFiles.length > 0 ? "Unidad y fotos agregadas correctamente." : "Unidad agregada correctamente.");
      }
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
      setPreviews([]);
      setImageFiles([]);
      setStep(0);
      setIsUploadingImages(false);
      formRef.current?.reset();
      router.refresh();
    }
    void finishUnit();
    return () => { cancelled = true; };
  }, [state.success, state.unitId, imageFiles, establishmentId, previews, router]);

  useEffect(() => {
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview.url));
  }, [previews]);

  async function handleImagesChange(event: ChangeEvent<HTMLInputElement>) {
    previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    const files = Array.from(event.target.files ?? []).slice(0, 8);

    const oversized = files.find((file) => file.size > MAX_ESTABLISHMENT_IMAGE_SIZE);
    if (oversized) {
      setUploadNote(`${oversized.name}: la imagen original no puede superar los 15 MB.`);
      event.target.value = "";
      setImageFiles([]);
      setPreviews([]);
      return;
    }

    const optimizedFiles = await optimizeImageUploads(files);
    setImageFiles(optimizedFiles);
    setPreviews(optimizedFiles.map((file, index) => ({
      key: `${file.name}-${file.lastModified}-${index}`,
      name: file.name,
      url: URL.createObjectURL(file),
    })));
    setUploadNote(files.some((file, index) => optimizedFiles[index]?.size < file.size)
      ? "Las fotos se optimizaron automáticamente para cargar más rápido."
      : null);
  }

  function clearImages() {
    previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    setPreviews([]);
    setImageFiles([]);
    const input = document.getElementById("unitImages") as HTMLInputElement | null;
    if (input) input.value = "";
  }

  return (
    <form ref={formRef} action={action} className="overflow-hidden rounded-3xl border bg-white shadow-sm">
      <input type="hidden" name="establishmentId" value={establishmentId} />

      <div className="border-b bg-muted/20 px-5 py-5 sm:px-7">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-secondary text-primary">
              <CurrentIcon className="size-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Nueva unidad</p>
              <h2 className="mt-0.5 text-lg font-bold">{steps[step].label}</h2>
            </div>
          </div>
          <span className="text-xs font-semibold text-muted-foreground">{step + 1}/{steps.length}</span>
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-2 hidden grid-cols-6 gap-2 sm:grid">
          {steps.map((item, index) => (
            <span key={item.label} className={`text-center text-[10px] font-semibold ${index <= step ? "text-foreground" : "text-muted-foreground/50"}`}>{item.label}</span>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-7">
        {state.error && <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">{state.error}</div>}
        {uploadNote && <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">{uploadNote}</div>}

        <section className={step === 0 ? "space-y-5" : "hidden"}>
          <div>
            <label htmlFor="unitName" className="text-sm font-semibold">Nombre de la unidad *</label>
            <input id="unitName" name="name" required maxLength={120} placeholder="Ejemplo: Cabaña Arena" className={inputClassName} />
          </div>
          <div>
            <label htmlFor="unitType" className="text-sm font-semibold">Tipo de unidad *</label>
            <select id="unitType" name="unitType" defaultValue="cabin" className={inputClassName}>
              <option value="cabin">Cabaña</option>
              <option value="apartment">Departamento</option>
              <option value="house">Casa</option>
              <option value="room">Habitación</option>
              <option value="other">Otra unidad</option>
            </select>
          </div>
          <div>
            <label htmlFor="unitDescription" className="text-sm font-semibold">Descripción</label>
            <textarea id="unitDescription" name="description" rows={5} maxLength={1000} placeholder="Contá cómo es esta unidad, sus ambientes, distribución y detalles destacados." className={`${inputClassName} resize-y leading-6`} />
          </div>
        </section>

        <section className={step === 1 ? "space-y-6" : "hidden"}>
          <div>
            <h3 className="font-bold">¿Para cuántas personas está preparada?</h3>
            <p className="mt-1 text-sm text-muted-foreground">Estos datos son propios de esta unidad.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="text-sm font-semibold">Huéspedes *</label><input name="capacity" type="number" min="1" step="1" required placeholder="4" className={inputClassName} /></div>
            <div><label className="text-sm font-semibold">Dormitorios *</label><input name="bedrooms" type="number" min="0" step="1" required placeholder="2" className={inputClassName} /></div>
            <div><label className="text-sm font-semibold">Baños *</label><input name="bathrooms" type="number" min="0" step="1" required placeholder="1" className={inputClassName} /></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition hover:border-primary/50"><input type="checkbox" name="hasGarage" className="size-4" /><span className="text-sm font-semibold">Tiene cochera</span></label>
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition hover:border-primary/50"><input type="checkbox" name="allowsPets" className="size-4" /><PawPrint className="size-4 text-muted-foreground" /><span className="text-sm font-semibold">Acepta mascotas</span></label>
          </div>
        </section>

        <section className={step === 2 ? "space-y-5" : "hidden"}>
          <div>
            <h3 className="font-bold">Amenities propios de esta unidad</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">Marcá únicamente lo que pertenece a esta unidad. Los servicios comunes del complejo se muestran por separado.</p>
          </div>
          {amenities.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {amenities.map((amenity) => (
                <label key={amenity.id} className="flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition hover:border-primary/50 hover:bg-secondary/30">
                  <input type="checkbox" name="amenityIds" value={amenity.id} className="size-4" />
                  <span className="text-sm font-semibold">{amenity.name}</span>
                </label>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">No hay amenities activos para seleccionar.</p>
          )}
        </section>

        <section className={step === 3 ? "space-y-6" : "hidden"}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="text-sm font-semibold">Precio por noche</label><input name="pricePerNight" type="number" min="0" step="0.01" placeholder="85000" className={inputClassName} /><p className="mt-2 text-xs text-muted-foreground">Dejalo vacío si preferís mostrar “Consultar”.</p></div>
            <div><label className="text-sm font-semibold">Estadía mínima *</label><input name="minimumNights" type="number" min="1" step="1" defaultValue="1" required className={inputClassName} /><p className="mt-2 text-xs text-muted-foreground">Cantidad mínima de noches.</p></div>
          </div>
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4">
            <div><p className="text-sm font-semibold">Disponible para consultas</p><p className="mt-1 text-xs text-muted-foreground">Podés desactivarla temporalmente sin eliminarla.</p></div>
            <input type="checkbox" name="isAvailable" defaultChecked className="size-5" />
          </label>
        </section>

        <section className={step === 4 ? "space-y-5" : "hidden"}>
          <div>
            <div className="flex items-start justify-between gap-4">
              <div><h3 className="font-bold">Fotos de esta unidad</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">Mostrá especialmente dónde van a dormir: dormitorios, camas, baño, cocina y ambientes privados.</p></div>
              {previews.length > 0 && <button type="button" onClick={clearImages} className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"><X className="size-4" /> Limpiar</button>}
            </div>
            <label htmlFor="unitImages" className="mt-5 flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed bg-muted/20 px-5 py-7 text-center transition hover:border-primary/60 hover:bg-secondary/40">
              <ImagePlus className="size-8 text-primary" />
              <span className="mt-3 font-bold">Agregar fotos de la unidad</span>
              <span className="mt-1 text-xs text-muted-foreground">Hasta 8 imágenes · JPG, PNG o WebP · hasta 15 MB originales · se optimizan automáticamente</span>
            </label>
            <input id="unitImages" type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={handleImagesChange} />
          </div>

          {previews.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {previews.map((preview, index) => (
                <div key={preview.key} className={`relative overflow-hidden rounded-2xl border bg-muted ${index === 0 ? "col-span-2 row-span-2" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview.url} alt={preview.name} className={`w-full object-cover ${index === 0 ? "h-56" : "h-28"}`} />
                  {index === 0 && <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold shadow-sm">Portada de la unidad</span>}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">Podés crear la unidad sin fotos y agregarlas después, pero recomendamos al menos una foto del dormitorio.</div>
          )}
        </section>

        <section className={step === 5 ? "space-y-5" : "hidden"}>
          <div className="rounded-3xl bg-muted/40 p-5">
            <div className="flex size-11 items-center justify-center rounded-full bg-white text-primary shadow-sm"><Check className="size-5" /></div>
            <h3 className="mt-4 text-xl font-bold">Lista para agregar al complejo</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">La unidad tendrá su propia información y su propia galería. Después vas a poder cargar otra unidad sin repetir los datos generales del complejo.</p>
            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold"><BedDouble className="size-4 text-primary" /> {previews.length === 0 ? "Sin fotos por ahora" : `${previews.length} ${previews.length === 1 ? "foto seleccionada" : "fotos seleccionadas"}`}</div>
          </div>
        </section>
      </div>

      <div className="flex items-center justify-between gap-3 border-t px-5 py-4 sm:px-7">
        <button type="button" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0 || pending || isUploadingImages} className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold disabled:pointer-events-none disabled:opacity-0"><ArrowLeft className="size-4" /> Atrás</button>
        {step < steps.length - 1 ? (
          <button type="button" onClick={() => setStep((current) => Math.min(steps.length - 1, current + 1))} className="inline-flex items-center gap-2 rounded-xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background">Siguiente <ArrowRight className="size-4" /></button>
        ) : (
          <button disabled={pending || isUploadingImages} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">{pending ? "Guardando..." : isUploadingImages ? "Subiendo fotos..." : "Agregar unidad"} {!pending && !isUploadingImages && <Check className="size-4" />}</button>
        )}
      </div>
    </form>
  );
}
