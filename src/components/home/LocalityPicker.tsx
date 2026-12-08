"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import type { PublicLocality } from "@/services/localityService";

export function LocalityPicker({ localities, currentSlug }: {
  localities: PublicLocality[];
  currentSlug?: string;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState("");
  const choices = localities.filter(({ slug }) => slug !== currentSlug);
  if (!choices.length) return null;

  return (
    <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
      event.preventDefault();
      if (choices.some(({ slug }) => slug === selected)) router.push(`/localidades/${encodeURIComponent(selected)}`);
    }}>
      <label className="min-w-0 flex-1 text-sm font-semibold">
        {currentSlug ? "Cambiar localidad" : "Elegí una localidad"}
        <span className="relative mt-1 block">
          <MapPin aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary" />
          <select className="min-h-11 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm text-foreground"
            value={selected} required onChange={(event) => setSelected(event.target.value)}>
            <option value="">Seleccioná un destino</option>
            {choices.map(({ id, name, slug, province }) =>
              <option key={id} value={slug}>{name} · {province}</option>)}
          </select>
        </span>
      </label>
      <button type="submit" disabled={!selected}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground disabled:opacity-50">
        Explorar <ArrowRight aria-hidden="true" className="size-4" />
      </button>
    </form>
  );
}
