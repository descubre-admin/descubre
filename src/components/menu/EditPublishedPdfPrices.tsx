"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { MenuFileViewer } from "./MenuFileViewer";
import { createUpdatedMenuPdf, readPdfPrices, validPdfPrice, type PdfPrice, type PdfPriceChanges } from "@/lib/menuPdfPriceEditor";
import { menuFileLimit } from "@/lib/businessMenuFiles";

function searchText(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es").trim();
}

const priceFormat = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
function originalValue(spot: PdfPrice) {
  return spot.text.toLowerCase() === "consultar" ? "" : spot.text.replace(/^(?:\$|ARS)\s*/i, "").replaceAll(".", "");
}
function comparable(value: string) {
  return value === "" || !validPdfPrice.test(value) ? value : String(Number(value.replace(",", ".")));
}
function displayPrice(value: string) {
  return value === "" ? "Consultar" : `$${priceFormat.format(Number(value.replace(",", ".")))}`;
}

export function EditPublishedPdfPrices({ source, publishedUrl, saved, onPublish, onClose }: {
  source: string;
  publishedUrl: string;
  saved: PdfPriceChanges;
  onClose: () => void;
  onPublish: (file: File, changes: PdfPriceChanges) => Promise<void>;
}) {
  const [spots, setSpots] = useState<PdfPrice[]>([]);
  const [changes, setChanges] = useState(saved);
  const [preview, setPreview] = useState<{ file: File; url: string }>();
  const [working, setWorking] = useState(true);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [showMobilePdf, setShowMobilePdf] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [message, setMessage] = useState("");
  const field = "w-full rounded-lg border border-border bg-background px-3 py-2";
  const action = "inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold disabled:opacity-50";
  const primary = "inline-flex min-h-11 items-center justify-center rounded-xl bg-[#087781] px-4 py-2 text-sm font-bold text-white enabled:hover:bg-[#06646d] disabled:opacity-50";

  useEffect(() => {
    let live = true;
    readPdfPrices(source).then((values) => {
      if (live) setSpots(values);
    }).catch((error) => {
      if (live) setMessage(error instanceof Error ? error.message : "No pudimos leer el PDF.");
    }).finally(() => {
      if (live) setWorking(false);
    });
    return () => { live = false; };
  }, [source]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview.url);
  }, [preview]);

  const pendingSpots = spots.filter((spot) => comparable(changes[spot.id] ?? originalValue(spot))
    !== comparable(saved[spot.id] ?? originalValue(spot)));
  const pendingCount = pendingSpots.length;

  useEffect(() => {
    if (!pendingCount) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [pendingCount]);

  async function makePreview() {
    if (!Object.values(changes).every((value) => validPdfPrice.test(value))) {
      setMessage("Revisá los precios. Escribilos sin símbolo ni separador de miles, por ejemplo 7500.");
      return;
    }
    setWorking(true);
    setMessage("");
    try {
      const file = await createUpdatedMenuPdf(source, spots, changes);
      if (file.size > menuFileLimit) throw new Error("El PDF actualizado supera los 4 MB. Probá con una carta de menos páginas.");
      setPreview({ file, url: URL.createObjectURL(file) });
      setShowMobilePdf(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No pudimos preparar el PDF.");
    } finally {
      setWorking(false);
    }
  }

  const terms = searchText(query).split(/\s+/).filter(Boolean);
  const categories = [...new Set(spots.flatMap(({ category }) => category ? [category] : []))];
  const filtered = spots.filter(({ name, category }) => {
    const text = searchText(`${name} ${category ?? ""}`);
    return (!categoryFilter || categoryFilter === category) && terms.every((term) => text.includes(term));
  });
  const changedIds = new Set(pendingSpots.map(({ id }) => id));
  const pendingText = pendingCount === 1 ? "1 cambio pendiente" : `${pendingCount} cambios pendientes`;

  async function publish() {
    if (!preview) return;
    setWorking(true);
    setMessage("");
    try {
      await onPublish(preview.file, changes);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No pudimos publicar el PDF.");
    } finally {
      setWorking(false);
    }
  }

  return <section className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
    <div className="min-w-0 rounded-2xl border border-border bg-card">
      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xl font-bold">{preview ? "Revisá los precios" : "Editar precios del PDF"}</h3>
          <button type="button" disabled={working} className={action} onClick={() => pendingCount ? setConfirmClose(true) : onClose()}>
            Cerrar editor
          </button>
        </div>
        {confirmClose ? <div role="alert" className="space-y-3 rounded-xl border border-border bg-muted/40 p-4 text-sm">
          <p>Tenés cambios de precio sin publicar.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} onClick={() => setConfirmClose(false)}>Seguir editando</button>
            <button type="button" className={action} onClick={onClose}>Descartar cambios</button>
          </div>
        </div> : preview ? <ul className="divide-y divide-border rounded-xl border border-border">
          {pendingSpots.map((spot) => <li className="flex flex-wrap items-baseline justify-between gap-2 p-3 text-sm" key={spot.id}>
            <span className="font-semibold">{spot.name}
              <small className="block font-normal text-muted-foreground">{spot.category ?? "Categoría sin identificar"} · Pág. {spot.page}</small>
            </span>
            <strong className="tabular-nums">{displayPrice(saved[spot.id] ?? originalValue(spot))} → {displayPrice(changes[spot.id] ?? originalValue(spot))}</strong>
          </li>)}
        </ul> : spots.length > 0 && <>
          <label className="relative block">
            <span className="sr-only">Buscar por plato o categoría</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input type="search" className={field + " min-h-11 pl-10"} placeholder="Buscar plato o categoría"
              value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          {categories.length > 0 && <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Filtrar por categoría">
            {["", ...categories].map((category) => <button key={category} type="button" aria-pressed={categoryFilter === category}
              onClick={() => setCategoryFilter(category)}
              className={`min-h-10 shrink-0 rounded-full border border-border px-3 text-sm font-semibold ${categoryFilter === category ? "bg-[#087781] text-white" : "bg-card text-foreground"}`}>
              {category || "Todas"}
            </button>)}
          </div>}
          <div className="overflow-hidden rounded-xl border border-border">
            <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3 bg-muted px-3 py-2 text-sm font-semibold sm:grid-cols-[minmax(0,1fr)_9rem]">
              <span>Plato</span><span>Precio (ARS)</span>
            </div>
            <div className="max-h-[50vh] divide-y divide-border overflow-y-auto">
              {filtered.map((spot) => {
                const changed = changedIds.has(spot.id);
                return <label key={spot.id} className={`grid grid-cols-[minmax(0,1fr)_7rem] items-center gap-3 px-3 py-3 sm:grid-cols-[minmax(0,1fr)_9rem] ${changed ? "bg-teal-500/10" : "bg-card"}`}>
                  <span className="min-w-0 break-words text-sm font-semibold">{spot.name}
                    <small id={`pdf-price-category-${spot.id}`} className="mt-0.5 block font-normal text-muted-foreground">
                      {spot.category ?? "Categoría sin identificar"} · Pág. {spot.page}
                    </small>
                  </span>
                  <span>
                    <input className={field + " min-h-10 text-base tabular-nums " + (changed ? "border-[#087781]" : "")}
                      disabled={working} inputMode="decimal" aria-label={`Precio PDF de ${spot.name}, página ${spot.page}`}
                      aria-describedby={`pdf-price-category-${spot.id}`} placeholder="Consultar" value={changes[spot.id] ?? originalValue(spot)}
                      onChange={(event) => {
                        const value = event.target.value;
                        setChanges((current) => ({ ...current, [spot.id]: value }));
                      }} />
                    {changed && <small className="mt-1 block text-muted-foreground">Antes: <s>{displayPrice(saved[spot.id] ?? originalValue(spot))}</s></small>}
                  </span>
                </label>;
              })}
              {!filtered.length && <p className="p-4 text-sm text-muted-foreground">No encontramos platos con esa búsqueda.</p>}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Escribí el precio sin separador de miles. Dejalo vacío para mostrar «Consultar».</p>
        </>}
        <p role="status" className="text-sm">{working ? "Procesando PDF…" : message || (!spots.length ? "No encontramos precios de texto vinculados a platos en este PDF." : "")}</p>
      </div>
      {spots.length > 0 && !confirmClose && <div className="sticky bottom-[env(safe-area-inset-bottom)] z-20 flex flex-wrap items-center justify-between gap-2 rounded-b-2xl border-t border-border bg-card p-3 shadow-[0_-5px_14px_-12px_#102a4280] sm:p-4">
        {preview ? <>
          <button type="button" disabled={working} className={action} onClick={() => { setPreview(undefined); setShowMobilePdf(false); }}>Volver a editar</button>
          <button type="button" className={primary} disabled={working} onClick={publish}>Publicar PDF en el QR</button>
        </> : <>
          <span className="text-sm font-semibold text-muted-foreground">{pendingCount ? pendingText : "Sin cambios pendientes"}</span>
          <button type="button" className={primary} disabled={working || !pendingCount} onClick={makePreview}>Revisar y publicar</button>
        </>}
      </div>}
    </div>
    {!confirmClose && <aside className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold">{preview ? "Vista previa del PDF" : "PDF publicado"}</h3>
        <button type="button" className={action + " lg:hidden"} aria-expanded={showMobilePdf} onClick={() => setShowMobilePdf(!showMobilePdf)}>
          {showMobilePdf ? "Ocultar PDF" : "Ver PDF"}
        </button>
      </div>
      <div className={`mt-3 max-h-[70vh] overflow-auto rounded-xl ${showMobilePdf ? "block" : "hidden"} lg:block`}>
        <MenuFileViewer urls={[preview?.url ?? publishedUrl]} pdf />
      </div>
    </aside>}
  </section>;
}
