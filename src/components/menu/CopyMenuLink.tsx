"use client";

import { useState } from "react";

export function CopyMenuLink({ path, className }: { path: string; className: string }) {
  const [message, setMessage] = useState("Copiar link");

  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.origin).href);
      setMessage("Link copiado");
    } catch {
      setMessage("No se pudo copiar");
    }
  }

  return <button type="button" className={className} onClick={copy}><span aria-live="polite">{message}</span></button>;
}
