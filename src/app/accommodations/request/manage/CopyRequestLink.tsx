"use client";

import { useState } from "react";

export function CopyRequestLink() {
  const [message, setMessage] = useState("");

  async function copyLink() {
    const url = new URL(window.location.href);
    url.searchParams.delete("error");
    try {
      await navigator.clipboard.writeText(url.href);
      setMessage("Enlace copiado.");
    } catch {
      setMessage("Podés copiar el enlace desde la barra de direcciones.");
    }
  }

  return (
    <div>
      <button type="button" onClick={copyLink} className="rounded-xl border border-border px-4 py-2 text-sm font-semibold">
        Copiar mi enlace privado
      </button>
      <p aria-live="polite" className="mt-1 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
