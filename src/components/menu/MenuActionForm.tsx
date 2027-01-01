"use client";

import { useState, type ReactNode } from "react";

/**
 * Guarda y vuelve a abrir el panel con una carga completa. La redirección propia
 * de las acciones a veces dejaba la pantalla anterior aunque el cambio estuviera guardado.
 */
export function MenuActionForm({ action, className, submitClassName, submitLabel, children }: {
  action: (form: FormData) => Promise<string>;
  className?: string;
  submitClassName: string;
  submitLabel: string;
  children: ReactNode;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  return <form className={className} onSubmit={async (event) => {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      window.location.assign(await action(form));
    } catch {
      setError("No pudimos confirmar el cambio. Recargá la página para ver si se guardó.");
      setPending(false);
    }
  }}>
    {children}
    <div>
      <button type="submit" disabled={pending} className={submitClassName}>{pending ? "Guardando…" : submitLabel}</button>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  </form>;
}
