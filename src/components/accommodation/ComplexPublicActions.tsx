"use client";

import { MapPin, MessageCircle, Share2 } from "lucide-react";

import { normalizeWhatsappNumber } from "@/lib/whatsapp";

type Props = {
  name: string;
  whatsapp: string | null;
  instagramUrl: string | null;
  latitude: number | null;
  longitude: number | null;
};

export function ComplexPublicActions({ name, whatsapp, instagramUrl, latitude, longitude }: Props) {
  const phone = whatsapp ? normalizeWhatsappNumber(whatsapp) : null;
  const whatsappHref = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(`Hola, vi ${name} en Descubre y quisiera hacer una consulta.`)}`
    : null;
  const mapsHref = latitude !== null && longitude !== null
    ? `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
    : null;
  const instagramHref = normalizeInstagram(instagramUrl);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: name, text: `Mirá ${name} en Descubre`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      window.alert("Link copiado");
    } catch {
      // The user may cancel the native share sheet.
    }
  }

  const base = "inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-border bg-white px-4 text-sm font-bold text-foreground shadow-sm transition hover:border-primary/35 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

  return (
    <div className="mt-5 flex flex-wrap gap-2.5">
      {whatsappHref ? (
        <a href={whatsappHref} target="_blank" rel="noreferrer" className={`${base} border-primary bg-primary text-white hover:bg-primary/90 hover:text-white`}>
          <MessageCircle className="size-4" /> WhatsApp
        </a>
      ) : null}
      {instagramHref ? (
        <a href={instagramHref} target="_blank" rel="noreferrer" className={base}>
          <svg className="size-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg> Instagram
        </a>
      ) : null}
      {mapsHref ? (
        <a href={mapsHref} target="_blank" rel="noreferrer" className={base}>
          <MapPin className="size-4 text-primary" /> Cómo llegar
        </a>
      ) : null}
      <button type="button" onClick={share} className={base}>
        <Share2 className="size-4 text-primary" /> Compartir
      </button>
    </div>
  );
}

function normalizeInstagram(value: string | null) {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const handle = trimmed.replace(/^@/, "").replace(/^instagram\.com\//i, "");
  return `https://instagram.com/${handle}`;
}
