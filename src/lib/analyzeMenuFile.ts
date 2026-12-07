import type { ImportedMenuItem } from "./businessMenuImport";

type MenuRow = Omit<ImportedMenuItem, "id">;
type Line = { x: number; y: number; right: number; size: number; text: string };

const pricePattern = /\s+(?:(?:\$\s*|ARS\s+)((?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?)|(Consultar)|(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?))\s*$/i;

export function parsePdfMenuLines(lines: Line[]) {
  const standalonePrices = lines.filter(({ text }) => pricePattern.test(` ${text}`));
  const pairedPrices = new Map<Line, string>();
  const consumedPrices = new Set<Line>();
  for (const price of standalonePrices) {
    const name = lines.filter((entry) => entry.x < price.x && price.x - entry.x < 360
      && Math.abs(entry.y - price.y) <= 2 && !pricePattern.test(` ${entry.text}`) && !pairedPrices.has(entry))
      .sort((a, b) => b.x - a.x)[0];
    if (name) {
      pairedPrices.set(name, price.text);
      consumedPrices.add(price);
    }
  }
  const rows = new Map<Line, MenuRow>();
  const headings = lines.filter(({text}) => text.length >= 3 && text.length <= 45
    && /^\p{Lu}+(?:[\s-]+\p{Lu}+)*$/u.test(text) && !/^(MENÚ|BUEN PROVECHO)$/u.test(text));
  for (const line of lines) {
    if (consumedPrices.has(line)) continue;
    const pairedPrice = pairedPrices.get(line);
    const text = pairedPrice ? `${line.text} ${pairedPrice}` : line.text;
    const match = text.match(pricePattern);
    const name = match && text.slice(0, match.index).trim().replace(/[. ]+$/, "");
    const amount = match?.[1] ?? match?.[3];
    const price = amount ? Number(amount.replaceAll(".", "").replace(",", ".")) : null;
    if (!name || name.length < 2 || name.length > 120 ||
      (price !== null && (!Number.isFinite(price) || price > 99_999_999.99))) {
      continue;
    }
    const heading = headings.filter((entry) => entry.y > line.y && Math.abs(entry.x - line.x) <= 28)
      .sort((a, b) => a.y - b.y)[0];
    rows.set(line, { name, price, category: heading?.text ?? "Sin categorizar", description: "" });
  }
  const consumedDescriptions = new Set<Line>();
  for (const [line, row] of rows) {
    const isBelow = (entry: Line) => entry.y < line.y && Math.abs(entry.x - line.x) <= 8;
    const nextRowY = Math.max(-Infinity, ...[...rows.keys(), ...headings].filter(isBelow).map(({ y }) => y));
    const descriptions = lines.filter((entry) => isBelow(entry) && entry.y > nextRowY && line.y - entry.y <= 38
      && entry.size > 0 && entry.size < line.size * 0.92 && !consumedPrices.has(entry)
      && !pricePattern.test(` ${entry.text}`)).sort((a, b) => b.y - a.y);
    row.description = descriptions.map(({ text }) => text).join(" ").slice(0, 500);
    descriptions.forEach((entry) => consumedDescriptions.add(entry));
  }
  const review = lines.filter((line) => !rows.has(line) && !headings.includes(line)
    && !consumedPrices.has(line) && !consumedDescriptions.has(line)).map(({ text }) => text);
  return { items: [...rows.values()], review };
}

export async function analyzeMenuFile(file: File, progress: (message: string) => void) {
  if (!file.size || file.size > 15 * 1024 * 1024) throw new Error("Elegí un PDF de hasta 15 MB.");
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/menu-import-assets/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    useSystemFonts: true,
    enableXfa: false,
  });
  const items: MenuRow[] = [];
  const review: string[] = [];
  const warnings: string[] = [];
  try {
    const pdf = await task.promise;
    if (pdf.numPages > 12) throw new Error("Elegí un PDF de hasta 12 páginas.");
    for (let number = 1; number <= pdf.numPages; number++) {
      progress(`Leyendo página ${number} de ${pdf.numPages}…`);
      const page = await pdf.getPage(number);
      try {
        const content = await page.getTextContent();
        const lines: Line[] = [];
        let line: Line | undefined;
        for (const item of content.items) {
          if (!("str" in item)) continue;
          const [, , , , x, y] = item.transform;
          const text = item.str.trim();
          if (line && (Math.abs(y - line.y) > 4 || (text && (x - line.right > 20 || x < line.x - 2)))) {
            lines.push(line);
            line = undefined;
          }
          if (text) {
            if (line) {
              line.text += ` ${text}`;
              line.right = Math.max(line.right, x + item.width);
            } else line = { x, y, right: x + item.width, size: item.height, text };
          }
          if (line && item.hasEOL) {
            lines.push(line);
            line = undefined;
          }
        }
        if (line) lines.push(line);
        const parsed = parsePdfMenuLines(lines);
        items.push(...parsed.items);
        review.push(...parsed.review);
        if (!lines.length) warnings.push(`Página ${number}: sin texto seleccionable. Podés agregar los platos a mano.`);
      } finally {
        page.cleanup();
      }
    }
  } finally {
    await task.destroy();
  }
  if (items.length > 400) warnings.push("Se muestran los primeros 400 platos. Dividí el archivo para traer el resto.");
  return { items: items.slice(0, 400), warnings, review: review.slice(0, 1000) };
}
