"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";

import { createPromotionStory, formatStoryStay } from "@/utils/createPromotionStory";

type PromotionActionsProps = {
  title: string;
  establishment: string;
  phone?: string;
  audience?: "public" | "host";
  listingUrl: string;
  promotionId: string;
  price: string | null;
  period: string | null;
  description?: string | null;
  terms?: string | null;
  locality?: string;
  imageUrl?: string | null;
  coverImageUrl?: string | null;
  originalPrice?: string | null;
};

const shareClass = "inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold text-foreground hover:bg-secondary";

export function PromotionActions({
  title, establishment, phone, audience = "public", listingUrl, promotionId, price, period, description, terms,
  locality, imageUrl, coverImageUrl, originalPrice,
}: PromotionActionsProps) {
  const [copied, setCopied] = useState<"link" | "text" | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const url = new URL(listingUrl);
  url.searchParams.set("promo", promotionId);
  url.hash = `promo-${promotionId}`;
  const details = [price && `Precio promocional: ${price}`, period, description, terms && `Condiciones: ${terms}`]
    .filter(Boolean).join("\n");
  const shareText = [`${title} · ${establishment}`, details, url.href].filter(Boolean).join("\n\n");
  const inquiry = [
    `¡Hola! Vi en Descubre la promo «${title}» de ${establishment}.`,
    details,
    "¿Sigue disponible? ¿Me contás cómo puedo reservar?",
    url.href,
  ].filter(Boolean).join("\n\n");

  async function downloadStory() {
    setIsPreparing(true);
    setDownloadError(false);
    try {
      const link = document.createElement("a");
      link.download = "promo-descubre-historia.png";
      link.href = await createPromotionStory({
        title, establishment, locality, price, originalPrice, period, description,
        imageUrl, coverImageUrl, hostname: url.hostname,
      });
      link.click();
    } catch {
      setDownloadError(true);
    } finally {
      setIsPreparing(false);
    }
  }

  const caption = [
    title,
    [establishment, locality].filter(Boolean).join(" · "),
    formatStoryStay(description) ?? period,
    price && `Precio promocional: ${price}`,
    "Consultá disponibilidad y condiciones en Descubre.",
    url.href,
  ].filter(Boolean).join("\n");

  async function copy(value: string, kind: "link" | "text") {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
    } catch {
      window.prompt(kind === "link" ? "Copiá el enlace de la promoción" : "Copiá el texto de la publicación", value);
    }
  }

  if (audience === "host") {
    return (
      <div className="mt-4 space-y-2 border-t border-border pt-3">
        <div role="group" aria-label="Difundir promoción" className="flex flex-wrap gap-2">
          <a className={shareClass} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url.href)}`} target="_blank" rel="noopener noreferrer">
            Compartir en Facebook
          </a>
          <button type="button" className={shareClass} onClick={() => copy(caption, "text")}>
            {copied === "text" ? "Texto copiado" : "Copiar texto para Facebook"}
          </button>
          <button type="button" className={shareClass} onClick={downloadStory} disabled={isPreparing}>
            {isPreparing ? "Preparando placa…" : "Descargar placa"}
          </button>
          <button type="button" className={shareClass} onClick={() => copy(url.href, "link")}>
            {copied === "link" ? "Enlace copiado" : "Copiar enlace"}
          </button>
        </div>
        {downloadError && <p role="alert">No pudimos preparar la placa. Volvé a intentar.</p>}
        <p className="text-xs text-muted-foreground">
          Usá la placa en Historias de Instagram o en Estados de WhatsApp.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 border-t border-border px-4 py-4 sm:px-5">
      {phone && (
        <div>
          <a
            data-listing-whatsapp
            href={`https://wa.me/${phone}?text=${encodeURIComponent(inquiry)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 font-bold text-white hover:bg-emerald-800 sm:w-auto"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            Quiero esta promo
          </a>
          <p className="mt-1 text-xs text-muted-foreground">Consultá disponibilidad con el anfitrión.</p>
        </div>
      )}
      <a className={shareClass} href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer">
        Compartir por WhatsApp
      </a>
    </div>
  );
}
