import Image from "next/image";
import { MenuPdfPreview } from "./MenuPdfPreview";

export function MenuFileViewer({ urls, pdf, onlyPages = false }: { urls: string[]; pdf: boolean; onlyPages?: boolean }) {
  if (pdf) {
    if (onlyPages) return <MenuPdfPreview key={urls[0]} url={urls[0]} onlyPages />;
    return <div className="space-y-3">
      <a className="inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
        href={urls[0]} target="_blank" rel="noopener noreferrer">Abrir PDF</a>
      <MenuPdfPreview key={urls[0]} url={urls[0]} />
    </div>;
  }

  if (onlyPages) return <ol>{urls.map((url, index) => <li key={url}>
    <Image src={url} alt={`Carta, página ${index + 1}`} unoptimized width={1200} height={1600}
      className="block h-auto w-full" />
  </li>)}</ol>;

  return <ol className="space-y-3">{urls.map((url, index) => <li key={url}>
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Ampliar página ${index + 1}`}>
      <Image src={url} alt={`Carta, página ${index + 1}`} unoptimized width={1200} height={1600}
        className="h-auto w-full rounded-xl border border-border" />
    </a>
  </li>)}</ol>;
}
