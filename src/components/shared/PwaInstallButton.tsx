"use client";

import { useEffect, useState } from "react";
import { Download, Share2 } from "lucide-react";

import { cn } from "@/lib/utils";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type PwaInstallButtonProps = {
  className?: string;
  compact?: boolean;
  onAfterClick?: () => void;
};

export function PwaInstallButton({
  className,
  compact = false,
  onAfterClick,
}: PwaInstallButtonProps) {
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);

    setIsInstalled(standalone);
    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent));

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      setShowIosHelp(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (isInstalled) return null;

  async function handleInstall() {
    if (installPrompt) {
      await installPrompt.prompt();
      const result = await installPrompt.userChoice;
      if (result.outcome === "accepted") {
        setIsInstalled(true);
      }
      setInstallPrompt(null);
      onAfterClick?.();
      return;
    }

    if (isIos) {
      setShowIosHelp((current) => !current);
      return;
    }

    alert(
      "Abrí el menú de tu navegador y elegí ‘Instalar aplicación’ o ‘Agregar a pantalla de inicio’.",
    );
    onAfterClick?.();
  }

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        onClick={handleInstall}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl font-bold transition",
          "bg-[#0D2B45] text-white hover:bg-[#153B5C]",
          compact ? "h-10 px-3 text-sm" : "min-h-11 px-4 py-2.5 text-sm",
        )}
      >
        <Download className="h-4 w-4" aria-hidden />
        Instalar Descubre
      </button>

      {showIosHelp && (
        <div className="absolute right-0 top-full z-[70] mt-2 w-72 rounded-2xl border border-[#0D2B45]/10 bg-white p-4 text-left shadow-xl">
          <p className="text-sm font-bold text-[#0D2B45]">Instalar en iPhone</p>
          <p className="mt-2 text-sm leading-5 text-slate-600">
            Tocá <Share2 className="mx-1 inline h-4 w-4 text-[#2CB7B2]" aria-hidden />
            <strong>Compartir</strong> en Safari y después elegí
            <strong> “Agregar a pantalla de inicio”</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
