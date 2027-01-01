"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";

export function SharePromotionButton({ title, path }: { title: string; path: string }) {
  const [message, setMessage] = useState("Compartir la promo");

  async function share() {
    const url = new URL(path, window.location.origin).href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // La persona cerró el menú para compartir.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link copiado");
    } catch {
      setMessage("No se pudo copiar el link");
    }
  }

  return <button type="button" onClick={share}
    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card px-5 font-bold text-foreground">
    <Share2 className="size-5" aria-hidden="true" /><span aria-live="polite">{message}</span>
  </button>;
}
