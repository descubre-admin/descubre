import Link from "next/link";

import { submitTravelerRequest } from "@/actions/travelerRequestActions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { retaToday } from "@/lib/travelerRequestMatching";

const field = "mt-1 block w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground";

export default async function TravelerRequestPage({ searchParams }: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <Link href="/accommodations" className="text-sm font-semibold text-primary">Volver a alojamientos</Link>
      <div className="mt-4 rounded-3xl border border-border bg-card p-5 sm:p-8">
        <h1 className="text-3xl font-bold text-foreground">Pedí opciones en Reta</h1>
        <p className="mt-2 text-sm text-muted-foreground">Contanos qué necesitás. Los propietarios compatibles pueden enviarte propuestas por WhatsApp.</p>
        {error && <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
        <form action={submitTravelerRequest} className="mt-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">Entrada
              <input name="arrival" type="date" min={retaToday()} required className={field} />
            </label>
            <label className="text-sm font-semibold">Salida
              <input name="departure" type="date" min={retaToday()} required className={field} />
            </label>
            <label className="text-sm font-semibold">Huéspedes
              <input name="guests" type="number" min={1} max={50} defaultValue={2} required className={field} />
            </label>
            <label className="text-sm font-semibold">Presupuesto máximo por noche (ARS)
              <input name="budget" type="number" min={1} max={100000000} step={1} required className={field} />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input name="pet" type="checkbox" value="yes" /> Viajo con mascota
          </label>
          <label className="block text-sm font-semibold">Tu WhatsApp
            <input name="whatsapp" type="tel" autoComplete="tel" placeholder="+54 9 341…" maxLength={30} required className={field} />
            <span className="mt-1 block font-normal text-muted-foreground">Incluí el código de país y de área.</span>
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input name="consent" type="checkbox" value="yes" required className="mt-1" />
            <span>Autorizo que hasta tres propietarios me contacten por WhatsApp por este pedido. Puedo cerrar el pedido o solicitar más opciones desde mi enlace privado.</span>
          </label>
          <AuthSubmitButton idleLabel="Enviar pedido" pendingLabel="Enviando…" />
        </form>
      </div>
    </main>
  );
}
