"use client";

import { Bell } from "lucide-react";
import { useEffect, useState, useTransition } from "react";

import { canOfferTravelerPush } from "@/actions/travelerFollowupActions";
import {
  activateTravelerPush,
  getTravelerPushSubscription,
  supportsTravelerPush,
  travelerPushPublicKey,
} from "@/lib/travelerPushClient";

const dismissedKey = "descubre:traveler-push-prompt-dismissed";

export function TravelerPushPrompt() {
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const installed = window.matchMedia("(display-mode: standalone)").matches
      || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!installed || !travelerPushPublicKey || !supportsTravelerPush() || Notification.permission === "denied") return;

    let cancelled = false;
    async function check() {
      try {
        if (localStorage.getItem(dismissedKey)) return;
      } catch {
        // El acceso al almacenamiento puede estar restringido.
      }
      const device = await getTravelerPushSubscription();
      if (cancelled) return;
      const offer = await canOfferTravelerPush(device?.endpoint ?? null);
      if (offer && !cancelled) setVisible(true);
    }
    void check().catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  if (!visible) return null;

  function dismiss() {
    if (!active) {
      try {
        localStorage.setItem(dismissedKey, "1");
      } catch {
        // El cartel igual se cierra durante esta visita.
      }
    }
    setVisible(false);
  }

  function activate() {
    startTransition(async () => {
      try {
        const result = await activateTravelerPush();
        setActive(result === "active");
        setMessage(result === "active"
          ? "Avisos activados en este dispositivo."
          : "Podés activar los avisos más adelante desde el panel y los ajustes del dispositivo.");
      } catch {
        setMessage("No pudimos activar los avisos. Volvé a intentar.");
      }
    });
  }

  return (
    <section aria-labelledby="traveler-push-title" className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-lg px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xl">
        <div className="flex items-start gap-3">
          <Bell className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <div>
            <h2 id="traveler-push-title" className="text-lg font-bold">Recibí avisos de viajeros</h2>
            <p className="mt-1 text-sm text-muted-foreground">Te avisamos cuando alguien busca alojamiento en la localidad de tu alojamiento y su pedido coincide con una de tus propiedades o tiene un presupuesto cercano a tu tarifa.</p>
          </div>
        </div>
        {message && <p role="status" className="mt-3 text-sm font-semibold">{message}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          {!active && <button type="button" onClick={activate} disabled={pending} className="min-h-11 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground disabled:opacity-60">{pending ? "Activando…" : "Activar avisos"}</button>}
          <button type="button" onClick={dismiss} disabled={pending} className="min-h-11 rounded-xl border border-border px-4 text-sm font-semibold disabled:opacity-60">{active ? "Listo" : "Ahora no"}</button>
        </div>
      </div>
    </section>
  );
}
