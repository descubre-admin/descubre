"use client";

import { useEffect, useRef, useState } from "react";

import { menuFonts, type BusinessMenuDesign } from "@/lib/businessMenuDesign";
import { businessMenuTemplates } from "@/lib/businessMenuTemplates";
import type { BusinessMenuItem } from "@/types/businessMenu";

import { DesignedBusinessMenu } from "./DesignedBusinessMenu";

type Template = (typeof businessMenuTemplates)[number];

const exampleItems: BusinessMenuItem[] = [
  { id: "example-1", establishmentId: "", category: "Entradas", name: "Bruschetta de tomates", description: "Pan tostado, tomates frescos y albahaca.", price: 8500, imagePath: null, imageUrl: null, isAvailable: true, displayOrder: 0 },
  { id: "example-2", establishmentId: "", category: "Principal", name: "Pasta casera", description: "Con salsa de la casa.", price: 14000, imagePath: null, imageUrl: null, isAvailable: true, displayOrder: 1 },
];

export function BusinessMenuTemplateGallery({ design, items, businessName, onSelect }: {
  design: BusinessMenuDesign;
  items: BusinessMenuItem[];
  businessName: string;
  onSelect: (design: BusinessMenuDesign) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [template, setTemplate] = useState<Template | null>(null);
  const preview = template ? { ...design, ...template.style, editorial: false, rays: false } : null;

  useEffect(() => {
    if (template && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [template]);

  return (
    <section aria-labelledby="menu-template-heading" className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <h2 id="menu-template-heading" className="text-xl font-bold">Plantillas de carta</h2>
      <p className="mt-1 text-sm text-muted-foreground">Elegí un diseño de partida y adaptalo a tu negocio.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {businessMenuTemplates.map((entry) => {
          const { name, detail, style } = entry;
          return (
            <button key={name} type="button" aria-haspopup="dialog"
              className="overflow-hidden rounded-xl border border-border text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"
              onClick={() => setTemplate(entry)}>
              <span aria-hidden className="block aspect-[5/4] overflow-hidden p-3"
                style={{ backgroundColor: style.background, color: style.foreground, fontFamily: menuFonts[style.font] }}>
                <span className={`block truncate text-sm font-bold ${style.headerAlign === "center" ? "text-center" : ""}`}>Menú</span>
                <span className="mt-2 block text-[10px] font-bold" style={{ color: style.accent }}>Entradas</span>
                <span className={`mt-1 grid gap-1.5 ${style.layout === "cards" ? "grid-cols-2" : ""}`}>
                  {["Bruschetta", "Ensalada"].map((dish) => (
                    <span key={dish} className={`flex min-w-0 gap-1 p-1 ${style.photoStyle === "wide" ? "flex-col" : "items-center"} ${style.appearance === "cards" ? "rounded border border-current/20" : style.appearance === "lines" ? "border-b border-current/20" : ""}`}>
                      {style.photoStyle !== "none" && <span className={`shrink-0 rounded-sm bg-current/20 ${style.photoStyle === "wide" ? "h-5 w-full" : "size-3.5"}`} />}
                      <span className="truncate text-[9px]">{dish}</span>
                    </span>
                  ))}
                </span>
              </span>
              <span className="block p-2.5">
                <strong className="block text-sm">{name}</strong>
                <span className="mt-0.5 block text-xs text-muted-foreground">{detail}</span>
              </span>
            </button>
          );
        })}
      </div>
      <dialog ref={dialog} aria-labelledby="menu-template-preview-title" onClose={() => setTemplate(null)}
        className="m-auto max-h-[90dvh] w-[calc(100%_-_1.5rem)] max-w-xl overflow-auto rounded-2xl border border-border bg-card p-4 text-foreground backdrop:bg-black/50">
        {template && preview && (
          <>
            <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 id="menu-template-preview-title" className="text-lg font-bold">{template.name}</h3>
                <p className="text-sm text-muted-foreground">{items.length ? "Vista previa con tus platos" : "Vista previa con platos de ejemplo"}</p>
              </div>
              <button type="button" onClick={() => dialog.current?.close()} className="rounded-xl border border-border px-3 py-2 text-sm font-semibold">Volver</button>
            </div>
            <div className="mx-auto max-w-[390px] overflow-hidden rounded-xl border border-border">
              <DesignedBusinessMenu key={template.name} businessName={businessName} design={preview} items={items.length ? items : exampleItems} />
            </div>
            <div className="sticky bottom-0 mt-3 flex justify-end bg-card py-2">
              <button type="button" className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
                onClick={() => { onSelect(preview); dialog.current?.close(); }}>Usar y editar esta plantilla</button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
