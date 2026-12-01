"use client";

import { useEffect, useState, useTransition } from "react";

import { removeTravelerPush, saveTravelerPush } from "@/actions/travelerFollowupActions";

const publicKey = process.env.NEXT_PUBLIC_TRAVELER_PUSH_PUBLIC_KEY;

export function TravelerPushControls() {
  const [active, setActive] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
    void navigator.serviceWorker.getRegistration()
      .then(async (reg) => setActive(Boolean(await reg?.pushManager.getSubscription())))
      .catch(() => undefined);
  }, []);

  if (!publicKey) return null;

  function activate() {
    start(async () => {
      try {
        if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
          setMessage("En este dispositivo, usá los avisos del panel. Si estás en iPhone, agregá Descubre a la pantalla de inicio y abrilo desde ahí.");
          return;
        }
        if (await Notification.requestPermission() !== "granted") {
          setMessage("Los avisos del panel siguen disponibles. Podés permitir las notificaciones desde la configuración del navegador.");
          return;
        }
        await navigator.serviceWorker.register("/sw.js");
        const reg = await navigator.serviceWorker.ready;
        const device = await reg.pushManager.getSubscription()
          ?? await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
        const keys = device.toJSON().keys;
        if (!keys?.p256dh || !keys.auth || !await saveTravelerPush(device.endpoint, keys.p256dh, keys.auth)) {
          setMessage("No pudimos guardar los avisos para este dispositivo.");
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
