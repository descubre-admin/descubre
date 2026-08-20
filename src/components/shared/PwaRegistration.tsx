"use client";

import { useEffect } from "react";

export function PwaRegistration() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    // localhost se considera un contexto seguro para PWA. Registrar también
    // durante el desarrollo permite probar el flujo real de instalación.
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.error("No se pudo registrar el service worker de Descubre", error);
    });
  }, []);

  return null;
}
