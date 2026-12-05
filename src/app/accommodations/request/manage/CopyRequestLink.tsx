"use client";

import { useState } from "react";

export function CopyRequestLink({ token }: { token: string }) {
  const [message, setMessage] = useState("");
  const [manualLink, setManualLink] = useState("");

  async function copyLink() {
    const url = new URL(window.location.pathname, window.location.origin);
    url.searchParams.set("key", token);
    try {
      await navigator.clipboard.writeText(url.href);
      setMessage("Enlace copiado.");
    } catch {
      setManualLink(url.href);
      setMessage("Seleccioná y copiá el enlace.");
    }
  }

  return (
    <div>
      <button type="button" onClick={copyLink} className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold">
        Copiar enlace privado
      </button>
      <p className="mt-1 text-sm text-muted-foreground">Guardalo para volver desde otro dispositivo.</p>
      <p aria-live="polite" className="mt-1 text-sm">{message}</p>
      {manualLink && (
        <input aria-label="Enlace privado" readOnly value={manualLink}
          onFocus={(event) => event.currentTarget.select()} className="mt-1 w-full rounded border p-2 text-sm" />
      )}
    </div>
  );
}
