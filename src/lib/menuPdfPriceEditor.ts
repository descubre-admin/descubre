import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";

export type PdfPrice = { id: string; page: number; name: string; category?: string; text: string; x: number; y: number; width: number; height: number; operator: number };
export type PdfPriceChanges = Record<string, string>;
type JpegPage = { data: Uint8Array; width: number; height: number; pdfWidth: number; pdfHeight: number };

const priceText = /^(?:(?:\$\s*|ARS\s+)(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?|Consultar)$/i;
const format = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
export const validPdfPrice = /^(?:\d{1,8}(?:[,.]\d{1,2})?)?$/;

async function loadPdf(url: string) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/menu-import-assets/pdf.worker.min.mjs";
  return { task: pdfjs.getDocument({ url, useSystemFonts: true }) };
}

async function findPrices(pdf: PDFDocumentProxy): Promise<PdfPrice[]> {
  if (pdf.numPages > 12) throw new Error("Podés editar PDFs de hasta 12 páginas.");
  const positions: PdfPrice[] = [];
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    try {
      if (page.rotate !== 0) continue;
      const { items } = await page.getTextContent();
      const text = items.flatMap((item, index) => {
        if (!("str" in item) || !item.str.trim() || item.dir !== "ltr" || Math.abs(item.transform[1]) > 0.05) return [];
        const [, , , , x, y] = item.transform;
        return [{ text: item.str.trim(), x, y, width: item.width, height: item.height, operator: index }];
      });
      const headings = text.filter(({ text: title }) => title.length >= 3 && title.length <= 45
        && /^\p{Lu}+(?:[\s-]+\p{Lu}+)*$/u.test(title)
        && !/^(MENÚ|MENU|CARTA|BUEN PROVECHO)$/u.test(title));
      for (const price of text) {
        if (!priceText.test(price.text) || price.height < 4) continue;
        const name = text.filter((part) => !priceText.test(part.text) && part.x + part.width <= price.x - 3
          && price.x - part.x < 360 && Math.abs(part.y - price.y) <= 1.7)
          .sort((a, b) => b.x - a.x)[0];
        if (!name || name.text.length > 120 || name.text.length < 2) continue;
        const heading = headings.filter((entry) => entry.y > name.y && Math.abs(entry.x - name.x) <= 28
          && entry.height >= name.height * 1.15).sort((a, b) => a.y - b.y)[0];
        positions.push({ ...price, id: `${number}:${price.operator}`, page: number, name: name.text,
          category: heading?.text });
      }
    } finally {
      page.cleanup();
    }
  }
  return positions;
}

export async function readPdfPrices(url: string) {
  const { task } = await loadPdf(url);
  try {
    return await findPrices(await task.promise);
  } finally {
    await task.destroy();
  }
}

function originalPdfPrice(spot: PdfPrice) {
  return /^consultar$/i.test(spot.text) ? null
    : Number(spot.text.replace(/^(?:\$|ARS)\s*/i, "").replaceAll(".", "").replace(",", "."));
}

/** El precio que hoy se ve en el PDF. Nada si dice «Consultar». */
export function currentPdfPrice(spot: PdfPrice, changes: PdfPriceChanges) {
  if (!Object.hasOwn(changes, spot.id)) return originalPdfPrice(spot);
  return changes[spot.id] === "" ? null : Number(changes[spot.id].replace(",", "."));
}

/** Pasa los precios editados en el PDF a los platos leídos del original. Devuelve los que no encontró. */
export function applyPdfPrices(items: { name: string; category: string; price: number | null }[], spots: PdfPrice[], changes: PdfPriceChanges) {
  const used = new Set<number>();
  const missing: string[] = [];
  const key = (value: string) => value.toLocaleLowerCase("es").replace(/[\s.]+/g, " ").trim();
  for (const spot of spots) {
    const original = originalPdfPrice(spot);
    const matches = items.flatMap((item, index) => !used.has(index) && item.price === original
      && key(item.name) === key(spot.name) ? [index] : []);
    const index = matches.find((entry) => items[entry].category === spot.category) ?? matches[0];
    const changed = Object.hasOwn(changes, spot.id);
    if (index === undefined) {
      if (changed) missing.push(spot.name);
      continue;
    }
    used.add(index);
    if (changed) items[index].price = currentPdfPrice(spot, changes);
  }
  return missing;
}

function replacePrice(context: CanvasRenderingContext2D, spot: PdfPrice, value: string, page: PDFPageProxy, scale: number) {
  const viewport = page.getViewport({ scale });
  const [x, baseline] = viewport.convertToViewportPoint(spot.x, spot.y);
  const font = spot.height * scale;
  const right = x + spot.width * scale;
  const label = value === "" ? "Consultar" : `$${format.format(Number(value.replace(",", ".")))}`;
  context.font = `700 ${font}px Arial, sans-serif`;
  context.textAlign = "right";
  context.textBaseline = "alphabetic";
  // Permit a slightly wider number while keeping the paint inside the price column.
  const width = Math.max(right - x, Math.min(context.measureText(label).width, right - x + 11 * scale));
  const x0 = Math.max(0, Math.floor(right - width - scale));
  const x1 = Math.min(context.canvas.width - 1, Math.ceil(right + scale));
  const y0 = Math.max(0, Math.floor(baseline - font * 0.88));
  const y1 = Math.min(context.canvas.height - 1, Math.ceil(baseline + font * 0.20));
  const patch = context.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  const stride = patch.width * 4;
  let ink = [36, 45, 50];
  let darkness = 145;
  for (let y = 1; y < patch.height - 1; y++) {
    for (let xx = 0; xx < stride; xx += 4) {
      const i = y * stride + xx;
      const {data} = patch;
      const luminance = (data[i] + data[i + 1] + data[i + 2]) / 3;
      if (luminance < darkness) {
        darkness = luminance;
        ink = [data[i], data[i + 1], data[i + 2]];
      }
    }
  }
  for (let y = 1; y < patch.height - 1; y++) {
    const fraction = y / (patch.height - 1);
    for (let xx = 0; xx < stride; xx += 4) {
      for (let channel = 0; channel < 3; channel++) {
        const i = xx + channel;
        patch.data[y * stride + i] = Math.round(patch.data[i] * (1 - fraction) + patch.data[(patch.height - 1) * stride + i] * fraction);
      }
    }
  }
  context.putImageData(patch, x0, y0);
  context.fillStyle = `rgb(${ink.join(",")})`;
  context.fillText(label, right, baseline, width);
}

function encodePdf(pages: JpegPage[]): Blob {
  const bytes = new TextEncoder();
  const chunks: BlobPart[] = [];
  const offsets: number[] = [0];
  let offset = 0;
  function push(value: string | Uint8Array) {
    const part = typeof value === "string" ? bytes.encode(value) : value;
    chunks.push(new Uint8Array(part));
    offset += part.byteLength;
  }
  function object(id: number, contents: string, stream?: Uint8Array) {
    offsets[id] = offset;
    push(`${id} 0 obj\n${contents}\n`);
    if (stream) {
      push("stream\n"); push(stream); push("\nendstream\n");
    }
    push("endobj\n");
  }
  push("%PDF-1.4\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`);
  pages.forEach((page, i) => {
    const id = 3 + i * 3;
    const width = page.pdfWidth.toFixed(3);
    const height = page.pdfHeight.toFixed(3);
    object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Img ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R >>`);
    object(id + 1, `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.data.length} >>`, page.data);
    const paint = bytes.encode(`q\n${width} 0 0 ${height} 0 0 cm\n/Img Do\nQ\n`);
    object(id + 2, `<< /Length ${paint.length} >>`, paint);
  });
  const xref = offset;
  push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (const start of offsets.slice(1)) push(`${String(start).padStart(10, "0")} 00000 n \n`);
  push(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, { type: "application/pdf" });
}

export async function createUpdatedMenuPdf(url: string, prices: PdfPrice[], changes: PdfPriceChanges) {
  const { task } = await loadPdf(url);
  const canvas = window.document.createElement("canvas");
  try {
    const pdf = await task.promise;
    const frames: JpegPage[] = [];
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(2.3, 1500 / base.width, 7100 / base.height,
        Math.sqrt(8_000_000 / (base.width * base.height)));
      const viewport = page.getViewport({ scale });
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvas, viewport, background: "white" }).promise;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("No pudimos dibujar el PDF.");
      for (const spot of prices) {
        if (spot.page === number && Object.hasOwn(changes, spot.id)) replacePrice(context, spot, changes[spot.id], page, scale);
      }
      const jpeg = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error("No pudimos preparar la página.")), "image/jpeg", 0.91));
      frames.push({ data: new Uint8Array(await jpeg.arrayBuffer()), width: canvas.width, height: canvas.height,
        pdfWidth: base.width, pdfHeight: base.height });
      canvas.width = canvas.height = 0;
      page.cleanup();
    }
    return new File([encodePdf(frames)], "carta-actualizada.pdf", { type: "application/pdf" });
  } finally {
    canvas.width = canvas.height = 0;
    await task.destroy();
  }
}
