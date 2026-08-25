"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

export function PublicBusinessShareButton({ businessName }: { businessName: string }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: businessName, text: `Mirá ${businessName} en Descubre`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }

  return (
    <button type="button" onClick={handleShare}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-white text-foreground shadow-sm transition hover:bg-muted"
      aria-label={copied ? "Enlace copiado" : `Compartir ${businessName}`}
      title={copied ? "Enlace copiado" : "Compartir"}>
      {copied ? <Check className="size-5 text-primary" aria-hidden /> : <Share2 className="size-5" aria-hidden />}
    </button>
  );
}
