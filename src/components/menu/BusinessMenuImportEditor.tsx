"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { importBusinessMenuItems } from "@/actions/importBusinessMenu";
import { menuDashboardPath } from "@/lib/businessMenus";
import { analyzeMenuFile } from "@/lib/analyzeMenuFile";
import { applyPdfPrices, readPdfPrices, type PdfPriceChanges } from "@/lib/menuPdfPriceEditor";
import type { ImportedMenuItem } from "@/lib/businessMenuImport";

const input = "mt-1 block w-full rounded-lg border border-border bg-background px-2.5 py-2";
const button = "rounded-lg border border-border bg-card px-3 py-2 font-semibold disabled:opacity-50";

export function BusinessMenuImportEditor({ establishmentId, menuId, selectedPdf, publishedPdf, publishedPrices, useParentPicker = false }: { establishmentId: string; menuId: string; selectedPdf?: File; publishedPdf?: string; publishedPrices?: PdfPriceChanges; useParentPicker?: boolean }) {
  const router = useRouter();
  const [rows, setRows] = useState<ImportedMenuItem[]>([]);
  const [review, setReview] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [source, setSource] = useState<{ url: string; name: string } | null>(null);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState("");
  const [confirming, setConfirming] = useState(false);
  const disabled = pending || importing;
  const draftKey = `descubre:menu-import:${menuId}`;
  const [restoredKey, setRestoredKey] = useState<string>();

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey) ?? "null");
      setRows(Array.isArray(saved?.rows) ? saved.rows : []);
      setReview(Array.isArray(saved?.review) ? saved.review : []);
    } catch {
      setRows([]);
      setReview([]);
    }
    setRestoredKey(draftKey);
  }, [draftKey]);

  useEffect(() => {
    if (restoredKey !== draftKey) return;
    try {
      if (rows.length || review.length) localStorage.setItem(draftKey, JSON.stringify({ rows, review }));
      else localStorage.removeItem(draftKey);
    } catch {
      // The draft remains available here when the browser disallows persistent storage.
    }
  }, [draftKey, restoredKey, rows, review]);

  function confirmReplacement() {
    return !rows.length || window.confirm("Hay platos en el borrador. ¿Querés reemplazarlos por los de otro PDF?");
  }

  useEffect(() => {
    return () => { if (source) URL.revokeObjectURL(source.url); };
  }, [source]);

  async function analyze(file: File, prices?: PdfPriceChanges) {
    setImporting(true);
    setMessage("");
    setConfirming(false);
    try {
      setProgress("Abriendo el archivo en este dispositivo…");
      const parsed = await analyzeMenuFile(file, setProgress);
      const url = URL.createObjectURL(file);
      setSource({ name: file.name, url });
      if (prices && Object.keys(prices).length) {
        const missing = applyPdfPrices(parsed.items, await readPdfPrices(url), prices);
        if (missing.length) parsed.warnings.push(`Revisá el precio de: ${missing.join(", ")}. Lo habías cambiado en el PDF y no pudimos pasarlo.`);
      }
      setWarnings(parsed.warnings);
      if (parsed.items.length) {
        setReview(parsed.review);
        setRows(parsed.items.map((item) => ({ ...item, id: crypto.randomUUID() })));
        setMessage(`${parsed.items.length} platos detectados. Revisalos antes de agregarlos.`);
      } else {
        if (!rows.length) setReview(parsed.review);
        setMessage("No se detectaron platos estructurados. Podés revisar el texto y agregar filas manualmente. Se conservó tu borrador.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No pudimos analizar el archivo.");
    } finally {
      setImporting(false);
    }
  }

  function update(id: string, value: Partial<ImportedMenuItem>) {
    setConfirming(false);
    setRows((current) => current.map((row) => row.id === id ? { ...row, ...value } : row));
  }

  function save() {
    start(async () => {
      try {
        const result = await importBusinessMenuItems(establishmentId, menuId, rows);
        if (result.error) {
          setMessage(result.error);
          return;
        }
        const added = result.added ?? 0;
        const skipped = result.skipped ?? 0;
        setMessage(`${added} platos agregados.${skipped ? ` ${skipped} coincidencias omitidas.` : ""} Podés seguir editando la carta.`);
        setRows([]);
        setReview([]);
        setWarnings([]);
        router.refresh();
        setConfirming(false);
      } catch {
        setMessage("No pudimos confirmar el guardado. Podés volver a intentar con este mismo borrador.");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-4">
        {!useParentPicker && <label className="block text-sm font-semibold">Archivo de origen
          <input type="file" accept=".pdf,application/pdf" className={input} disabled={disabled}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file && confirmReplacement()) void analyze(file);
            }} />
        </label>}
        {(selectedPdf || publishedPdf) && <button type="button" className={button + " mt-3"} disabled={disabled}
          onClick={async () => {
            if (!confirmReplacement()) return;
            if (selectedPdf) {
              await analyze(selectedPdf);
              return;
            }
            setImporting(true);
            setProgress("Abriendo el PDF publicado…");
            try {
              const response = await fetch(publishedPdf!);
              if (!response.ok) throw new Error();
              await analyze(new File([await response.blob()], "Carta publicada.pdf", { type: "application/pdf" }), publishedPrices);
            } catch {
              setMessage("No pudimos abrir el PDF publicado. Elegí el archivo en este dispositivo.");
              setImporting(false);
            }
          }}>{selectedPdf ? "Leer PDF seleccionado" : "Leer PDF publicado"}</button>}
        <p role="status" className="mt-2 text-sm text-muted-foreground">{importing ? progress || "Analizando archivo…" : message}</p>
      </div>
      {warnings.length > 0 && <ul className="rounded-lg bg-muted p-3 text-sm">{warnings.map((warning, i) => <li key={i}>{warning}</li>)}</ul>}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <section className="min-w-0 space-y-2 rounded-xl border border-border bg-card p-3">
          <h2 className="font-bold">Origen</h2>
          {source ? (
            <object type="application/pdf" data={source.url} className="h-[520px] w-full" aria-label={source.name}>
              <a href={source.url} target="_blank" rel="noreferrer">Abrir PDF</a>
            </object>
          ) : <p className="text-sm text-muted-foreground">El PDF se muestra acá después de leerlo.</p>}
          {review.length > 0 && (
            <details>
              <summary className="cursor-pointer text-sm font-semibold">{review.length} líneas por revisar</summary>
              <ul className="max-h-64 space-y-2 overflow-auto p-2 text-sm">
                {review.map((line, index) => <li key={`${index}-${line}`} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="break-words">{line}</span>
                  <button type="button" className={button} disabled={disabled || rows.length >= 400} onClick={() => {
                    setConfirming(false);
                    setRows((current) => [{ id: crypto.randomUUID(), name: line.slice(0, 120),
                      category: "Otros", price: null, description: "" }, ...current]);
                    setReview((current) => current.filter((_, i) => i !== index));
                  }}>Revisar como plato</button>
                </li>)}
              </ul>
            </details>
          )}
        </section>
        <section className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold">Borrador editable · {rows.length}</h2>
            <button type="button" className={button} disabled={disabled || rows.length >= 400} onClick={() => {
              setConfirming(false);
              setRows((current) => [{ id: crypto.randomUUID(), name: "", category: "Otros", description: "", price: null }, ...current]);
            }}>Agregar fila</button>
          </div>
          <form onSubmit={(event) => {
            event.preventDefault();
            if (confirming) save();
            else setConfirming(true);
          }}>
            <fieldset disabled={disabled} className="max-h-[550px] space-y-2 overflow-auto">
              {rows.map((row) => (
                <div className="grid gap-2 rounded-lg border border-border p-2 sm:grid-cols-2" key={row.id}>
                  <label className="text-xs font-semibold">Nombre del plato<input className={input} required minLength={2} maxLength={120} value={row.name} onChange={(e) => update(row.id, { name: e.target.value })} /></label>
                  <label className="text-xs font-semibold">Precio (ARS)<input className={input} type="number" min="0" max="99999999.99" step=".01" placeholder="Consultar" value={row.price ?? ""} onChange={(e) => update(row.id, { price: e.target.value === "" ? null : Number(e.target.value) })} /></label>
                  <label className="text-xs font-semibold">Categoría<input className={input} maxLength={80} value={row.category} onChange={(e) => update(row.id, { category: e.target.value })} /></label>
                  <label className="text-xs font-semibold">Descripción<input className={input} maxLength={500} value={row.description} onChange={(e) => update(row.id, { description: e.target.value })} /></label>
                  <button type="button" className={`${button} w-fit text-xs`} onClick={() => {
                    setConfirming(false);
                    setRows((current) => current.filter((item) => item.id !== row.id));
                  }}>Quitar del borrador</button>
                </div>
              ))}
            </fieldset>
            {rows.length > 0 && (
              <div className="mt-3 space-y-2">
                {confirming && <p className="text-sm">Se guardarán {rows.length} filas. {review.length ? `Quedan ${review.length} líneas sin incorporar. ` : ""}Los platos que ya existen en la misma categoría se omiten. Si la carta muestra un PDF o fotos, cuando termines de revisar andá a «Más opciones» y tocá «Cambiar tipo de carta».</p>}
                <button disabled={disabled} className="rounded-lg bg-primary px-3 py-2 font-semibold text-primary-foreground disabled:opacity-50">
                  {pending ? "Guardando…" : confirming ? "Confirmar importación" : "Agregar platos a la carta"}
                </button>
                {confirming && <button type="button" className={`${button} ml-2`} disabled={disabled} onClick={() => setConfirming(false)}>Volver a revisar</button>}
              </div>
            )}
          </form>
          <Link href={`${menuDashboardPath(establishmentId, menuId)}#editar-nombres-y-precios`} className="inline-block text-sm font-semibold text-primary">Ir a nombres y precios</Link>
        </section>
      </div>
    </div>
  );
}
