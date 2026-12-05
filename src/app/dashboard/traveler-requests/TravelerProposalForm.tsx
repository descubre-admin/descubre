"use client";

import { useState } from "react";

import { publishTravelerProposal } from "@/actions/travelerRequestActions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
const field = "mt-1 block min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2";

export function TravelerProposalForm({ requestId, listings, budget, nights, initialPrice }: {
  requestId: string;
  listings: { id: string; name: string }[];
  budget: number;
  nights: number;
  initialPrice?: number;
}) {
  const [price, setPrice] = useState(initialPrice?.toString() ?? "");
  const amount = Number(price);
  const validPrice = Number.isInteger(amount) && amount >= 1 && amount <= budget;

  return (
    <form action={publishTravelerProposal} className="mt-4 max-w-lg space-y-3 text-sm">
      <input type="hidden" name="request" value={requestId} />
      <label className="block font-semibold">Alojamiento
        <select name="listing" className={field}>
          {listings.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <label className="block font-semibold">Precio ofrecido por noche (ARS)
        <input name="price" type="number" min={1} max={budget} step={1} required value={price} onChange={(event) => setPrice(event.target.value)} className={field} />
      </label>
      <p aria-live="polite" className="rounded-xl bg-muted p-3">
        Total por {nights} {nights === 1 ? "noche" : "noches"}: <strong>{validPrice ? money.format(amount * nights) : "Ingresá una tarifa dentro del presupuesto"}</strong>
      </p>
      <label className="flex items-start gap-2">
        <input type="checkbox" name="available" value="yes" required className="mt-1" />
        Confirmo que tengo disponibilidad para esas fechas.
      </label>
      <p className="text-muted-foreground">
        {initialPrice === undefined
          ? "El viajero verá tu propuesta en Descubre. Una vez publicada, también podés escribirle por WhatsApp."
          : "El viajero verá el precio actualizado en Descubre."}
      </p>
      <AuthSubmitButton idleLabel={initialPrice === undefined ? "Publicar propuesta" : "Guardar nuevo precio"} pendingLabel="Guardando propuesta…" />
    </form>
  );
}
