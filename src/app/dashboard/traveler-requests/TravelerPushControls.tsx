"use client";

import { useEffect, useState, useTransition } from "react";

import { removeTravelerPush } from "@/actions/travelerFollowupActions";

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
      .then((device) => setActive(Boolean(device)))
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
          setMessage("Los avisos del panel siguen disponibles. Podés permitir las notificaciones desde la configuración del navegador.");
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
    <div>
      <button type="button" disabled={pending} onClick={active ? deactivate : activate} className="rounded-xl border border-border px-4 py-2 text-sm font-semibold disabled:opacity-50">
        {pending ? "Guardando…" : active ? "Desactivar avisos en este dispositivo" : "Activar avisos en este dispositivo"}
      </button>
      <p aria-live="polite" className="mt-1 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
