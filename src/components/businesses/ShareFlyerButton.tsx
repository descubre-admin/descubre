"use client";

import { Share2 } from "lucide-react";

export function ShareFlyerButton({ title }: { title: string }) {
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title, url }); return; } catch {}
    }
    await navigator.clipboard.writeText(url);
    window.alert("Enlace copiado.");
  }
  return <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white shadow-sm"><Share2 className="size-4"/>Compartir</button>;
}
