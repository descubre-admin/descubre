"use client";

import { useState, useTransition } from "react";
import { Plus, X } from "lucide-react";

import { requestRubricAction } from "@/actions/rubricRequestActions";

export function RubricRequestForm({
  categorySlug,
}: {
  categorySlug: string;
}) {
  const [open, setOpen] = useState(false);
  const [requestedName, setRequestedName] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(): void {
    const normalizedName = requestedName.trim();

    if (normalizedName.length < 2 || isPending) {
      return;
    }

    const formData = new FormData();
    formData.set("categorySlug", categorySlug);
    formData.set("requestedName", normalizedName);

    startTransition(() => {
      void requestRubricAction(formData);
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
      >
        <Plus className="size-4" />
        ¿No encontrás tu rubro? Solicitalo
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-primary/20 bg-secondary/25 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-foreground">
            Solicitar nuevo rubro
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Lo revisaremos antes de agregarlo al catálogo para evitar duplicados.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen(false)}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          aria-label="Cerrar solicitud"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          value={requestedName}
          onChange={(event) => setRequestedName(event.target.value)}
          minLength={2}
          maxLength={60}
          placeholder="Ej. Rotisería"
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />

        <button
          type="button"
          onClick={handleSubmit}
          disabled={requestedName.trim().length < 2 || isPending}
          className="min-h-11 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Enviando..." : "Enviar solicitud"}
        </button>
      </div>
    </div>
  );
}
