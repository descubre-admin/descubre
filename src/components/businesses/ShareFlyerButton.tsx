"use client";

import { Printer, Share2 } from "lucide-react";

export function FlyerPublicActions({ title }: { title: string }) {
  async function share() {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // El usuario puede cancelar el diálogo nativo.
      }
    }

    await navigator.clipboard.writeText(url);
    window.alert("Enlace copiado.");
  }

  return (
    <div className="flex flex-wrap justify-end gap-2 print:hidden">
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-[#0D2B45] shadow-sm transition hover:bg-slate-50"
      >
        <Printer className="size-4" aria-hidden />
        Imprimir / PDF
      </button>
      <button
        type="button"
        onClick={share}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-sm transition hover:bg-primary/90"
      >
        <Share2 className="size-4" aria-hidden />
        Compartir
      </button>
    </div>
  );
}
