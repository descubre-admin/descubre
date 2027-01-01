"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateBusinessMenuQuickly } from "@/actions/updateBusinessMenuQuickly";
import type { BusinessMenuItem } from "@/types/businessMenu";

type Item = Pick<BusinessMenuItem, "id" | "name" | "category" | "price">;
type Draft = Record<string, { name?: string; price?: string }>;
const field = "w-full min-w-0 rounded-lg border border-border bg-background px-3 py-2";

export function BusinessMenuQuickEdit({ establishmentId, menuId, items, fileActive = false }: { establishmentId: string; menuId: string; items: Item[]; fileActive?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Draft>({});
  const [saved, setSaved] = useState<{ source: Item[]; values: Draft }>();
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const search = query.trim().toLocaleLowerCase("es");
  const visible = items.filter((item) => `${item.name} ${item.category}`.toLocaleLowerCase("es").includes(search));
  const count = Object.keys(draft).length;

  function original(item: Item, key: "name" | "price") {
    return (saved?.source === items ? saved.values[item.id]?.[key] : undefined) ?? String(item[key] ?? "");
  }

  function edit(item: Item, key: "name" | "price", value: string) {
    setMessage("");
    const baseline = original(item, key);
    setDraft((current) => {
      const row = { ...current[item.id] };
      if (value === baseline) delete row[key];
      else row[key] = value;
      const next = { ...current };
      if (Object.keys(row).length) next[item.id] = row;
      else delete next[item.id];
      return next;
    });
  }

  function save() {
    const changes = Object.entries(draft).map(([id, { name, price }]) => ({
      id,
      name: name?.trim(),
      price: price === undefined ? undefined : price.trim() === "" ? null : Number(price),
    }));
    if (changes.some(({ name, price }) => (name !== undefined && name.length < 2) ||
      (typeof price === "number" && (!Number.isFinite(price) || price < 0 || price > 99_999_999.99
        || Number(price.toFixed(2)) !== price)))) {
      setMessage("Revisá los nombres y precios de los platos editados.");
      return;
    }
    start(async () => {
      try {
        const result = await updateBusinessMenuQuickly(establishmentId, menuId, changes);
        if (result.error) {
          setMessage(result.error);
          return;
        }
        const values = saved?.source === items ? { ...saved.values } : {};
        for (const { id, name, price } of changes) {
          values[id] = { ...values[id], ...(name === undefined ? {} : { name }),
            ...(price === undefined ? {} : { price: String(price ?? "") }) };
        }
        setSaved({ source: items, values });
        setDraft({});
        setMessage(changes.length === 1 ? "Se guardó 1 plato." : `Se guardaron ${changes.length} platos.`);
        router.refresh();
      } catch {
        setMessage("No pudimos confirmar el guardado. Probá de nuevo.");
      }
    });
  }

  return <section id="editar-nombres-y-precios" className="mt-5 scroll-mt-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
    <h2 className="text-xl font-black">Editar nombres y precios</h2>
    {fileActive && <p className="mt-2 text-sm text-muted-foreground">El archivo original conserva sus precios. Activá la carta editable arriba para que el QR muestre los cambios.</p>}
    {items.length ? <form className="mt-3 space-y-3" onSubmit={(event) => {
      event.preventDefault();
      if (count && !pending) save();
    }}>
      <label className="block max-w-md text-sm font-semibold">Buscar plato o categoría
        <input type="search" className={field + " mt-1"} value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <fieldset disabled={pending} className="max-h-[55vh] space-y-2 overflow-y-auto">
        {visible.map((item) => <div key={item.id} className="grid grid-cols-[minmax(0,1fr)_7rem] gap-2 rounded-lg border border-border p-2 sm:grid-cols-[minmax(0,1fr)_9rem]">
          <label className="min-w-0 text-xs font-semibold">Nombre · {item.category}
            <input className={field + " mt-1 text-sm"} value={draft[item.id]?.name ?? original(item, "name")}
              required minLength={2} maxLength={120} onChange={(event) => edit(item, "name", event.target.value)} />
          </label>
          <label className="text-xs font-semibold">Precio (ARS)
            <input className={field + " mt-1 text-sm"} type="number" inputMode="decimal" min={0} max={99999999.99} step=".01"
              aria-label={`Precio de ${item.name} (ARS)`} placeholder="Consultar" value={draft[item.id]?.price ?? original(item, "price")}
              onChange={(event) => edit(item, "price", event.target.value)} />
          </label>
        </div>)}
        {!visible.length && <p className="text-sm text-muted-foreground">No encontramos platos con esa búsqueda.</p>}
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={!count || pending}
          className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50">
          {pending ? "Guardando…" : count ? `Guardar cambios (${count})` : "Guardar cambios"}
        </button>
        <p role="status" className="text-sm">{message}</p>
      </div>
    </form> : <p className="mt-2 text-sm text-muted-foreground">Para empezar, agregá un plato o convertí tu PDF en una carta editable.</p>}
  </section>;
}
