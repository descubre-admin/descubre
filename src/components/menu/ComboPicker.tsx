"use client";

import { Minus, Plus, X } from "lucide-react";
import { useState } from "react";

import { comboHeading } from "@/lib/menuPromotions";
import { formatCurrency } from "@/utils/formatCurrency";

export type Dish = { id: string; name: string; category: string; price: number | null; imageUrl: string | null };
export type ComboItem = Dish & { quantity: number; custom?: boolean };

const field = "block min-h-12 w-full rounded-xl border border-border bg-background px-3.5 font-normal";
const other = "other";

export function comboTitle(items: ComboItem[]) {
  return items.map(({ name, quantity }) => quantity > 1 ? `${quantity} ${name}` : name).join(" + ").slice(0, 120);
}

/** Lo que ve el cliente. Con un solo producto alcanza el nombre de la promo. */
export function comboDescription(items: ComboItem[]) {
  if (items.length < 2 && (items[0]?.quantity ?? 1) < 2) return "";
  return [comboHeading, ...items.map(({ name, quantity, category, custom }) =>
    `${quantity} × ${name}${custom || !category ? "" : ` (${category.toLocaleLowerCase("es")})`}`)].join("\n");
}

/** La suma de los precios de la carta, si están todos. */
export function comboPrice(items: ComboItem[]) {
  if (!items.length || items.some(({ price }) => price === null)) return null;
  return items.reduce((total, { price, quantity }) => total + price! * quantity, 0);
}

export function ComboPicker({ dishes, items, onChange }: {
  dishes: Dish[];
  items: ComboItem[];
  onChange: (items: ComboItem[]) => void;
}) {
  const [writing, setWriting] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const categories = [...new Set(dishes.map(({ category }) => category))];
  const open = writing || !dishes.length;

  function add(dish: ComboItem | Dish) {
    const existing = items.find(({ id }) => id === dish.id);
    onChange(existing
      ? items.map((item) => item.id === dish.id ? { ...item, quantity: Math.min(99, item.quantity + 1) } : item)
      : [...items, { quantity: 1, ...dish }]);
  }

  function addWritten() {
    if (!name.trim()) return;
    add({ id: `custom-${name.trim().toLocaleLowerCase("es")}`, name: name.trim(), category: "", imageUrl: null, custom: true, quantity: 1,
      price: Number(price) > 0 ? Number(price) : null });
    setName("");
    setPrice("");
    setWriting(false);
  }

  return <fieldset className="space-y-3">
    <legend className="font-semibold">¿Qué incluye la promo?</legend>
    <p className="text-sm text-muted-foreground">Un solo producto o varios, por ejemplo una pizza y 6 empanadas.</p>

    {items.length > 0 && <ul className="divide-y divide-border rounded-xl border border-border">{items.map((item) => {
      const change = (quantity: number) => onChange(items.map((entry) => entry.id === item.id ? { ...entry, quantity } : entry));
      return <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 p-3">
        <div className="min-w-0 flex-1 basis-40">
          <p className="break-words font-bold">{item.name}</p>
          <p className="text-sm text-muted-foreground">{[item.category, item.price === null ? "Sin precio" : `${formatCurrency(item.price)} c/u`].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="flex items-center">
          <button type="button" aria-label={`Quitar uno de ${item.name}`} disabled={item.quantity < 2} onClick={() => change(item.quantity - 1)}
            className="flex size-11 items-center justify-center rounded-full border border-border disabled:opacity-35"><Minus className="size-4" aria-hidden="true" /></button>
          <span className="w-10 text-center text-lg font-bold tabular-nums" aria-live="polite" aria-label={`Cantidad: ${item.quantity}`}>{item.quantity}</span>
          <button type="button" aria-label={`Agregar uno de ${item.name}`} disabled={item.quantity > 98} onClick={() => change(item.quantity + 1)}
            className="flex size-11 items-center justify-center rounded-full border border-border disabled:opacity-35"><Plus className="size-4" aria-hidden="true" /></button>
          <button type="button" aria-label={`Sacar ${item.name} de la promo`} onClick={() => onChange(items.filter(({ id }) => id !== item.id))}
            className="ml-1 flex size-11 items-center justify-center rounded-full text-red-700"><X className="size-5" aria-hidden="true" /></button>
        </div>
      </li>;
    })}</ul>}

    {dishes.length > 0 && <select aria-label={items.length ? "Agregar otro producto" : "Elegir un producto"} value="" className={field}
      onChange={(event) => {
        if (event.target.value === other) {
          setWriting(true);
          return;
        }
        const dish = dishes.find(({ id }) => id === event.target.value);
        if (dish) add(dish);
      }}>
      <option value="" disabled>{items.length ? "+ Agregar otro producto" : "Elegí un producto de tu carta"}</option>
      {categories.map((category) => <optgroup key={category} label={category}>
        {dishes.filter((entry) => entry.category === category).map((entry) => <option key={entry.id} value={entry.id}>
          {entry.name}{entry.price ? ` · ${formatCurrency(entry.price)}` : ""}
        </option>)}
      </optgroup>)}
      <option value={other}>Algo que no está en la carta</option>
    </select>}

    {open && <div className="grid gap-3 rounded-xl border border-border p-3 sm:grid-cols-[1fr_9rem_auto] sm:items-end"
      onKeyDown={(event) => {
        if (event.key !== "Enter" || !(event.target instanceof HTMLInputElement)) return;
        event.preventDefault();
        addWritten();
      }}>
      <label className="text-sm font-semibold">Producto que no está en la carta
        <input value={name} maxLength={80} onChange={(event) => setName(event.target.value)} placeholder="Gaseosa de litro y medio" className={`${field} mt-1.5`} />
      </label>
      <label className="text-sm font-semibold">Precio (opcional)
        <input type="number" inputMode="decimal" min="0" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} className={`${field} mt-1.5`} />
      </label>
      <button type="button" disabled={!name.trim()} onClick={addWritten} className="min-h-12 rounded-xl border border-primary px-5 font-bold text-primary disabled:opacity-40">Agregar</button>
    </div>}
  </fieldset>;
}
