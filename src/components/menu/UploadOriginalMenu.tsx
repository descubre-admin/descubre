"use client";

import { useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { MenuFileViewer } from "@/components/menu/MenuFileViewer";
import { menuDashboardPath, publicMenuPath } from "@/lib/businessMenus";
import { menuFileLimit, validMenuFileSelection } from "@/lib/businessMenuFiles";
import type { PdfPriceChanges } from "@/lib/menuPdfPriceEditor";
import { optimizeCatalogImage } from "@/utils/catalogImageOptimization";

const PdfPriceEditor = dynamic(() => import("./EditPublishedPdfPrices").then((module) => module.EditPublishedPdfPrices));
const ImportEditor = dynamic(() => import("./BusinessMenuImportEditor").then((module) => module.BusinessMenuImportEditor));

export function UploadOriginalMenu({ establishmentId, menuId, severalMenus = false, menuVisible = true, published, hasFile = published, publishedPdf, pdfPath, sourcePdf, pdfPrices, itemCount = 0, businessPublished = true, fileUrls = [], editablePreview, children }: {
  establishmentId: string;
  menuId: string;
  severalMenus?: boolean;
  menuVisible?: boolean;
  published: boolean;
  hasFile?: boolean;
  publishedPdf?: string;
  pdfPath?: string;
  sourcePdf?: string;
  pdfPrices?: PdfPriceChanges;
  itemCount?: number;
  businessPublished?: boolean;
  fileUrls?: string[];
  editablePreview?: ReactNode;
  children?: ReactNode;
}) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [urls, setUrls] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [editingPdf, setEditingPdf] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [switchTo, setSwitchTo] = useState<"file" | "editable">();
  const [convert, setConvert] = useState(false);
  const [openedConverter, setOpenedConverter] = useState(false);
  const publicationKey = JSON.stringify([published, hasFile, publishedPdf, itemCount]);
  const [publication, setPublication] = useState<{ key: string; mode: "pdf" | "photos" | "editable" }>();
  const mode = publication?.key === publicationKey
    ? publication.mode : (published ? (publishedPdf ? "pdf" : "photos") : "editable");
  const live = mode !== "editable";
  const shows = severalMenus ? "Esta carta muestra" : "Tu QR muestra";
  const empty = !live && !itemCount;
  const pdf = files[0]?.type === "application/pdf";
  const primary = "inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50";
  const button = "rounded-xl border border-border px-3 py-2 text-sm font-semibold disabled:opacity-50";

  useEffect(() => {
    const previews = files.map((file) => URL.createObjectURL(file));
    setUrls(previews);
    return () => previews.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  async function choose(selected: File[]) {
    if (!validMenuFileSelection(selected)) {
      setMessage("Elegí un PDF o hasta 10 fotos JPG, PNG o WebP.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const ready = selected[0].type === "application/pdf" ? selected
        : await Promise.all(selected.map(async (file) => (await optimizeCatalogImage(file)).file));
      if (ready.reduce((sum, file) => sum + file.size, 0) > menuFileLimit) {
        setMessage("La carta supera los 4 MB. Exportá una versión más liviana o elegí menos fotos.");
        return;
      }
      setFiles(ready);
    } catch {
      setMessage("No pudimos preparar las fotos. Elegí archivos que puedas abrir en tu dispositivo.");
    } finally {
      setBusy(false);
    }
  }

  async function changePublication(action: "upload" | "file" | "editable") {
    setBusy(true);
    setMessage("");
    const form = new FormData();
    const upload = action === "upload";
    if (upload) files.forEach((file) => form.append("files", file));
    try {
      const response = await fetch(`/api/menu-archivo/${establishmentId}?carta=${menuId}`, {
        method: upload ? "POST" : "PATCH",
        headers: upload ? undefined : { "Content-Type": "application/json" },
        body: upload ? form : JSON.stringify({ showFile: action === "file" }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? "No pudimos guardar el cambio. Probá de nuevo.");
      setPublication({
        key: publicationKey,
        mode: action === "editable" ? "editable" : (upload ? pdf : !!publishedPdf) ? "pdf" : "photos",
      });
      setFiles([]);
      setUploadOpen(false);
      setConvert(false);
      setSwitchTo(undefined);
      setMessage(!menuVisible ? "Listo. Los clientes la van a ver cuando muestres esta carta." : action !== "editable" ? "Tu QR ya abre esta carta." : "Tu QR vuelve a mostrar los platos de la carta editable.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No pudimos guardar el cambio.");
    } finally {
      setBusy(false);
    }
  }

  async function publishPdfRevision(file: File, changes: PdfPriceChanges) {
    if (!pdfPath) throw new Error("Recargá la página para editar el PDF publicado.");
    const form = new FormData();
    form.append("files", file);
    form.append("expectedPdf", pdfPath);
    form.append("pdfPrices", JSON.stringify(changes));
    const response = await fetch(`/api/menu-archivo/${establishmentId}?carta=${menuId}`, { method: "POST", body: form });
    if (!response.ok) {
      const result = await response.json().catch(() => null);
      throw new Error(result?.error ?? "No pudimos publicar el PDF actualizado.");
    }
    setEditingPdf(false);
    setPublication({ key: publicationKey, mode: "pdf" });
    setMessage(menuVisible ? "El mismo QR ya abre el PDF actualizado." : "PDF actualizado. Los clientes lo van a ver cuando muestres esta carta.");
    router.refresh();
  }

  return <>
    <section aria-label="Carta que abre el QR" className={`mt-5 ${editingPdf ? "" : "rounded-2xl border border-border bg-card p-4 sm:p-5"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className={editingPdf && mode === "pdf" && businessPublished
        ? "inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-bold text-emerald-700 dark:text-emerald-300"
        : "text-lg font-black"}>
        {editingPdf && mode === "pdf" && businessPublished && <span aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />}
        {!businessPublished ? "Tu negocio aún no está publicado" :
          mode === "pdf" ? (editingPdf ? "PDF publicado" : `${shows}: PDF`) :
          mode === "photos" ? `${shows}: fotos de la carta` :
          itemCount ? `${shows}: carta editable` : severalMenus ? "Esta carta todavía está vacía" : "Tu QR todavía no tiene una carta"}
      </h2>
      {editingPdf && businessPublished && live && <a className={button} href={publicMenuPath(establishmentId, severalMenus ? menuId : undefined)} target="_blank" rel="noopener noreferrer">Ver carta publicada</a>}
      </div>
      {!editingPdf && <div className="mt-3 flex flex-wrap items-start gap-2">
        {mode === "pdf" && sourcePdf && pdfPath ? (
          <button type="button" className={primary} disabled={busy} onClick={() => setEditingPdf(true)}>Editar precios</button>
        ) : (!live && itemCount > 0) ? (
          <a className={primary} href="#editar-nombres-y-precios">Editar platos y precios</a>
        ) : (
          <button type="button" className={primary} disabled={busy} onClick={() => setUploadOpen(true)}>
            {empty ? "Subir mi carta" : mode === "photos" ? "Reemplazar fotos" : "Reemplazar PDF"}
          </button>
        )}
        {empty && !createOpen && <button type="button" className={button} onClick={() => setCreateOpen(true)}>Crear carta desde cero</button>}
        {!empty && businessPublished && <a className={button} href={publicMenuPath(establishmentId, severalMenus ? menuId : undefined)}
          target="_blank" rel="noopener noreferrer">Ver carta</a>}
        {!live && itemCount > 0 && <a className={button} href={menuDashboardPath(establishmentId, menuId, "/design")}>Personalizar diseño</a>}
        {mode === "pdf" && sourcePdf && <button type="button" className={button} disabled={busy} onClick={() => setUploadOpen(true)}>Reemplazar PDF</button>}
        {(!empty || hasFile) && <details>
          <summary className={button + " cursor-pointer"}>Más opciones</summary>
          <div className="mt-2 flex flex-wrap gap-2">
            {!live && !empty && <button type="button" className={button} onClick={() => setUploadOpen(true)}>Subir PDF o fotos</button>}
            {((live && itemCount > 0 && editablePreview) || (!live && hasFile && fileUrls.length > 0))
              && <button type="button" className={button} disabled={busy}
                onClick={() => setSwitchTo(live ? "editable" : "file")}>Cambiar tipo de carta</button>}
            {mode === "pdf" && publishedPdf && <button type="button" className={button} disabled={busy}
              onClick={() => { setUploadOpen(true); setOpenedConverter(true); setConvert(true); }}>Convertir a carta editable</button>}
            <a className={button} href="/dashboard/qr">Mi QR</a>
          </div>
        </details>}
      </div>}
      {!editingPdf && switchTo && <section className="mt-4 space-y-3 rounded-xl border border-border p-3">
        <h3 className="font-bold">{switchTo === "editable" ? "Vista previa de la carta editable" : publishedPdf ? "Vista previa del PDF guardado" : "Vista previa de las fotos guardadas"}</h3>
        <p className="text-sm">Esto es lo que abrirá el mismo QR si confirmás el cambio.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={primary} disabled={busy} onClick={() => changePublication(switchTo)}>Confirmar cambio en el QR</button>
          <button type="button" className={button} disabled={busy} onClick={() => setSwitchTo(undefined)}>Cancelar</button>
        </div>
        <div className="max-h-[55vh] overflow-auto">
          {switchTo === "editable" ? editablePreview : <MenuFileViewer urls={fileUrls} pdf={!!publishedPdf} />}
        </div>
      </section>}
      {editingPdf && sourcePdf && pdfPath && <PdfPriceEditor key={pdfPath} source={sourcePdf}
        publishedUrl={publishedPdf ?? sourcePdf} saved={pdfPrices ?? {}} onClose={() => setEditingPdf(false)} onPublish={publishPdfRevision} />}
      <p role="status" className="text-sm">{busy ? "Procesando…" : message}</p>
    </section>
    {uploadOpen && !editingPdf && <section className="mt-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-black">{live ? "Reemplazar archivo de la carta" : "Subir la carta que ya tengo"}</h2>
        <button type="button" className={button} disabled={busy} onClick={() => setUploadOpen(false)}>Cerrar carga</button>
      </div>
    <div className="mt-4 space-y-4">
      <p className="text-sm text-muted-foreground">
        Sacá una foto por página o descargá tu carta de Canva como PDF. El QR mostrará el archivo tal como lo subas.
      </p>
      <label className="block text-sm font-semibold">Elegí un PDF o hasta 10 fotos · 4 MB en total
        <input type="file" disabled={busy} multiple accept="application/pdf,image/jpeg,image/png,image/webp"
          className="mt-2 block w-full rounded-xl border border-border p-2"
          onChange={(event) => {
            const selected = Array.from(event.currentTarget.files ?? []);
            event.currentTarget.value = "";
            if (selected.length) void choose(selected);
          }} />
      </label>
      {files.length > 0 && <div className="space-y-3">
        {!pdf && files.length > 1 && <ol className="space-y-2">{files.map((file, index) =>
          <li key={urls[index] ?? index} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="break-all">Página {index + 1} · {file.name}</span>
            <button type="button" className={button} disabled={busy || index === 0} onClick={() => {
              const reordered = [...files];
              [reordered[index - 1], reordered[index]] = [reordered[index], reordered[index - 1]];
              setFiles(reordered);
            }}>Subir una posición</button>
            <button type="button" className={button} disabled={busy} onClick={() => setFiles(files.filter((_, i) => i !== index))}>Quitar</button>
          </li>)}</ol>}
        <h2 className="font-bold">Vista previa</h2>
        {urls.length > 0 && <MenuFileViewer urls={urls} pdf={pdf} />}
        <button type="button" className="rounded-xl bg-primary px-4 py-2.5 font-bold text-primary-foreground disabled:opacity-50"
          disabled={busy} onClick={() => changePublication("upload")}>Publicar tal cual</button>
      </div>}
      {(pdf || convert) && <div className="space-y-3 border-t border-border pt-4">
        <button type="button" className={button} aria-expanded={convert} onClick={() => { setOpenedConverter(true); setConvert(!convert); }}>
          {convert ? "Ocultar conversión" : "Convertir PDF en carta editable"}
        </button>
        {convert && !pdf && !publishedPdf && <p className="text-sm">Elegí un PDF en el selector de arriba.</p>}
        <div hidden={!convert}>
          {openedConverter && <ImportEditor establishmentId={establishmentId} menuId={menuId}
            selectedPdf={pdf ? files[0] : undefined} publishedPdf={sourcePdf ?? publishedPdf} publishedPrices={pdfPrices} useParentPicker />}
        </div>
      </div>}
    </div>
    </section>}
    {!live && (itemCount > 0 || createOpen) && children}
  </>;
}
