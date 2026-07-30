"use client";

import Link from "next/link";
import {
  ChangeEvent,
  useState,
} from "react";
import { Save } from "lucide-react";
import { useFormStatus } from "react-dom";

import type {
  Promotion,
  PromotionStatus,
} from "@/types/promotion";

type PromotionFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  establishmentId: string;
  promotion?: Promotion;
};

type SubmitButtonProps = {
  isEditing: boolean;
};

const promotionStatuses: Array<{
  value: PromotionStatus;
  label: string;
}> = [
  {
    value: "draft",
    label: "Borrador",
  },
  {
    value: "scheduled",
    label: "Programada",
  },
  {
    value: "active",
    label: "Activa",
  },
  {
    value: "paused",
    label: "Pausada",
  },
  {
    value: "expired",
    label: "Vencida",
  },
];

function SubmitButton({
  isEditing,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0D2B45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173C59] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
    >
      <Save className="size-4" />

      {pending
        ? "Guardando..."
        : isEditing
          ? "Guardar cambios"
          : "Crear promoción"}
    </button>
  );
}

function createSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function formatDateTimeLocal(
  value: string | null | undefined,
): string {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");
  const day = String(date.getDate()).padStart(
    2,
    "0",
  );
  const hours = String(date.getHours()).padStart(
    2,
    "0",
  );
  const minutes = String(
    date.getMinutes(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function PromotionForm({
  action,
  establishmentId,
  promotion,
}: PromotionFormProps) {
  const isEditing = Boolean(promotion);

  const [title, setTitle] = useState(
    promotion?.title ?? "",
  );

  const [slug, setSlug] = useState(
    promotion?.slug ?? "",
  );

  const [slugWasEdited, setSlugWasEdited] =
    useState(Boolean(promotion?.slug));

  function handleTitleChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const nextTitle = event.target.value;

    setTitle(nextTitle);

    if (!slugWasEdited) {
      setSlug(createSlug(nextTitle));
    }
  }

  function handleSlugChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const nextSlug = createSlug(
      event.target.value,
    );

    setSlug(nextSlug);
    setSlugWasEdited(nextSlug.length > 0);
  }

  return (
    <form action={action} className="space-y-8">
      <input
        type="hidden"
        name="establishmentId"
        value={establishmentId}
      />

      {promotion && (
        <input
          type="hidden"
          name="promotionId"
          value={promotion.id}
        />
      )}

      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Información principal
          </p>

          <h2 className="mt-2 text-xl font-bold text-foreground">
            Datos de la promoción
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Esta información se utilizará para
            presentar la promoción a los visitantes.
          </p>
        </div>

        <div className="mt-6 grid gap-6">
          <div>
            <label
              htmlFor="title"
              className="text-sm font-semibold text-foreground"
            >
              Título
            </label>

            <input
              id="title"
              name="title"
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={handleTitleChange}
              placeholder="Ejemplo: 20% de descuento en enero"
              className="mt-2 min-h-11 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
            />

            <p className="mt-2 text-xs text-muted-foreground">
              Usá un título corto, claro y atractivo.
            </p>
          </div>

          <div>
            <label
              htmlFor="slug"
              className="text-sm font-semibold text-foreground"
            >
              Identificador de la promoción
            </label>

            <input
              id="slug"
              name="slug"
              type="text"
              required
              maxLength={140}
              value={slug}
              onChange={handleSlugChange}
              placeholder="20-por-ciento-descuento-enero"
              className="mt-2 min-h-11 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
            />

            <p className="mt-2 text-xs text-muted-foreground">
              Se genera automáticamente a partir del
              título, pero podés modificarlo.
            </p>
          </div>

          <div>
            <label
              htmlFor="shortDescription"
              className="text-sm font-semibold text-foreground"
            >
              Descripción corta
            </label>

            <textarea
              id="shortDescription"
              name="shortDescription"
              rows={3}
              maxLength={240}
              defaultValue={
                promotion?.shortDescription ?? ""
              }
              placeholder="Resumen breve de la promoción."
              className="mt-2 w-full resize-y rounded-lg border border-border bg-white px-3 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
            />

            <p className="mt-2 text-xs text-muted-foreground">
              Se mostrará en tarjetas y listados.
            </p>
          </div>

          <div>
            <label
              htmlFor="description"
              className="text-sm font-semibold text-foreground"
            >
              Descripción completa
            </label>

            <textarea
              id="description"
              name="description"
              rows={6}
              defaultValue={
                promotion?.description ?? ""
              }
              placeholder="Explicá en qué consiste la promoción, sus condiciones y cómo acceder al beneficio."
              className="mt-2 w-full resize-y rounded-lg border border-border bg-white px-3 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Precio y vigencia
          </p>

          <h2 className="mt-2 text-xl font-bold text-foreground">
            Condiciones de la promoción
          </h2>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="promotionalPrice"
              className="text-sm font-semibold text-foreground"
            >
              Precio promocional
            </label>

            <input
              id="promotionalPrice"
              name="promotionalPrice"
              type="number"
              min="0"
              step="0.01"
              defaultValue={
                promotion?.promotionalPrice ?? ""
              }
              placeholder="75000"
              className="mt-2 min-h-11 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
            />

            <p className="mt-2 text-xs text-muted-foreground">
              Podés dejarlo vacío si la promoción no
              depende de un precio específico.
            </p>
          </div>

          <div>
            <label
              htmlFor="currencyCode"
              className="text-sm font-semibold text-foreground"
            >
              Moneda
            </label>

            <select
              id="currencyCode"
              name="currencyCode"
              defaultValue={
                promotion?.currencyCode ?? "ARS"
              }
              className="mt-2 min-h-11 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              <option value="ARS">
                Pesos argentinos
              </option>

              <option value="USD">
                Dólares estadounidenses
              </option>

              <option value="UYU">
                Pesos uruguayos
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="startsAt"
              className="text-sm font-semibold text-foreground"
            >
              Fecha de inicio
            </label>

            <input
              id="startsAt"
              name="startsAt"
              type="datetime-local"
              defaultValue={formatDateTimeLocal(
                promotion?.startsAt,
              )}
              className="mt-2 min-h-11 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div>
            <label
              htmlFor="endsAt"
              className="text-sm font-semibold text-foreground"
            >
              Fecha de finalización
            </label>

            <input
              id="endsAt"
              name="endsAt"
              type="datetime-local"
              defaultValue={formatDateTimeLocal(
                promotion?.endsAt,
              )}
              className="mt-2 min-h-11 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Publicación
          </p>

          <h2 className="mt-2 text-xl font-bold text-foreground">
            Estado y visibilidad
          </h2>
        </div>

        <div className="mt-6 grid gap-6">
          <div>
            <label
              htmlFor="status"
              className="text-sm font-semibold text-foreground"
            >
              Estado
            </label>

            <select
              id="status"
              name="status"
              defaultValue={
                promotion?.status ?? "draft"
              }
              className="mt-2 min-h-11 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              {promotionStatuses.map((status) => (
                <option
                  key={status.value}
                  value={status.value}
                >
                  {status.label}
                </option>
              ))}
            </select>

            <p className="mt-2 text-xs text-muted-foreground">
              Para la primera carga recomendamos
              guardarla como borrador.
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background/50 p-4">
            <input
              name="isFeatured"
              type="checkbox"
              value="true"
              defaultChecked={
                promotion?.isFeatured ?? false
              }
              className="mt-1 size-4 rounded border-border accent-primary"
            />

            <span>
              <span className="block text-sm font-semibold text-foreground">
                Destacar esta promoción
              </span>

              <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                Las promociones destacadas podrán
                mostrarse con mayor visibilidad en la
                página pública.
              </span>
            </span>
          </label>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href={`/dashboard/establishments/${establishmentId}`}
          className="inline-flex w-full items-center justify-center rounded-lg border border-border bg-white px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-background sm:w-auto"
        >
          Cancelar
        </Link>

        <SubmitButton isEditing={isEditing} />
      </div>
    </form>
  );
}