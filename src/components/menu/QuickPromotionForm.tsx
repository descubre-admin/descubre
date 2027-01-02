"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";

import { createPromotionAction } from "@/actions/promotionActions";
import { ScheduleFields } from "@/components/promotions/ScheduleFields";
import { currentPdfPrice, readPdfPrices, type PdfPriceChanges } from "@/lib/menuPdfPriceEditor";
import { formatCurrency } from "@/utils/formatCurrency";
import { MenuImageInput } from "./MenuImageInput";

type Dish = { id: string; name: string; category: string; price: number | null; imageUrl: string | null };

const field = "mt-2 block min-h-12 w-full rounded-xl border border-border bg-background px-3.5 font-normal";
const label = "block font-semibold";
const other = "other";

function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());
}

export function QuickPromotionForm({ establishmentId, menus, menuId, dishes: savedDishes, pdf }: {
  establishmentId: string;
  menus: { id: string; name: string }[];
  menuId: string;
  dishes: Dish[];
  /** Si la carta es un PDF, los platos se leen de ahí, con los precios que el dueño le cambió. */
  pdf?: { url: string; prices: PdfPriceChanges };
}) {
  const [pdfDishes, setPdfDishes] = useState<Dish[]>();
  const readingPdf = Boolean(pdf) && !pdfDishes;
  const dishes = pdfDishes ?? savedDishes;
  const [dishId, setDishId] = useState(savedDishes.length || pdf ? "" : other);
  const [title, setTitle] = useState("");
  const [original, setOriginal] = useState("");
  const [price, setPrice] = useState("");
  const [when, setWhen] = useState<"today" | "date" | "repeat">("today");
  const [until, setUntil] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dish = dishes.find(({ id }) => id === dishId);
  const categories = [...new Set(dishes.map(({ category }) => category))];
  const saves = Number(original) > Number(price) && Number(price) > 0 ? Number(original) - Number(price) : 0;

  const pdfUrl = pdf?.url;
  const pdfPrices = JSON.stringify(pdf?.prices ?? {});
  useEffect(() => {
    if (!pdfUrl) return;
    let live = true;
    const prices: PdfPriceChanges = JSON.parse(pdfPrices);
    readPdfPrices(pdfUrl).then((spots) => spots.map((spot) => ({
      id: spot.id,
      name: spot.name,
      category: spot.category ?? "Otros",
      price: currentPdfPrice(spot, prices),
      imageUrl: null,
    }))).catch(() => []).then((read) => {
      if (!live) return;
      setPdfDishes(read);
      if (!read.length) setDishId(other);
    });
    return () => { live = false; };
  }, [pdfUrl, pdfPrices]);

  function pick(id: string) {
    const chosen = dishes.find((entry) => entry.id === id);
    setDishId(id);
    setTitle(chosen?.name ?? "");
    setOriginal(chosen?.price ? String(chosen.price) : "");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    const end = when === "today" ? today() : until;
    form.set("endsAt", end ? `${end}T23:59` : "");
    setSaving(true);
    setError("");
    try {
      const result = await createPromotionAction({ success: false, message: null, error: null }, form);
      if (result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }
      setError(result.error ?? "No pudimos publicar la promo.");
    } catch {
      setError("No pudimos confirmar si se publicó. Revisá tus promos antes de volver a intentar.");
    }
    setSaving(false);
  }

  return <form onSubmit={submit} className="space-y-6">
    <input type="hidden" name="establishmentId" value={establishmentId} />
    <input type="hidden" name="status" value="active" />
    <input type="hidden" name="currencyCode" value="ARS" />
    <input type="hidden" name="menuSelection" value="1" />
    <input type="hidden" name="returnToMenu" value={menuId} />
    {dish && !pdf && <input type="hidden" name="menuItemId" value={dish.id} />}

    {readingPdf && <p role="status" className="rounded-xl bg-secondary p-4 font-semibold text-secondary-foreground">Leyendo los platos de tu carta…</p>}
    {pdf && pdfDishes?.length === 0 && <p className="rounded-xl bg-secondary p-4 text-secondary-foreground">No pudimos leer los platos de tu PDF. Escribí el nombre y el precio de la promo.</p>}
    {dishes.length > 0 && <label className={label}>¿Qué ponés en promo?
      <select required value={dishId} onChange={(event) => pick(event.target.value)} className={field}>
        <option value="" disabled>Elegí un plato de tu carta</option>
        {categories.map((category) => <optgroup key={category} label={category}>
          {dishes.filter((entry) => entry.category === category).map((entry) => <option key={entry.id} value={entry.id}>
            {entry.name}{entry.price ? ` · ${formatCurrency(entry.price)}` : ""}
          </option>)}
        </optgroup>)}
        <option value={other}>Otra cosa, como un combo o un menú del día</option>
      </select>
    </label>}

    {dishId && <>
      <div className="flex items-end gap-4">
        {dish?.imageUrl && <span className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
          <Image src={dish.imageUrl} alt={`Foto de ${dish.name}`} fill sizes="80px" className="object-cover" />
        </span>}
        <label className={`${label} min-w-0 flex-1`}>Nombre de la promo
          <input name="title" required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)}
            placeholder="Menú del día con bebida" className={field} />
        </label>
      </div>

      <div>
        <div className="grid grid-cols-2 gap-3">
          <label className={label}>Precio de la promo
            <input name="promotionalPrice" required type="number" inputMode="decimal" min="1" step="0.01" value={price}
              onChange={(event) => setPrice(event.target.value)} className={`${field} text-lg`} />
          </label>
          <label className={label}>Precio habitual
            <input name="originalPrice" type="number" inputMode="decimal" min="0" step="0.01" value={original}
              onChange={(event) => setOriginal(event.target.value)} placeholder="Opcional" className={`${field} text-lg`} />
          </label>
        </div>
        {saves > 0 && <p className="mt-2 text-sm font-semibold text-primary">El cliente ahorra {formatCurrency(saves)}.</p>}
      </div>

      <fieldset>
        <legend className="font-semibold">¿Cuándo vale?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">{([["today", "Solo hoy"], ["date", "Hasta una fecha"], ["repeat", "Se repite"]] as const)
          .map(([value, text]) => <label key={value} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border px-4 font-semibold has-checked:border-primary has-checked:bg-secondary">
            <input type="radio" name="when" value={value} checked={when === value} onChange={() => { setWhen(value); setUntil(""); }} className="size-5" />{text}
          </label>)}</div>
      </fieldset>
      {when === "repeat" && <ScheduleFields requireDays />}
      {when !== "today" && <label className={label}>{when === "repeat" ? "Hasta cuándo se repite (opcional)" : "Último día"}
        <input type="date" required={when === "date"} min={today()} value={until} onChange={(event) => setUntil(event.target.value)} className={field} />
      </label>}

      {menus.length > 1 ? <fieldset>
        <legend className="font-semibold">¿En qué carta se muestra?</legend>
        <div className="mt-2 flex flex-wrap gap-2">{menus.map((menu) => <label key={menu.id}
          className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border px-4 font-semibold">
          <input type="checkbox" name="menuIds" value={menu.id} defaultChecked={menu.id === menuId} className="size-5" />{menu.name}
        </label>)}</div>
      </fieldset> : <input type="hidden" name="menuIds" value={menuId} />}

      <details className="rounded-xl border border-border p-4">
        <summary className="cursor-pointer font-semibold">Más opciones: foto, descripción y condiciones</summary>
        <div className="mt-4 space-y-4">
          <div>
            <p className="font-semibold">{dish?.imageUrl ? "Usar otra foto" : "Foto"}</p>
            <MenuImageInput />
          </div>
          <label className={label}>Descripción breve
            <input name="shortDescription" maxLength={240} placeholder="Comen cuatro personas" className={field} />
          </label>
          <label className={label}>Condiciones
            <input name="termsAndConditions" maxLength={2000} placeholder="Pagando en efectivo" className={field} />
          </label>
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input type="checkbox" name="isFeatured" value="true" className="size-5" />Mostrarla antes que las otras
          </label>
        </div>
      </details>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 font-semibold text-red-700">{error}</p>}
      <button type="submit" disabled={saving} className="min-h-14 w-full rounded-2xl bg-primary px-6 text-lg font-bold text-primary-foreground disabled:opacity-50 sm:w-auto">
        {saving ? "Publicando…" : "Publicar promo"}
      </button>
    </>}
  </form>;
}
