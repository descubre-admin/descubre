"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CalendarClock,
  CircleAlert,
  Eye,
  FileText,
  PauseCircle,
  Save,
  Send,
  Sparkles,
  Star,
} from "lucide-react";
import { PromotionImageField } from "@/components/promotions/PromotionImageField";
import { ScheduleFields } from "@/components/promotions/ScheduleFields";
import { PromotionPreview } from "@/components/promotions/PromotionPreview";
import { maxPromotionsPerMenu } from "@/lib/menuPromotions";
import type { PromotionActionState } from "@/actions/promotionActions";
import type { Promotion, PromotionStatus } from "@/types/promotion";

type PromotionFormProps = {
  action: (
    previousState: PromotionActionState,
    formData: FormData,
  ) => Promise<PromotionActionState>;
  establishmentId: string;
  establishment: PromotionFormEstablishment;
  initialImageUrl?: string | null;
  promotion?: Promotion;
  /** Cartas del menú QR con contenido. */
  menus?: { id: string; name: string }[];
  initialMenuIds?: string[];
};

type PromotionFormEstablishment = {
  name: string;
  address: string | null;
  categoryName: string;
  categorySlug: string;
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
  pending,
}: {
  isEditing: boolean;
  pending: boolean;
  publicationMode: PublicationMode;
}) {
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


function getInitialPublicationMode(status?: PromotionStatus): PublicationMode {
  if (status === "active" || status === "scheduled" || status === "paused") {
    return status;
  }
  return "draft";
}

export function PromotionForm({
  action,
  establishmentId,
  establishment,
  initialImageUrl = null,
  promotion,
  menus = [],
  initialMenuIds,
}: PromotionFormProps) {
  const isEditing = Boolean(promotion);
  const initialMode = getInitialPublicationMode(promotion?.status);

  const [state, setState] = useState(initialActionState);
  const [saving, setSaving] = useState(false);

  // Con useActionState la pantalla a veces quedaba en «Guardando…» con la promoción ya guardada.
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      const result = await action(initialActionState, form);
      if (result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }
      setState(result);
      if (result.error) window.scrollTo({ top: 0 });
    } catch {
      setState({ ...initialActionState, error: "No pudimos confirmar si se guardó. Revisá tus promociones antes de volver a intentar." });
      window.scrollTo({ top: 0 });
    }
    setSaving(false);
  }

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
  const [menuIds, setMenuIds] = useState(promotion?.menuIds ?? initialMenuIds ?? []);
  const inMenu = menus.some(({ id }) => menuIds.includes(id));
  const [isFeatured, setIsFeatured] = useState(promotion?.isFeatured ?? false);
  const [
    previewImageUrl,
    setPreviewImageUrl,
  ] = useState<string | null>(
    initialImageUrl,
  );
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

  const isGastronomy =
    establishment.categorySlug ===
    "gastronomy";

  const isAccommodation =
    establishment.categorySlug ===
    "accommodations";

  const isBusiness =
    establishment.categorySlug ===
    "businesses";

  const isService =
    establishment.categorySlug ===
    "services";

  const formCopy = isGastronomy
  ? {
      titleLabel: "Nombre del plato o menú",
      titlePlaceholder:
        "Ejemplo: Milanesa napolitana con papas",
      titleHelp:
        "Usá el nombre del plato, menú o beneficio gastronómico.",

      summaryLabel: "¿Qué incluye?",
      summaryPlaceholder:
        "Ejemplo: Incluye papas fritas, bebida y postre.",
      summaryHelp:
        "Este texto aparecerá directamente en la tarjeta.",

      descriptionLabel:
        "Detalles del menú o promoción",
      descriptionPlaceholder:
        "Contá qué incluye, qué días está disponible y cómo solicitarlo.",

      originalPriceLabel:
        "Precio habitual",
      promotionalPriceLabel:
        "Precio del menú o promocional",
    }
  : isAccommodation
    ? {
        titleLabel:
          "Nombre del beneficio o estadía",
        titlePlaceholder:
          "Ejemplo: Quedate 5 noches y pagá 4",
        titleHelp:
          "Resumí el beneficio principal para el huésped.",

        summaryLabel:
          "¿Qué incluye la estadía?",
        summaryPlaceholder:
          "Ejemplo: Una noche sin cargo, desayuno y cochera.",
        summaryHelp:
          "Este texto aparecerá directamente en la tarjeta.",

        descriptionLabel:
          "Detalles de la promoción",
        descriptionPlaceholder:
          "Explicá condiciones, fechas, capacidad y cómo reservar.",

        originalPriceLabel:
          "Tarifa habitual",
        promotionalPriceLabel:
          "Tarifa promocional",
      }
    : isService
      ? {
          titleLabel: "Beneficio o promoción del servicio",
          titlePlaceholder: "Ejemplo: 20% de descuento en la primera visita",
          titleHelp: "Explicá de forma simple cuál es el beneficio que ofrecés.",

          summaryLabel: "Descripción breve",
          summaryPlaceholder: "Ejemplo: Descuento válido durante agosto en Reta.",
          summaryHelp: "Este texto aparecerá directamente en la tarjeta.",

          descriptionLabel: "Detalles de la promoción",
          descriptionPlaceholder: "Contá qué incluye, condiciones, zona de atención y cómo solicitarlo.",

          originalPriceLabel: "Precio habitual",
          promotionalPriceLabel: "Precio promocional",
        }
      : {
        titleLabel:
          "Producto o servicio en promoción",
        titlePlaceholder:
          "Ejemplo: 30% de descuento en zapatillas",
        titleHelp:
          "Indicá claramente qué producto, servicio o beneficio ofrecés.",

        summaryLabel:
          "Descripción breve",
        summaryPlaceholder:
          "Ejemplo: Modelos seleccionados hasta agotar stock.",
        summaryHelp:
          "Este texto aparecerá directamente en la tarjeta.",

        descriptionLabel:
          "Detalles de la promoción",
        descriptionPlaceholder:
          "Explicá qué productos incluye, condiciones y cómo comprar.",

        originalPriceLabel:
          "Precio habitual",
        promotionalPriceLabel:
          "Precio promocional",
      };
  return (
    <form onSubmit={submit} className="space-y-8" noValidate={false}>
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
              title={
                isGastronomy
                  ? "Presentá tu plato o menú"
                  : isAccommodation
                    ? "Presentá tu estadía"
                    : isBusiness
                      ? "Presentá tu promoción"
                      : isService
                        ? "Presentá el beneficio de tu servicio"
                        : "Contá el beneficio con claridad"
              }
              description={
                isGastronomy
                  ? "Mostrá rápidamente qué va a comer el cliente."
                  : isAccommodation
                    ? "Explicá por qué vale la pena reservar."
                    : isBusiness
                      ? "Contá el beneficio de forma clara."
                      : "El visitante debería entender la oferta en pocos segundos."
              }
            />

            <div className="mt-6 grid gap-6">
              <Field
                label={formCopy.titleLabel}
                htmlFor="title"
                required
              >
                <input
                  id="title"
                  name="title"
                  type="text"
                  required
                  maxLength={120}
                  autoFocus={!isEditing}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder={formCopy.titlePlaceholder}
                  className={inputClassName}
                />
                <FieldHelp
                  text={formCopy.titleHelp}
                  count={`${title.length}/120`}
                />
              </Field>

              <Field
                label={formCopy.summaryLabel}
                htmlFor="shortDescription"
              >
                <textarea
                  id="shortDescription"
                  name="shortDescription"
                  rows={3}
                  maxLength={240}
                  value={shortDescription}
                  onChange={(event) => setShortDescription(event.target.value)}
                  placeholder={formCopy.summaryPlaceholder}
                  className={textareaClassName}
                />
                <FieldHelp
                  text={formCopy.summaryHelp}
                  count={`${shortDescription.length}/240`}
                />
              </Field>
              <PromotionImageField
                initialPreviewUrl={initialImageUrl}
                onPreviewChange={setPreviewImageUrl}
              />

              <Field
                label={formCopy.descriptionLabel}
                htmlFor="description"
              >
                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  maxLength={3000}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder={formCopy.descriptionPlaceholder}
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

          {menus.length > 0 && (
            <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
              <SectionHeading
                eyebrow="Menú QR"
                title="¿La mostramos arriba de tu carta?"
                description={`La ven quienes escanean tu QR. Necesita un precio promocional. Cada carta muestra hasta ${maxPromotionsPerMenu}: primero las destacadas y las que terminan antes.`}
              />
              <input type="hidden" name="menuSelection" value="1" />
              <fieldset className="mt-5 grid gap-3">
                <legend className="sr-only">Cartas en las que se muestra</legend>
                {menus.map((menu) => (
                  <label key={menu.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-foreground">
                    <input
                      type="checkbox"
                      name="menuIds"
                      value={menu.id}
                      checked={menuIds.includes(menu.id)}
                      onChange={(event) => setMenuIds((current) => event.target.checked
                        ? [...current, menu.id]
                        : current.filter((id) => id !== menu.id))}
                      className="size-5 rounded border-border text-primary focus:ring-primary"
                    />
                    {menus.length > 1 ? `Carta ${menu.name}` : "Mostrar en mi menú QR"}
                  </label>
                ))}
              </fieldset>
            </section>
          )}

          <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              eyebrow="Beneficio"
              title="Mostrá el ahorro de forma transparente"
              description="Los precios son opcionales. Podés publicar beneficios que no tengan un valor fijo."
            />

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <Field
                label={formCopy.originalPriceLabel}
                htmlFor="originalPrice"
              >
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

              <Field
                label={formCopy.promotionalPriceLabel}
                htmlFor="promotionalPrice"
                required={inMenu}
              >
                <input
                  id="promotionalPrice"
                  name="promotionalPrice"
                  type="number"
                  required={inMenu}
                  min={inMenu ? "0.01" : "0"}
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
              {publicationMode === "scheduled" ? (
                <Field
                  label="Publicar el"
                  htmlFor="startsAt"
                  required
                >
                  <input
                    id="startsAt"
                    name="startsAt"
                    type="datetime-local"
                    required
                    value={startsAt}
                    onChange={(event) => setStartsAt(event.target.value)}
                    className={inputClassName}
                  />
                </Field>
              ) : (
                <input type="hidden" name="startsAt" value="" />
              )}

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

            <details className="mt-5 rounded-xl border border-border p-4" open={Boolean(promotion?.weekdays.length || promotion?.dailyFrom)}>
              <summary className="cursor-pointer text-sm font-semibold text-foreground">Solo algunos días u horarios</summary>
              <div className="mt-4"><ScheduleFields initial={promotion} /></div>
            </details>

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
                      onChange={() => {
                        setPublicationMode(option.value);
                        if (option.value !== "scheduled") {
                          setStartsAt("");
                        }
                      }}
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

            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Así se verá la promoción en la página pública.
            </p>

            <div className="mt-5">
              <PromotionPreview
                establishment={{
                  id: establishmentId,
                  name: establishment.name,
                  address: establishment.address,
                  categoryName: establishment.categoryName,
                  categorySlug: establishment.categorySlug,
                }}
                title={title}
                shortDescription={shortDescription}
                description={description}
                originalPrice={originalPrice}
                promotionalPrice={promotionalPrice}
                currencyCode={currencyCode}
                startsAt={startsAt}
                endsAt={endsAt}
                status={selectedStatus}
                isFeatured={isFeatured}
                imageUrl={previewImageUrl}
              />
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-xl bg-secondary/50 p-4 text-sm leading-6 text-primary">
              <Sparkles className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <p>
                Revisá especialmente el título, el beneficio y las fechas antes de guardar.
              </p>
            </div>
          </div>
        </aside>
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-col-reverse gap-3 border-t border-border bg-background/95 px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-0 sm:flex-row sm:items-center sm:justify-end sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
        <Link
          href={`/dashboard/establishments/${establishmentId}`}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-border bg-white px-5 text-sm font-semibold text-foreground transition hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:w-auto"
        >
          Cancelar
        </Link>
        <SubmitButton pending={saving} isEditing={isEditing} publicationMode={publicationMode} />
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