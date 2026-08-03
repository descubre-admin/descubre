"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Eye,
  FileText,
  PauseCircle,
  Save,
  Send,
  Sparkles,
  Star,
  Tag,
} from "lucide-react";
import { useFormStatus } from "react-dom";
import { PromotionImageField } from "@/components/promotions/PromotionImageField";
import type { PromotionActionState } from "@/actions/promotionActions";
import type { Promotion, PromotionStatus } from "@/types/promotion";
import { formatCurrency } from "@/utils/formatCurrency";

type PromotionFormProps = {
  action: (
    previousState: PromotionActionState,
    formData: FormData,
  ) => Promise<PromotionActionState>;
  establishmentId: string;
  promotion?: Promotion;
};

type PublicationMode = "draft" | "active" | "scheduled" | "paused";

const initialActionState: PromotionActionState = {
  success: false,
  message: null,
  error: null,
};

const publicationOptions: Array<{
  value: Exclude<PublicationMode, "paused">;
  title: string;
  description: string;
  icon: typeof FileText;
}> = [
  {
    value: "draft",
    title: "Guardar como borrador",
    description: "No será visible hasta que decidas publicarla.",
    icon: FileText,
  },
  {
    value: "active",
    title: "Publicar ahora",
    description: "Quedará visible al guardar, siempre que siga vigente.",
    icon: Send,
  },
  {
    value: "scheduled",
    title: "Programar publicación",
    description: "Se mostrará automáticamente en la fecha de inicio.",
    icon: CalendarClock,
  },
];

function SubmitButton({
  isEditing,
  publicationMode,
}: {
  isEditing: boolean;
  publicationMode: PublicationMode;
}) {
  const { pending } = useFormStatus();
  const label = isEditing
    ? "Guardar cambios"
    : publicationMode === "active"
      ? "Publicar promoción"
      : publicationMode === "scheduled"
        ? "Programar promoción"
        : "Guardar borrador";

  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0D2B45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173C59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
    >
      <Save className="size-4" aria-hidden="true" />
      {pending ? "Guardando…" : label}
    </button>
  );
}

function formatDateTimeLocal(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

function parseArgentinaLocalDate(value: string): Date | null {
  if (!value) return null;
  const date = new Date(`${value}:00-03:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatPreviewDate(value: string): string | null {
  const date = parseArgentinaLocalDate(value);
  if (!date) return null;

  return new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getInitialPublicationMode(status?: PromotionStatus): PublicationMode {
  if (status === "active" || status === "scheduled" || status === "paused") {
    return status;
  }
  return "draft";
}

export function PromotionForm({
  action,
  establishmentId,
  promotion,
}: PromotionFormProps) {
  const isEditing = Boolean(promotion);
  const initialMode = getInitialPublicationMode(promotion?.status);

  const [state, formAction] = useActionState(action, initialActionState);
  const [title, setTitle] = useState(promotion?.title ?? "");
  const [shortDescription, setShortDescription] = useState(
    promotion?.shortDescription ?? "",
  );
  const [description, setDescription] = useState(promotion?.description ?? "");
  const [termsAndConditions, setTermsAndConditions] = useState(
    promotion?.termsAndConditions ?? "",
  );
  const [originalPrice, setOriginalPrice] = useState(
    promotion?.originalPrice?.toString() ?? "",
  );
  const [promotionalPrice, setPromotionalPrice] = useState(
    promotion?.promotionalPrice?.toString() ?? "",
  );
  const [currencyCode, setCurrencyCode] = useState(
    promotion?.currencyCode ?? "ARS",
  );
  const [startsAt, setStartsAt] = useState(formatDateTimeLocal(promotion?.startsAt));
  const [endsAt, setEndsAt] = useState(formatDateTimeLocal(promotion?.endsAt));
  const [publicationMode, setPublicationMode] =
    useState<PublicationMode>(initialMode);
  const [isFeatured, setIsFeatured] = useState(promotion?.isFeatured ?? false);

  const previewStart = formatPreviewDate(startsAt);
  const previewEnd = formatPreviewDate(endsAt);
  const originalPriceNumber = Number(originalPrice);
  const promotionalPriceNumber = Number(promotionalPrice);
  const discountPercentage = useMemo(() => {
    if (
      !originalPrice ||
      !promotionalPrice ||
      !Number.isFinite(originalPriceNumber) ||
      !Number.isFinite(promotionalPriceNumber) ||
      originalPriceNumber <= 0 ||
      promotionalPriceNumber > originalPriceNumber
    ) {
      return null;
    }

    return Math.round(
      ((originalPriceNumber - promotionalPriceNumber) / originalPriceNumber) * 100,
    );
  }, [originalPrice, promotionalPrice, originalPriceNumber, promotionalPriceNumber]);

  const selectedStatus: PromotionStatus = publicationMode;
  const showPausedOption = isEditing && initialMode === "paused";

  return (
    <form action={formAction} className="space-y-8" noValidate={false}>
      <input type="hidden" name="establishmentId" value={establishmentId} />
      <input type="hidden" name="status" value={selectedStatus} />
      {promotion && (
        <>
          <input type="hidden" name="promotionId" value={promotion.id} />
          <input type="hidden" name="expectedUpdatedAt" value={promotion.updatedAt} />
        </>
      )}

      {state.error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">No pudimos guardar la promoción</p>
            <p className="mt-1 leading-6">{state.error}</p>
          </div>
        </div>
      )}

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
        <div className="space-y-8">
          <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              eyebrow="Información principal"
              title="Contá el beneficio con claridad"
              description="El visitante debería entender la oferta en pocos segundos."
            />

            <div className="mt-6 grid gap-6">
              <Field label="Título" htmlFor="title" required>
                <input
                  id="title"
                  name="title"
                  type="text"
                  required
                  maxLength={120}
                  autoFocus={!isEditing}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Ejemplo: Quedate 5 noches y pagá 4"
                  className={inputClassName}
                />
                <FieldHelp text="Usá un título corto, concreto y centrado en el beneficio." count={`${title.length}/120`} />
              </Field>

              <Field label="Resumen" htmlFor="shortDescription">
                <textarea
                  id="shortDescription"
                  name="shortDescription"
                  rows={3}
                  maxLength={240}
                  value={shortDescription}
                  onChange={(event) => setShortDescription(event.target.value)}
                  placeholder="Ejemplo: Una noche sin cargo en reservas de cinco noches consecutivas."
                  className={textareaClassName}
                />
                <FieldHelp text="Aparece como explicación principal en la tarjeta pública." count={`${shortDescription.length}/240`} />
              </Field>
              <PromotionImageField />

              <Field label="Detalles de la promoción" htmlFor="description">
                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  maxLength={3000}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Explicá qué incluye el beneficio y cómo solicitarlo."
                  className={textareaClassName}
                />
                <FieldHelp text="Podés usar saltos de línea para facilitar la lectura." count={`${description.length}/3000`} />
              </Field>

              <Field label="Condiciones" htmlFor="termsAndConditions">
                <textarea
                  id="termsAndConditions"
                  name="termsAndConditions"
                  rows={4}
                  maxLength={2000}
                  value={termsAndConditions}
                  onChange={(event) => setTermsAndConditions(event.target.value)}
                  placeholder="Ejemplo: Sujeto a disponibilidad. No acumulable con otras promociones."
                  className={textareaClassName}
                />
                <FieldHelp text="Separá las restricciones del texto comercial para evitar confusiones." count={`${termsAndConditions.length}/2000`} />
              </Field>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              eyebrow="Beneficio"
              title="Mostrá el ahorro de forma transparente"
              description="Los precios son opcionales. Podés publicar beneficios que no tengan un valor fijo."
            />

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <Field label="Precio habitual" htmlFor="originalPrice">
                <input
                  id="originalPrice"
                  name="originalPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={originalPrice}
                  onChange={(event) => setOriginalPrice(event.target.value)}
                  placeholder="100000"
                  className={inputClassName}
                />
              </Field>

              <Field label="Precio promocional" htmlFor="promotionalPrice">
                <input
                  id="promotionalPrice"
                  name="promotionalPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={promotionalPrice}
                  onChange={(event) => setPromotionalPrice(event.target.value)}
                  placeholder="75000"
                  className={inputClassName}
                />
              </Field>

              <Field label="Moneda" htmlFor="currencyCode">
                <select
                  id="currencyCode"
                  name="currencyCode"
                  value={currencyCode}
                  onChange={(event) => setCurrencyCode(event.target.value)}
                  className={inputClassName}
                >
                  <option value="ARS">Pesos argentinos (ARS)</option>
                  <option value="USD">Dólares estadounidenses (USD)</option>
                </select>
              </Field>

              <div className="flex items-end">
                <div className="w-full rounded-xl bg-secondary/60 px-4 py-3 text-sm text-primary">
                  {discountPercentage !== null ? (
                    <p className="font-semibold">El visitante verá un ahorro del {discountPercentage}%.</p>
                  ) : (
                    <p>Completá ambos precios para mostrar el porcentaje de ahorro.</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              eyebrow="Vigencia"
              title="Indicá cuándo se puede aprovechar"
              description="La promoción dejará de mostrarse automáticamente cuando finalice."
            />

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <Field
                label={publicationMode === "scheduled" ? "Publicar el" : "Inicio de vigencia"}
                htmlFor="startsAt"
                required={publicationMode === "scheduled"}
              >
                <input
                  id="startsAt"
                  name="startsAt"
                  type="datetime-local"
                  required={publicationMode === "scheduled"}
                  value={startsAt}
                  onChange={(event) => setStartsAt(event.target.value)}
                  className={inputClassName}
                />
              </Field>

              <Field label="Finalización" htmlFor="endsAt">
                <input
                  id="endsAt"
                  name="endsAt"
                  type="datetime-local"
                  value={endsAt}
                  onChange={(event) => setEndsAt(event.target.value)}
                  className={inputClassName}
                />
              </Field>
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-xl bg-background px-4 py-3 text-sm leading-6 text-muted-foreground">
              <CalendarClock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <p>Las fechas y horas se interpretan según el horario de Argentina.</p>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              eyebrow="Publicación"
              title="Elegí qué querés hacer al guardar"
              description="Podés cambiar esta decisión más adelante desde el establecimiento."
            />

            <div className="mt-6 grid gap-3">
              {publicationOptions.map((option) => {
                const Icon = option.icon;
                const selected = publicationMode === option.value;

                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition ${
                      selected
                        ? "border-primary bg-secondary/60 ring-2 ring-primary/10"
                        : "border-border bg-white hover:border-primary/30"
                    }`}
                  >
                    <input
                      type="radio"
                      className="sr-only"
                      checked={selected}
                      onChange={() => setPublicationMode(option.value)}
                    />
                    <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${selected ? "bg-primary text-white" : "bg-background text-primary"}`}>
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-foreground">{option.title}</span>
                      <span className="mt-1 block text-sm leading-6 text-muted-foreground">{option.description}</span>
                    </span>
                  </label>
                );
              })}

              {showPausedOption && (
                <label className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition ${publicationMode === "paused" ? "border-amber-300 bg-amber-50" : "border-border hover:border-amber-200"}`}>
                  <input
                    type="radio"
                    className="sr-only"
                    checked={publicationMode === "paused"}
                    onChange={() => setPublicationMode("paused")}
                  />
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                    <PauseCircle className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-foreground">Mantener pausada</span>
                    <span className="mt-1 block text-sm leading-6 text-muted-foreground">Guardá los cambios sin volver a mostrarla.</span>
                  </span>
                </label>
              )}
            </div>

            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-background/50 p-4">
              <input
                type="checkbox"
                name="isFeatured"
                value="true"
                checked={isFeatured}
                onChange={(event) => setIsFeatured(event.target.checked)}
                className="mt-1 size-4 rounded border-border text-primary focus:ring-primary"
              />
              <span>
                <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <Star className="size-4 text-amber-500" aria-hidden="true" />
                  Destacar esta promoción
                </span>
                <span className="mt-1 block text-sm leading-6 text-muted-foreground">Aparecerá primero y tendrá mayor jerarquía visual.</span>
              </span>
            </label>
          </section>
        </div>

        <aside className="xl:sticky xl:top-6">
          <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Eye className="size-4" aria-hidden="true" />
              Vista previa
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">Así se verá aproximadamente en la página pública.</p>

            <article className={`mt-5 overflow-hidden rounded-2xl border ${isFeatured ? "border-primary/30 ring-2 ring-primary/10" : "border-border"}`}>
              {isFeatured && (
                <div className="flex items-center gap-2 bg-[#0D2B45] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white">
                  <Star className="size-3.5" aria-hidden="true" />
                  Promoción destacada
                </div>
              )}
              <div className="p-5">
                {!isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                    <Tag className="size-3" aria-hidden="true" />
                    Promoción
                  </span>
                )}
                <h3 className="mt-3 break-words text-xl font-bold text-foreground">{title.trim() || "Título de la promoción"}</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">{shortDescription.trim() || "El resumen aparecerá en este lugar."}</p>

                {(originalPrice || promotionalPrice) && (
                  <div className="mt-5 rounded-xl bg-[#0D2B45] p-4 text-white">
                    {originalPrice && Number.isFinite(originalPriceNumber) && (
                      <p className="text-sm text-white/65 line-through">{formatCurrency(originalPriceNumber, currencyCode)}</p>
                    )}
                    {promotionalPrice && Number.isFinite(promotionalPriceNumber) && (
                      <p className="mt-1 text-2xl font-bold">{formatCurrency(promotionalPriceNumber, currencyCode)}</p>
                    )}
                    {discountPercentage !== null && (
                      <p className="mt-1 text-xs font-semibold text-white/80">Ahorrás {discountPercentage}%</p>
                    )}
                  </div>
                )}

                {(previewStart || previewEnd) && (
                  <p className="mt-4 text-xs leading-5 text-muted-foreground">
                    {previewStart && previewEnd
                      ? `Válida del ${previewStart} al ${previewEnd}`
                      : previewStart
                        ? `Disponible desde el ${previewStart}`
                        : `Disponible hasta el ${previewEnd}`}
                  </p>
                )}
              </div>
            </article>

            <div className="mt-5 flex items-start gap-3 rounded-xl bg-secondary/50 p-4 text-sm leading-6 text-primary">
              <Sparkles className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <p>Revisá especialmente el título, el beneficio y las fechas antes de guardar.</p>
            </div>
          </div>
        </aside>
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-col-reverse gap-3 border-t border-border bg-background/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:flex-row sm:items-center sm:justify-end sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
        <Link
          href={`/dashboard/establishments/${establishmentId}`}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-border bg-white px-5 text-sm font-semibold text-foreground transition hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:w-auto"
        >
          Cancelar
        </Link>
        <SubmitButton isEditing={isEditing} publicationMode={publicationMode} />
      </div>
    </form>
  );
}

const inputClassName =
  "mt-2 min-h-12 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-muted";
const textareaClassName =
  "mt-2 w-full resize-y rounded-xl border border-border bg-white px-3 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15";

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>
      <h2 className="mt-2 text-xl font-bold text-foreground">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  required = false,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-sm font-semibold text-foreground">
        {label}
        {required && <span className="ml-1 text-red-600" aria-hidden="true">*</span>}
      </label>
      {children}
    </div>
  );
}

function FieldHelp({ text, count }: { text: string; count: string }) {
  return (
    <div className="mt-2 flex justify-between gap-4 text-xs text-muted-foreground">
      <span>{text}</span>
      <span className="shrink-0" aria-live="polite">{count}</span>
    </div>
  );
}
