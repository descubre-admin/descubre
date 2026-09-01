"use client";

import { useRef, useState } from "react";

import { optimizeCatalogImage } from "@/utils/catalogImageOptimization";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function CatalogImageInput() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string>("JPG, PNG o WebP. Se optimiza automáticamente antes de subir.");
  const [busy, setBusy] = useState(false);

  async function handleChange() {
    const input = inputRef.current;
    const original = input?.files?.[0];
    if (!input || !original) {
      setStatus("JPG, PNG o WebP. Se optimiza automáticamente antes de subir.");
      return;
    }

    setBusy(true);
    setStatus("Optimizando imagen…");

    try {
      const result = await optimizeCatalogImage(original);
      const transfer = new DataTransfer();
      transfer.items.add(result.file);
      input.files = transfer.files;

      const saved = Math.max(0, result.originalBytes - result.optimizedBytes);
      const savingText = saved > 0
        ? ` · ahorramos ${formatBytes(saved)}`
        : "";

      setStatus(
        `Lista: ${result.width}×${result.height}px · ${formatBytes(result.optimizedBytes)} · WebP${savingText}`,
      );
    } catch (error) {
      input.value = "";
      setStatus(error instanceof Error ? error.message : "No pudimos optimizar la imagen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-2">
      <input
        ref={inputRef}
        id="image"
        name="image"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={busy}
        onChange={handleChange}
        className="block w-full rounded-xl border border-border bg-white p-2 text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-2 file:font-semibold file:text-primary disabled:opacity-60"
      />
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{status}</p>
    </div>
  );
}
