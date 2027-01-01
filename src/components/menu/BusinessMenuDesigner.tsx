"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { menuDashboardPath } from "@/lib/businessMenus";
import { saveBusinessMenuDesign, uploadBusinessMenuDesignImage } from "@/actions/businessMenuDesignActions";
import { orderMenuCategories, type BusinessMenuDesign, type MenuBlock, type MenuCanvasZone, type MenuPosition } from "@/lib/businessMenuDesign";
import type { BusinessMenuItem } from "@/types/businessMenu";

import { DesignedBusinessMenu } from "./DesignedBusinessMenu";
import { MenuDesignCanvas } from "./MenuDesignCanvas";

const field = "mt-1 block w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground";
const button = "rounded-xl border border-border bg-card px-3 py-2 text-sm font-semibold disabled:opacity-50";
const primary = "rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50";

const quickStyles = [
  { label: "Claro", background: "#fffaf1", foreground: "#173734", accent: "#175c55" },
  { label: "Cálido", background: "#fff1df", foreground: "#392719", accent: "#a3442b" },
  { label: "Oscuro", background: "#25272d", foreground: "#ffefd7", accent: "#ffc575" },
] as const;

function move<T>(list: T[], index: number, step: number) {
  const next = [...list];
  const target = index + step;
  if (target < 0 || target >= next.length) return list;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function BusinessMenuDesigner({ id, menuId, menuName, businessName, items, initialDesign, fileActive = false }: {
  id: string;
  menuId: string;
  menuName?: string;
  businessName: string;
  items: BusinessMenuItem[];
  initialDesign: BusinessMenuDesign;
  fileActive?: boolean;
}) {
  const [editor, setEditor] = useState({ design: initialDesign, history: [] as BusinessMenuDesign[], future: [] as BusinessMenuDesign[] });
  const { design, history, future } = editor;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [centerGuides, setCenterGuides] = useState(true);
  const layers = design.blocks.filter((block) => block.kind !== "menu" && block.free
    && (block.free.zone === "footer" ? design.footerHeight : design.canvasHeight));
  const selectedLayer = layers.find((block) => block.id === selectedId);

  function setDesign(next: BusinessMenuDesign | ((current: BusinessMenuDesign) => BusinessMenuDesign)) {
    setEditor((current) => ({
      design: typeof next === "function" ? next(current.design) : next,
      history: [...current.history.slice(-29), current.design],
      future: [],
    }));
  }

  function undo() {
    setEditor((current) => {
      const previous = current.history.at(-1);
      return previous ? { design: previous, history: current.history.slice(0, -1), future: [current.design, ...current.future] } : current;
    });
  }
  function redo() {
    setEditor((current) => {
      const next = current.future[0];
      return next ? { design: next, history: [...current.history, current.design], future: current.future.slice(1) } : current;
    });
  }

  function changeLayer(position: Partial<MenuPosition>) {
    if (!selectedLayer || selectedLayer.kind === "menu" || !selectedLayer.free) return;
    changeBlock({ ...selectedLayer, free: { ...selectedLayer.free, ...position } });
  }

  function arrangeLayer(direction: "front" | "back") {
    if (!selectedLayer || selectedLayer.kind === "menu" || !selectedLayer.free) return;
    const zone = selectedLayer.free.zone ?? "cover";
    const peers = design.blocks.filter((block) => block.kind !== "menu" && block.free && (block.free.zone ?? "cover") === zone);
    const target = direction === "front" ? peers.at(-1) : peers[0];
    if (!target || target.id === selectedLayer.id) return;
    const next = design.blocks.filter((block) => block.id !== selectedLayer.id);
    next.splice(next.indexOf(target) + (direction === "front" ? 1 : 0), 0, selectedLayer);
    update("blocks", next);
  }

  function duplicateLayer() {
    if (!selectedLayer || selectedLayer.kind === "menu" || !selectedLayer.free || design.blocks.length >= 20) return;
    const next: MenuBlock = {
      ...selectedLayer, id: crypto.randomUUID(),
      free: { ...selectedLayer.free, x: Math.min(100, selectedLayer.free.x + 4), y: Math.min(100, selectedLayer.free.y + 4), locked: false },
    };
    update("blocks", [...design.blocks, next]);
    setSelectedId(next.id);
  }
  const [preferredZone, setNewZone] = useState<MenuCanvasZone>("cover");
  const newZone = design.footerHeight && (!design.canvasHeight || preferredZone === "footer") ? "footer" : "cover";
  const [mobile, setMobile] = useState(true);
  const [customerPreview, setCustomerPreview] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const isEditingCanvas = advanced && !customerPreview;
  const coverTexts = design.canvasHeight ? design.blocks.filter((block) => block.kind === "text"
    && block.free && (block.free.zone ?? "cover") === "cover").slice(0, 3) : [];
  const [pending, start] = useTransition();
  const [message, setMessage] = useState("");
  const categories = orderMenuCategories(design.categories, items.map((item) => item.category));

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
        const result = await saveBusinessMenuDesign(id, menuId, design, publish);
        setMessage(result.error ?? (publish ? (fileActive ? "Diseño publicado para la carta editable. El QR sigue mostrando el archivo." : "Diseño publicado.") : "Borrador guardado."));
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

  function uploadBackground(file: File) {
    start(async () => {
      const form = new FormData();
      form.set("image", file);
      try {
        const result = await uploadBusinessMenuDesignImage(id, form);
        if (!result.url) {
          setMessage(result.error ?? "No pudimos subir el fondo.");
          return;
        }
        const url = result.url;
        setDesign((current) => ({ ...current, backgroundPhoto: {
          url, scope: current.backgroundPhoto?.scope ?? "page", veil: current.backgroundPhoto?.veil ?? 65,
        } }));
        setMessage("Foto de fondo cargada.");
      } catch {
        setMessage("No pudimos subir el fondo.");
      }
    });
  }

  return (
    <main className="mx-auto max-w-7xl space-y-5">
      <header className="rounded-2xl border border-border bg-card p-5">
        <p className="text-sm font-semibold text-primary">Editor de cartas</p>
        <h1 className="mt-1 text-3xl font-black">{menuName ? `${businessName} · ${menuName}` : businessName}</h1>
        <nav aria-label="Editor de la carta" className="mt-3 flex flex-wrap gap-2">
          <Link className={button} href={`${menuDashboardPath(id, menuId)}#editar-nombres-y-precios`}>Editar nombres y precios</Link>
          <Link className={button} href={menuDashboardPath(id, menuId)}>Volver a Menú digital</Link>
        </nav>
      </header>

      {fileActive && <p className="rounded-xl border border-border bg-card p-4 text-sm">
        Tu QR muestra el archivo. Para que se vea este diseño, publicalo y activá la carta editable en{" "}
        <Link className="font-semibold text-primary" href={menuDashboardPath(id, menuId)}>Menú digital</Link>.
      </p>}

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <fieldset disabled={pending} className="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Estilo de la carta</h2>
                <p className="mt-1 text-sm text-muted-foreground">{advanced ? "Ajustá el lienzo, las capas y la presentación de los platos." : "Elegí los colores, editá la portada y mirá cómo queda."}</p>
              </div>
              <button type="button" aria-pressed={advanced} className={button} onClick={() => {
                setAdvanced(!advanced);
                setCustomerPreview(false);
              }}>{advanced ? "Volver al modo simple" : "Modo avanzado"}</button>
            </div>
            {!advanced && (
              <div className="flex flex-wrap gap-2">
                {quickStyles.map(({ label, ...colors }) => (
                  <button key={label} type="button" className={button}
                    aria-pressed={design.background === colors.background && design.foreground === colors.foreground && design.accent === colors.accent}
                    onClick={() => setDesign((current) => ({ ...current, ...colors }))}>
                    <span aria-hidden className="mr-1 inline-block size-2.5 rounded-full" style={{ backgroundColor: colors.accent }} />{label}
                  </button>
                ))}
              </div>
            )}
            {(!design.canvasHeight || advanced) && (
              <div className="space-y-3">
            <label className="block text-sm font-semibold">Título<input className={field} maxLength={120} placeholder={businessName} value={design.title} onChange={(e) => update("title", e.target.value)} /></label>
            <label className="block text-sm font-semibold">Texto de portada<textarea className={field} maxLength={300} value={design.subtitle} onChange={(e) => update("subtitle", e.target.value)} /></label>
              </div>
            )}
            {!advanced && coverTexts.length > 0 && (
              <fieldset className="space-y-2 rounded-xl border border-border p-3">
                <legend className="px-1 text-sm font-semibold">Textos de la portada</legend>
                {coverTexts.map((block, index) => block.kind === "text" && (
                  <label key={block.id} className="block text-xs font-semibold">
                    {block.id === "restaurant" ? "Nombre del local" : block.id === "heading" ? "Título" : block.id === "subtitle" ? "Subtítulo" : `Texto ${index + 1}`}
                    <textarea className={field} maxLength={500} value={block.text} onChange={(event) => changeBlock({ ...block, text: event.target.value })} />
                  </label>
                ))}
              </fieldset>
            )}
            <div className="flex flex-wrap gap-4">
              {([["background", "Fondo"], ["foreground", "Texto"], ["accent", "Acento"]] as const).map(([key, label]) => (
                <label className="text-sm font-semibold" key={key}>{label}<input className="mt-1 block h-9 w-16" type="color" value={design[key]} onChange={(e) => update(key, e.target.value)} /></label>
              ))}
            </div>
            <div className="space-y-2 rounded-xl border border-border p-3 text-sm">
              <label className="block font-semibold">Foto de fondo
                <input className={field} type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.currentTarget.value = "";
                  if (file) uploadBackground(file);
                }} />
              </label>
              {design.backgroundPhoto && <>
                <label className="block">Aplicar a
                  <select className={field} value={design.backgroundPhoto.scope} onChange={(event) => {
                    const photo = design.backgroundPhoto;
                    if (photo) update("backgroundPhoto", { ...photo, scope: event.target.value === "cover" ? "cover" : "page" });
                  }}>
                    <option value="page">Toda la carta</option><option value="cover">Solo la portada</option>
                  </select>
                </label>
                <label className="block">Velo para leer el texto
                  <input type="range" min={0} max={100} value={design.backgroundPhoto.veil} className="block w-full" onChange={(event) => {
                    const photo = design.backgroundPhoto;
                    if (photo) update("backgroundPhoto", { ...photo, veil: Number(event.target.value) });
                  }} />
                </label>
                <button type="button" className={button} onClick={() => update("backgroundPhoto", undefined)}>Quitar foto</button>
              </>}
            </div>
            {advanced && (
              <div className="space-y-4 border-t border-border pt-4">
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
                        <input type="checkbox" checked={Boolean(block.free)} disabled={block.free?.locked} onChange={(event) => changeBlock({
                          ...block, ...(block.kind === "image" ? { placement: undefined } : {}),
                          free: event.target.checked ? { zone: design.canvasHeight ? "cover" : "footer", x: 50, y: 50, width: block.kind === "image" ? block.width : 60, size: 48, color: design.foreground } : undefined,
                        })} /> Colocar en el lienzo
                      </label>
                      {block.free && (
                        <>
                          <label className="block">Lienzo
                            <select className={field} value={block.free.zone ?? "cover"} disabled={block.free.locked} onChange={(event) => {
                              if (block.free) changeBlock({ ...block, free: { ...block.free, zone: event.target.value as MenuCanvasZone } });
                            }}>
                              <option value="cover" disabled={!design.canvasHeight}>Portada</option>
                              <option value="footer" disabled={!design.footerHeight}>Pie de carta</option>
                            </select>
                          </label>
                          {([["x", "Horizontal", 0, 100], ["y", "Vertical", 0, 100], ["width", "Ancho", 10, 100], ...(block.kind === "text" ? [["size", "Tamaño del texto", 12, 120] as const] : [])] as const).map(([key, label, min, max]) => (
                            <label key={key} className="block">{label} · {block.free?.[key]}
                              <input className="block w-full" type="range" min={min} max={max} value={block.free?.[key]} disabled={block.free?.locked}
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
                <summary className="cursor-pointer font-semibold">Visibilidad y orden de categorías</summary>
                <label className="mt-2 flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={!design.hideCategoryTitles} onChange={(event) => update("hideCategoryTitles", !event.target.checked)} />
                  Mostrar títulos de categorías
                </label>
                <ol className="mt-2 divide-y divide-border">
                  {categories.map((name, index) => (
                    <li className="flex items-center justify-between gap-2 py-2 text-sm" key={name}>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={!design.hiddenCategories?.includes(name)} onChange={(event) => update("hiddenCategories", event.target.checked
                          ? (design.hiddenCategories ?? []).filter((entry) => entry !== name)
                          : [...(design.hiddenCategories ?? []), name])} />
                        {name}
                      </label>
                      <span className="flex gap-1">
                        <button type="button" className={button} disabled={index === 0} aria-label={`Subir ${name}`} onClick={() => update("categories", move(categories, index, -1))}>Subir</button>
                        <button type="button" className={button} disabled={index === categories.length - 1} aria-label={`Bajar ${name}`} onClick={() => update("categories", move(categories, index, 1))}>Bajar</button>
                      </span>
                    </li>
                  ))}
                </ol>
              </details>
            )}
              </div>
            )}
            <div className="sticky bottom-0 z-10 flex flex-wrap gap-2 border-t border-border bg-card py-3">
              <button type="button" className={button} onClick={() => save(false)}>Guardar borrador</button>
              <button type="button" className={primary} onClick={() => save(true)}>Publicar diseño</button>
            </div>
            <p role="status" className="text-sm">{message}</p>
          </fieldset>
          <section className="min-w-0 rounded-2xl border border-border bg-card p-4 lg:sticky lg:top-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold">{isEditingCanvas && (design.canvasHeight || design.footerHeight) ? "Editar carta" : "Vista previa"}</h2>
              <div className="flex flex-wrap gap-1">
                <button type="button" className={button} disabled={pending || !history.length} onClick={undo}>Deshacer</button>
                <button type="button" className={button} disabled={pending || !future.length} onClick={redo}>Rehacer</button>
              </div>
              {advanced && <button type="button" aria-pressed={customerPreview} className={button} onClick={() => setCustomerPreview(!customerPreview)}>
                {customerPreview ? "Volver a editar" : "Vista cliente"}
              </button>}
              <button type="button" className={button} onClick={() => setMobile(!mobile)}>{mobile ? "Ver en ancho completo" : "Ver como en celular"}</button>
            </div>
            {isEditingCanvas && (design.canvasHeight || design.footerHeight) && <p className="mb-3 text-sm text-muted-foreground">Tocá un elemento para seleccionarlo. Arrastralo para moverlo o usá las esquinas para cambiar su tamaño.</p>}
            {isEditingCanvas && layers.length > 0 && (
              <fieldset className="mb-3 space-y-2 rounded-xl border border-border bg-muted/30 p-3" disabled={pending}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold">Capas del lienzo</h3>
                  <label className="flex items-center gap-1 text-xs">
                    <input type="checkbox" checked={centerGuides} onChange={(event) => setCenterGuides(event.target.checked)} />
                    Guías de centrado
                  </label>
                </div>
                <label className="block text-xs font-semibold">Elemento seleccionado
                  <select className={field} value={selectedLayer?.id ?? ""} onChange={(event) => setSelectedId(event.target.value || null)}>
                    <option value="">Elegí un elemento o tocalo en la carta</option>
                    {layers.map((layer, index) => layer.kind !== "menu" && (
                      <option key={layer.id} value={layer.id}>
                        {layer.free?.zone === "footer" ? "Pie" : "Portada"} · {layer.kind === "text" ? layer.text.slice(0, 42) || "Texto" : layer.alt || `Imagen ${index + 1}`}
                      </option>
                    ))}
                  </select>
                </label>
                {selectedLayer && selectedLayer.kind !== "menu" && selectedLayer.free && (
                  <>
                    <div className="flex flex-wrap gap-1">
                      <button type="button" className={button} disabled={selectedLayer.free.locked} onClick={() => arrangeLayer("front")}>Traer al frente</button>
                      <button type="button" className={button} disabled={selectedLayer.free.locked} onClick={() => arrangeLayer("back")}>Enviar al fondo</button>
                      <button type="button" className={button} disabled={design.blocks.length >= 20} onClick={duplicateLayer}>Duplicar</button>
                    </div>
                    <label className="flex items-center gap-1 text-xs">
                      <input type="checkbox" checked={Boolean(selectedLayer.free.locked)} onChange={(event) => changeLayer({ locked: event.target.checked })} />
                      Bloquear posición y tamaño
                    </label>
                    {selectedLayer.kind === "text" && (
                      <label className="block text-xs font-semibold">Texto
                        <textarea className={field} maxLength={500} value={selectedLayer.text}
                          onChange={(event) => changeBlock({ ...selectedLayer, text: event.target.value })} />
                      </label>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <label className="text-xs font-semibold">Giro · {selectedLayer.free.rotation ?? 0}°
                        <input className="block w-full" type="range" min={-180} max={180} disabled={selectedLayer.free.locked}
                          value={selectedLayer.free.rotation ?? 0} onChange={(event) => changeLayer({ rotation: Number(event.target.value) })} />
                      </label>
                      <label className="text-xs font-semibold">Opacidad · {selectedLayer.free.opacity ?? 100} %
                        <input className="block w-full" type="range" min={10} max={100} value={selectedLayer.free.opacity ?? 100}
                          onChange={(event) => changeLayer({ opacity: Number(event.target.value) })} />
                      </label>
                      {selectedLayer.kind === "text" && <>
                        <label className="text-xs font-semibold">Alineación
                          <select className={field} value={selectedLayer.free.align ?? "center"} onChange={(event) => changeLayer({ align: event.target.value as MenuPosition["align"] })}>
                            <option value="left">Izquierda</option><option value="center">Centro</option><option value="right">Derecha</option>
                          </select>
                        </label>
                        <label className="text-xs font-semibold">Grosor
                          <select className={field} value={selectedLayer.free.weight ?? "bold"} onChange={(event) => changeLayer({ weight: event.target.value === "bold" ? "bold" : "normal" })}>
                            <option value="normal">Normal</option><option value="bold">Negrita</option>
                          </select>
                        </label>
                      </>}
                    </div>
                  </>
                )}
              </fieldset>
            )}
            <div className={`mx-auto max-h-[72vh] overflow-auto rounded-xl border border-border ${mobile ? "max-w-[390px]" : "w-full"}`}>
              {!isEditingCanvas
                ? <DesignedBusinessMenu design={design} businessName={businessName} items={items} />
                : <MenuDesignCanvas design={design} businessName={businessName} items={items} onChange={(blocks) => update("blocks", blocks)}
                  disabled={pending} selected={selectedId} onSelect={setSelectedId} centerGuides={centerGuides} />}
            </div>
          </section>
        </div>
    </main>
  );
}
