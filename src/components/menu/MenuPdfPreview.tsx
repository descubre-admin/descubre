"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";

function PdfPage({ document, number, fallbackUrl }: { document: PDFDocumentProxy; number: number; fallbackUrl?: string }) {
  const container = useRef<HTMLLIElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(number === 1);
  const [size, setSize] = useState<{ width: number; height: number }>();
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    document.getPage(number).then((page) => {
      if (!cancelled) setSize(page.getViewport({ scale: 1 }));
    }).catch(() => {
      if (!cancelled) setStatus("error");
    });
    return () => { cancelled = true; };
  }, [document, number]);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (!entry.isIntersecting) setStatus((current) => current === "error" ? current : "loading");
    }, { rootMargin: "650px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (!visible || !element) return;
    let cancelled = false;
    let render: ReturnType<Awaited<ReturnType<PDFDocumentProxy["getPage"]>>["render"]> | undefined;
    async function draw(target: HTMLCanvasElement) {
      try {
        const page = await document.getPage(number);
        if (cancelled) return;
        const natural = page.getViewport({ scale: 1 });
        const scale = Math.min(1600 / natural.width, 7800 / natural.height,
          Math.sqrt(8_000_000 / (natural.width * natural.height)));
        const viewport = page.getViewport({ scale });
        target.width = Math.ceil(viewport.width);
        target.height = Math.ceil(viewport.height);
        render = page.render({ canvas: target, viewport });
        await render.promise;
        if (!cancelled) setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }
    void draw(element);
    return () => {
      cancelled = true;
      render?.cancel();
    };
  }, [document, number, visible]);

  return <li ref={container} className={`relative overflow-hidden bg-white ${fallbackUrl ? "" : "rounded-xl"}`}
    style={status !== "error" && size ? { aspectRatio: `${size.width} / ${size.height}` } : undefined}>
    {visible && <canvas ref={canvas} role="img" aria-label={`Carta, página ${number}`}
      style={{ display: status === "ready" ? "block" : "none", width: "100%", height: "auto" }} />}
    {visible && status === "loading" && <p role="status" className="p-4 text-sm text-muted-foreground">Cargando página {number}…</p>}
    {status === "error" && <p className="p-4 text-sm text-muted-foreground">No se pudo mostrar la página {number}.{" "}
      {fallbackUrl ? <a className="underline" href={fallbackUrl}>Abrir PDF</a> : "Podés abrir el PDF original."}</p>}
  </li>;
}

export function MenuPdfPreview({ url, onlyPages = false }: { url: string; onlyPages?: boolean }) {
  const [zoom, setZoom] = useState(false);
  const [document, setDocument] = useState<PDFDocumentProxy>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    let destroy: (() => Promise<void>) | undefined;
    async function load() {
      try {
        const pdfjs = await import("pdfjs-dist");
        if (cancelled) return;
        pdfjs.GlobalWorkerOptions.workerSrc = "/menu-import-assets/pdf.worker.min.mjs";
        const task = pdfjs.getDocument({ url, useSystemFonts: true });
        destroy = () => task.destroy();
        const loaded = await task.promise;
        if (!cancelled) setDocument(loaded);
      } catch {
        if (!cancelled) setFailed(true);
      }
    }
    void load();
    return () => {
      cancelled = true;
      void destroy?.().catch(() => undefined);
    };
  }, [url]);

  if (failed) return <p role="status" className="text-sm text-muted-foreground">
    No pudimos cargar la carta.{" "}
    {onlyPages ? <a className="underline" href={url}>Abrir PDF</a> : "Usá «Abrir PDF» para ver la carta."}
  </p>;
  if (!document) return <p role="status" className="text-sm text-muted-foreground">Cargando carta…</p>;

  const pages = Array.from({ length: document.numPages }, (_, index) =>
    <PdfPage key={index} document={document} number={index + 1} fallbackUrl={onlyPages ? url : undefined} />);
  if (onlyPages) return <ol aria-label="Páginas de la carta">{pages}</ol>;

  return <>
    <button type="button" onClick={() => setZoom(!zoom)} aria-pressed={zoom}
      className="rounded-lg border border-border px-3 py-1.5 text-sm font-semibold">
      {zoom ? "Ajustar al ancho" : "Ampliar carta"}
    </button>
    <div style={{ overflowX: "auto" }} tabIndex={zoom ? 0 : undefined} aria-label={zoom ? "Carta ampliada, desplazamiento horizontal" : undefined}>
      <ol className="space-y-3" aria-label="Páginas de la carta" style={{ width: zoom ? "160%" : "100%" }}>
        {pages}
      </ol>
    </div>
  </>;
}
