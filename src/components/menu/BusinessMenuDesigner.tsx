"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { saveBusinessMenuDesign, saveBusinessMenuPrices, uploadBusinessMenuDesignImage } from "@/actions/businessMenuDesignActions";
import { orderMenuCategories, type BusinessMenuDesign, type MenuBlock, type MenuCanvasZone } from "@/lib/businessMenuDesign";
import type { BusinessMenuItem } from "@/types/businessMenu";

import { BusinessMenuTemplateGallery } from "./BusinessMenuTemplateGallery";
import { MenuDesignCanvas } from "./MenuDesignCanvas";

const field = "mt-1 block w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground";
const button = "rounded-xl border border-border bg-card px-3 py-2 text-sm font-semibold disabled:opacity-50";
const primary = "rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50";

function move<T>(list: T[], index: number, step: number) {
  const next = [...list];
  const target = index + step;
  if (target < 0 || target >= next.length) return list;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function BusinessMenuDesigner({ id, businessName, items, initialDesign }: {
  id: string;
  businessName: string;
  items: BusinessMenuItem[];
  initialDesign: BusinessMenuDesign;
}) {
  const [editor, setEditor] = useState({ design: initialDesign, history: [] as BusinessMenuDesign[] });
  const { design, history } = editor;

  function setDesign(next: BusinessMenuDesign | ((current: BusinessMenuDesign) => BusinessMenuDesign)) {
    setEditor((current) => ({
      design: typeof next === "function" ? next(current.design) : next,
      history: [...current.history.slice(-29), current.design],
    }));
  }

  function undo() {
    setEditor((current) => {
      const previous = current.history.at(-1);
      return previous ? { design: previous, history: current.history.slice(0, -1) } : current;
    });
  }
  const [preferredZone, setNewZone] = useState<MenuCanvasZone>("cover");
  const newZone = design.footerHeight && (!design.canvasHeight || preferredZone === "footer") ? "footer" : "cover";
  const [view, setView] = useState<"design" | "prices">("design");
  const [mobile, setMobile] = useState(true);
  const [pending, start] = useTransition();
  const [message, setMessage] = useState("");
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [menuItems, setMenuItems] = useState(items);
  const categories = orderMenuCategories(design.categories, menuItems.map((item) => item.category));
  const [category, setCategory] = useState(categories[0] ?? "");

  function update<K extends keyof BusinessMenuDesign>(key: K, value: BusinessMenuDesign[K]) {
    setDesign((current) => ({ ...current, [key]: value }));
  }

  function changeBlock(block: MenuBlock) {
    setDesign((current) => ({
      ...current, blocks: current.blocks.map((entry) => entry.id === block.id ? block : entry),
    }));
  }

  function save(publish: boolean) {
    start(async () => {
      setMessage("");
      try {
        const result = await saveBusinessMenuDesign(id, design, publish);
        setMessage(result.error ?? (publish ? "Diseño publicado. El QR conserva la misma dirección." : "Borrador guardado."));
      } catch {
        setMessage("No pudimos guardar el diseño. Volvé a intentar.");
      }
    });
  }

  function upload(file: File, existing?: Extract<MenuBlock, { kind: "image" }>) {
    start(async () => {
      setMessage("");
      const form = new FormData();
      form.set("image", file);
      try {
        const result = await uploadBusinessMenuDesignImage(id, form);
        if (!result.url) {
          setMessage(result.error ?? "No pudimos subir la imagen.");
          return;
        }
        const url = result.url;
        if (existing) changeBlock({ ...existing, url });
        else {
          const image: MenuBlock = {
            id: crypto.randomUUID(), kind: "image", url, alt: "", width: 100, height: 0, position: 50,
            free: (newZone === "footer" ? design.footerHeight : design.canvasHeight) ? { zone: newZone, x: 50, y: 50, width: 40, size: 48, color: design.foreground } : undefined,
          };
          setDesign((current) => ({ ...current, blocks: [...current.blocks, image] }));
        }
        setMessage("Imagen agregada al diseño.");
      } catch {
        setMessage("No pudimos subir la imagen.");
      }
    });
  }

  function savePrices() {
    const changes = Object.entries(prices).map(([itemId, value]) => ({
      id: itemId, price: value.trim() === "" ? null : Number(value.replace(",", ".")),
    }));
    if (changes.some(({ price }) => price !== null && (!Number.isFinite(price) || price < 0 || price > 99999999.99))) {
      setMessage("Revisá los precios ingresados.");
      return;
    }
    start(async () => {
      setMessage("");
      try {
        const result = await saveBusinessMenuPrices(id, changes);
        if (result.error) {
          setMessage(result.error);
          return;
        }
        const changesById = new Map(changes.map((entry) => [entry.id, entry.price]));
        setMenuItems((current) => current.map((item) => changesById.has(item.id)
          ? { ...item, price: changesById.get(item.id) ?? null } : item));
        setPrices({});
        setMessage("Precios actualizados en la carta.");
      } catch {
        setMessage("No pudimos actualizar los precios.");
      }
    });
  }

  return (
    <main className="mx-auto max-w-7xl space-y-5">
      <header className="rounded-2xl border border-border bg-card p-5">
        <p className="text-sm font-semibold text-primary">Editor de cartas</p>
        <h1 className="mt-1 text-3xl font-black">{businessName}</h1>
        <nav aria-label="Editor de la carta" className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={view === "design" ? primary : button} onClick={() => setView("design")}>Diseño</button>
          <Link className={button} href={`/dashboard/menu/${id}`}>Platos</Link>
          <button type="button" className={view === "prices" ? primary : button} onClick={() => setView("prices")}>Precios</button>
          <Link className={button} href="/dashboard/qr">Mi QR</Link>
          {menuItems.length > 0 && <Link className={button} href={`/menu/${id}`} target="_blank" rel="noreferrer">Ver carta pública</Link>}
        </nav>
      </header>

      {view === "design" && <BusinessMenuTemplateGallery design={design} items={menuItems} businessName={businessName}
        onSelect={(next) => {
          const blocks = [...next.blocks];
          if (next.footerHeight && !design.footerHeight && blocks.length < 20 && !blocks.some((block) => block.kind !== "menu" && block.free?.zone === "footer")) {
            blocks.push({ id: crypto.randomUUID(), kind: "text", text: "Gracias por tu visita", free: {
              zone: "footer", x: 50, y: 50, width: 78, size: 48, color: next.accent,
            } });
            next = { ...next, blocks };
          }
          if (!next.canvasHeight && blocks.length < 20 && !blocks.some((block) => block.kind !== "menu" && block.free && block.free.zone !== "footer")
            && !blocks.some((block) => block.kind === "image" && block.placement)) {
            const title: MenuBlock = {
              id: crypto.randomUUID(), kind: "text", text: next.title || businessName,
              free: { x: next.headerAlign === "left" ? 0 : 50, y: next.subtitle ? 35 : 50, width: 75, size: next.titleSize ?? 72, color: next.accent },
            };
            const subtitle: MenuBlock[] = next.subtitle && blocks.length < 19
              ? [{ id: crypto.randomUUID(), kind: "text", text: next.subtitle, free: { x: 50, y: 70, width: 80, size: 36, color: next.foreground } }]
              : [];
            if (!next.subtitle || subtitle.length) {
              setDesign({ ...next, canvasHeight: 35, blocks: [...blocks, title, ...subtitle] });
            } else setDesign(next);
          } else setDesign(next);
          setMessage("Plantilla aplicada al diseño. Podés editarla antes de guardar o publicar.");
        }} />}

      {view === "design" ? (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <fieldset disabled={pending} className="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-5">
            <h2 className="text-xl font-bold">Estilo de la carta</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">Estilo de platos
                <select className={field} value={design.appearance ?? (design.editorial ? "lines" : "cards")} onChange={(event) => update("appearance", event.target.value as BusinessMenuDesign["appearance"])}>
                  <option value="plain">Sin bordes</option><option value="lines">Con separadores</option><option value="cards">Tarjetas</option>
                </select>
              </label>
              <label className="text-sm font-semibold">Fotos de platos
                <select className={field} value={design.photoStyle ?? "side"} onChange={(event) => update("photoStyle", event.target.value as BusinessMenuDesign["photoStyle"])}>
                  <option value="side">Al costado</option><option value="wide">Foto ancha</option><option value="none">Ocultar fotos</option>
                </select>
              </label>
              <label className="text-sm font-semibold">Alineación del título
                <select className={field} value={design.headerAlign ?? "center"} onChange={(event) => update("headerAlign", event.target.value as BusinessMenuDesign["headerAlign"])}>
                  <option value="center">Centrado</option><option value="left">Izquierda</option>
                </select>
              </label>
            </div>
            <label className="block text-sm font-semibold">Título<input className={field} maxLength={120} placeholder={businessName} value={design.title} onChange={(e) => update("title", e.target.value)} /></label>
            <label className="block text-sm font-semibold">Texto de portada<textarea className={field} maxLength={300} value={design.subtitle} onChange={(e) => update("subtitle", e.target.value)} /></label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={Boolean(design.canvasHeight)} onChange={(e) => update("canvasHeight", e.target.checked ? 65 : undefined)} />
              Diseñar portada en lienzo libre
            </label>
            {design.canvasHeight && (
              <label className="block text-sm font-semibold">Altura del lienzo · {design.canvasHeight}%
                <input className="block w-full" type="range" min={25} max={150} value={design.canvasHeight} onChange={(e) => update("canvasHeight", Number(e.target.value))} />
              </label>
            )}
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={Boolean(design.footerHeight)} onChange={(e) => {
                update("footerHeight", e.target.checked ? 32 : undefined);
                if (!e.target.checked) setNewZone("cover");
              }} /> Agregar lienzo para el pie
            </label>
            {design.footerHeight && (
              <div className="space-y-2">
                <label className="block text-sm font-semibold">Altura del pie · {design.footerHeight}%
                  <input className="block w-full" type="range" min={25} max={150} value={design.footerHeight} onChange={(e) => update("footerHeight", Number(e.target.value))} />
                </label>
                <label className="block text-sm font-semibold">Fondo del pie
                  <input className="mt-1 block h-9 w-16" type="color" value={design.footerColor ?? design.background} onChange={(e) => update("footerColor", e.target.value)} />
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={Boolean(design.footerBeforeMenu)} onChange={(e) => update("footerBeforeMenu", e.target.checked)} />
                  Mostrar este lienzo antes de los platos
                </label>
              </div>
            )}
            <label className="block text-sm font-semibold">Tamaño del título · {design.titleSize ?? 32}px
              <input className="block w-full" type="range" min={28} max={124} value={design.titleSize ?? 32} onChange={(e) => update("titleSize", Number(e.target.value))} />
            </label>
            <div className="flex flex-wrap gap-4">
              {([["background", "Fondo"], ["foreground", "Texto"], ["accent", "Acento"]] as const).map(([key, label]) => (
                <label className="text-sm font-semibold" key={key}>{label}<input className="mt-1 block h-9 w-16" type="color" value={design[key]} onChange={(e) => update(key, e.target.value)} /></label>
              ))}
            </div>
            <div className="flex flex-wrap gap-4">
              <label className="text-sm font-semibold">Fondo de portada
                <input className="mt-1 block h-9 w-16" type="color" value={design.coverColor ?? design.background} onChange={(e) => update("coverColor", e.target.value)} />
              </label>
              {design.coverColor && <button type="button" className={button} onClick={() => update("coverColor", undefined)}>Usar fondo de la carta</button>}
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(design.rays)} onChange={(e) => update("rays", e.target.checked)} /> Fondo con rayos</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(design.editorial)} onChange={(e) => update("editorial", e.target.checked)} /> Carta de texto con categorías en columnas</label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-semibold">Tipografía<select className={field} value={design.font} onChange={(e) => update("font", e.target.value as BusinessMenuDesign["font"])}><option value="sans">Moderna</option><option value="serif">Clásica</option><option value="mono">Monoespaciada</option></select></label>
              <label className="text-sm font-semibold">Formato<select className={field} disabled={design.editorial} value={design.layout} onChange={(e) => update("layout", e.target.value as BusinessMenuDesign["layout"])}><option value="list">Lista</option><option value="cards">Tarjetas</option></select></label>
            </div>
            <label className="block text-sm font-semibold">Tamaño del texto · {design.textSize}px<input className="mt-1 block w-full" type="range" min={14} max={22} value={design.textSize} onChange={(e) => update("textSize", Number(e.target.value))} /></label>
            <div className="space-y-3 border-t border-border pt-4">
              <h2 className="text-lg font-bold">Bloques</h2>
              {design.blocks.map((block, index) => (
                <section key={block.id} className="space-y-2 rounded-xl border border-border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold">{block.kind === "menu" ? "Platos y categorías" : block.kind === "image" ? "Imagen" : "Texto"}</h3>
                    <div className="flex flex-wrap gap-1">
                      <button type="button" className={button} disabled={index === 0} onClick={() => update("blocks", move(design.blocks, index, -1))}>Subir</button>
                      <button type="button" className={button} disabled={index === design.blocks.length - 1} onClick={() => update("blocks", move(design.blocks, index, 1))}>Bajar</button>
                      {block.kind !== "menu" && <button type="button" className={button} onClick={() => update("blocks", design.blocks.filter((entry) => entry.id !== block.id))}>Quitar</button>}
                    </div>
                  </div>
                  {(design.canvasHeight || design.footerHeight) && block.kind !== "menu" && (
                    <div className="space-y-2 text-sm">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={Boolean(block.free)} onChange={(event) => changeBlock({
                          ...block, ...(block.kind === "image" ? { placement: undefined } : {}),
                          free: event.target.checked ? { zone: design.canvasHeight ? "cover" : "footer", x: 50, y: 50, width: block.kind === "image" ? block.width : 60, size: 48, color: design.foreground } : undefined,
                        })} /> Colocar en el lienzo
                      </label>
                      {block.free && (
                        <>
                          <label className="block">Lienzo
                            <select className={field} value={block.free.zone ?? "cover"} onChange={(event) => {
                              if (block.free) changeBlock({ ...block, free: { ...block.free, zone: event.target.value as MenuCanvasZone } });
                            }}>
                              <option value="cover" disabled={!design.canvasHeight}>Portada</option>
                              <option value="footer" disabled={!design.footerHeight}>Pie de carta</option>
                            </select>
                          </label>
                          {([["x", "Horizontal", 0, 100], ["y", "Vertical", 0, 100], ["width", "Ancho", 10, 100], ...(block.kind === "text" ? [["size", "Tamaño del texto", 12, 120] as const] : [])] as const).map(([key, label, min, max]) => (
                            <label key={key} className="block">{label} · {block.free?.[key]}
                              <input className="block w-full" type="range" min={min} max={max} value={block.free?.[key]}
                                onChange={(event) => { if (block.free) changeBlock({ ...block, free: { ...block.free, [key]: Number(event.target.value) } }); }} />
                            </label>
                          ))}
                          {block.kind === "text" && <label className="block">Color del texto<input type="color" value={block.free.color}
                            onChange={(event) => { if (block.free) changeBlock({ ...block, free: { ...block.free, color: event.target.value } }); }} /></label>}
                        </>
                      )}
                    </div>
                  )}
                  {block.kind === "text" && <textarea aria-label="Texto del bloque" className={field} maxLength={500} value={block.text} onChange={(e) => changeBlock({ ...block, text: e.target.value })} />}
                  {block.kind === "image" && (
                    <div className="space-y-2 text-sm">
                      <label className="block">Reemplazar imagen<input className={field} type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { const file = e.target.files?.[0]; if (file) upload(file, block); }} /></label>
                      <label className="block">Ubicación de la imagen
                        <select className={field} disabled={Boolean(block.free)} value={block.placement ?? ""} onChange={(e) => {
                          const placement = e.target.value as "left" | "right" | "";
                          changeBlock({ ...block, placement: placement || undefined });
                        }}>
                          <option value="">Bloque de la carta</option>
                          <option value="left" disabled={design.blocks.some((entry) => entry.kind === "image" && entry.id !== block.id && entry.placement === "left")}>A la izquierda del título</option>
                          <option value="right" disabled={design.blocks.some((entry) => entry.kind === "image" && entry.id !== block.id && entry.placement === "right")}>A la derecha del título</option>
                        </select>
                      </label>
                      <label className="block">Descripción de la imagen<input className={field} maxLength={120} value={block.alt} onChange={(e) => changeBlock({ ...block, alt: e.target.value })} /></label>
                      <label className="block">Ancho · {block.width}%<input className="block w-full" type="range" min={25} max={100} value={block.width} onChange={(e) => changeBlock({ ...block, width: Number(e.target.value) })} /></label>
                      {!block.placement && <label className="block">Altura · {block.height ? `${block.height}px` : "Automática"}<input className="block w-full" type="range" min={0} max={500} step={10} value={block.height} onChange={(e) => changeBlock({ ...block, height: Number(e.target.value) })} /></label>}
                      {!block.placement && block.height > 0 && <label className="block">Posición vertical del recorte<input className="block w-full" type="range" min={0} max={100} value={block.position} onChange={(e) => changeBlock({ ...block, position: Number(e.target.value) })} /></label>}
                    </div>
                  )}
                </section>
              ))}
              {design.footerHeight && <label className="block text-sm font-semibold">Agregar elementos a
                <select className={field} value={design.canvasHeight ? newZone : "footer"} onChange={(event) => setNewZone(event.target.value as MenuCanvasZone)}>
                  <option value="cover" disabled={!design.canvasHeight}>Portada</option><option value="footer">Pie de carta</option>
                </select>
              </label>}
              <button type="button" className={button} disabled={design.blocks.length >= 20} onClick={() => update("blocks", [...design.blocks, {
                id: crypto.randomUUID(), kind: "text", text: design.canvasHeight || design.footerHeight ? "Tu texto" : "",
                free: (newZone === "footer" ? design.footerHeight : design.canvasHeight) ? { zone: newZone, x: 50, y: 50, width: 60, size: 48, color: design.foreground } : undefined,
              }])}>Agregar texto</button>
              <label className="block text-sm font-semibold">Agregar imagen<input className={field} type="file" accept="image/png,image/jpeg,image/webp" disabled={design.blocks.length >= 20} onChange={(e) => { const file = e.target.files?.[0]; e.currentTarget.value = ""; if (file) upload(file); }} /></label>
            </div>
            {categories.length > 0 && (
              <details className="border-t border-border pt-4">
                <summary className="cursor-pointer font-semibold">Orden de categorías</summary>
                <ol className="mt-2 divide-y divide-border">
                  {categories.map((name, index) => (
                    <li className="flex items-center justify-between gap-2 py-2 text-sm" key={name}>
                      <span>{name}</span>
                      <span className="flex gap-1">
                        <button type="button" className={button} disabled={index === 0} aria-label={`Subir ${name}`} onClick={() => update("categories", move(categories, index, -1))}>Subir</button>
                        <button type="button" className={button} disabled={index === categories.length - 1} aria-label={`Bajar ${name}`} onClick={() => update("categories", move(categories, index, 1))}>Bajar</button>
                      </span>
                    </li>
                  ))}
                </ol>
              </details>
            )}
            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              <button type="button" className={button} onClick={() => save(false)}>Guardar borrador</button>
              <button type="button" className={primary} onClick={() => save(true)}>Publicar diseño</button>
            </div>
            <p role="status" className="text-sm">{message}</p>
          </fieldset>
          <section className="min-w-0 rounded-2xl border border-border bg-card p-4 lg:sticky lg:top-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold">{design.canvasHeight || design.footerHeight ? "Editar carta" : "Vista previa"}</h2>
              <button type="button" className={button} disabled={pending || !history.length} onClick={undo}>Deshacer</button>
              <button type="button" className={button} onClick={() => setMobile(!mobile)}>{mobile ? "Ver en ancho completo" : "Ver como en celular"}</button>
            </div>
            {(design.canvasHeight || design.footerHeight) && <p className="mb-3 text-sm text-muted-foreground">Tocá un elemento para seleccionarlo. Arrastralo para moverlo o usá las esquinas para cambiar su tamaño.</p>}
            <div className={`mx-auto max-h-[72vh] overflow-auto rounded-xl border border-border ${mobile ? "max-w-[390px]" : "w-full"}`}>
              <MenuDesignCanvas design={design} businessName={businessName} items={menuItems} onChange={(blocks) => update("blocks", blocks)} disabled={pending} />
            </div>
          </section>
        </div>
      ) : (
        <fieldset disabled={pending} className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-xl font-bold">Precios por categoría</h2>
          {categories.length ? (
            <>
              <label className="block max-w-sm text-sm font-semibold">Categoría<select className={field} value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((name) => <option key={name}>{name}</option>)}</select></label>
              <p className="text-sm text-muted-foreground">Dejá el precio vacío para mostrar «Consultar» en el diseño personalizado.</p>
              <div className="max-w-2xl divide-y divide-border">
                {menuItems.filter((item) => item.category === category).map((item) => (
                  <label key={item.id} className="grid grid-cols-[minmax(0,1fr)_8rem] items-center gap-3 py-2 text-sm">
                    {item.name}<input inputMode="decimal" className={field} value={prices[item.id] ?? item.price?.toString() ?? ""} onChange={(e) => setPrices({ ...prices, [item.id]: e.target.value })} />
                  </label>
                ))}
              </div>
              <button type="button" className={primary} disabled={!Object.keys(prices).length} onClick={savePrices}>Guardar precios ({Object.keys(prices).length})</button>
            </>
          ) : <Link className={button} href={`/dashboard/menu/${id}`}>Agregar platos</Link>}
          <p role="status" className="text-sm">{message}</p>
        </fieldset>
      )}
    </main>
  );
}
