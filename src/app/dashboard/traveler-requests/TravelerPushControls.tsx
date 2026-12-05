"use client";

import { Smartphone } from "lucide-react";
import { useEffect, useState, useTransition } from "react";

import { hasTravelerPush, removeTravelerPush } from "@/actions/travelerFollowupActions";

import {
  activateTravelerPush,
  getTravelerPushSubscription,
  supportsTravelerPush,
  travelerPushPublicKey,
} from "@/lib/travelerPushClient";

export function TravelerPushControls() {
  const [active, setActive] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!supportsTravelerPush()) return;
    void getTravelerPushSubscription()
      .then(async (device) => {
        setActive(Boolean(device && Notification.permission === "granted" && await hasTravelerPush(device.endpoint)));
      })
      .catch(() => undefined);
  }, []);

  if (!travelerPushPublicKey) return null;

  function activate() {
    start(async () => {
      try {
        const result = await activateTravelerPush();
        if (result === "unsupported") {
          setMessage("En este dispositivo, usá los avisos del panel. Si estás en iPhone, agregá Descubre a la pantalla de inicio y abrilo desde ahí.");
          return;
        }
        if (result === "denied") {
          setMessage("Para recibir avisos en el celular, permití las notificaciones de Descubre en los ajustes del dispositivo o del navegador.");
          return;
        }
        setActive(true);
        setMessage("Avisos activados en este dispositivo.");
      } catch {
        setMessage("No pudimos activar los avisos. Volvé a intentar desde Descubre instalado o desde un navegador compatible.");
      }
    });
  }

  function deactivate() {
    start(async () => {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        const device = await reg?.pushManager.getSubscription();
        if (device) {
          const removed = await removeTravelerPush(device.endpoint);
          const unsubscribed = await device.unsubscribe();
          if (!removed && !unsubscribed) throw new Error("unsubscribe failed");
        }
        setActive(false);
        setMessage("Avisos desactivados en este dispositivo.");
      } catch {
        setMessage("No pudimos desactivar los avisos. Volvé a intentar.");
      }
    });
  }

  return (
    <section aria-labelledby="traveler-push-settings" className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <Smartphone className="size-4 shrink-0 text-primary" aria-hidden />
        <h2 id="traveler-push-settings" className="text-base font-bold">Notificaciones del celular</h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{active ? "Activadas en este dispositivo" : "Desactivadas en este dispositivo"}</p>
      <button type="button" disabled={pending} onClick={active ? deactivate : activate} className="mt-3 min-h-10 rounded-xl border border-border px-3 text-sm font-semibold transition-colors hover:bg-muted disabled:opacity-50">
        {pending ? "Guardando…" : active ? "Desactivar notificaciones" : "Activar notificaciones"}
      </button>
      <p aria-live="polite" className={message ? "mt-2 text-sm text-muted-foreground" : "sr-only"}>{message}</p>
    </section>
  );
}
