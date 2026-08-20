"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Download, Share2, X } from "lucide-react";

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
  const promptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [showFallbackHelp, setShowFallbackHelp] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);

    const frame = window.requestAnimationFrame(() => {
      setIsInstalled(standalone);
      setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    });

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      const deferredPrompt = event as BeforeInstallPromptEvent;
      promptRef.current = deferredPrompt;
      setInstallPrompt(deferredPrompt);
      setShowFallbackHelp(false);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      promptRef.current = null;
      setInstallPrompt(null);
      setShowIosHelp(false);
      setShowFallbackHelp(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (isInstalled) return null;

  async function runNativePrompt(prompt: BeforeInstallPromptEvent) {
    try {
      await prompt.prompt();
      const result = await prompt.userChoice;

      promptRef.current = null;
      setInstallPrompt(null);

      if (result.outcome === "accepted") {
        setIsInstalled(true);
      }
    } finally {
      onAfterClick?.();
    }
  }

  async function handleInstall() {
    const prompt = promptRef.current ?? installPrompt;

    if (prompt) {
      await runNativePrompt(prompt);
      return;
    }

    if (isIos) {
      setShowFallbackHelp(false);
      setShowIosHelp((current) => !current);
      return;
    }

    // En Chromium el evento puede aparecer apenas después de cargar la página.
    // Le damos un instante antes de mostrar una alternativa manual.
    setShowIosHelp(false);
    setShowFallbackHelp(false);

    await new Promise((resolve) => window.setTimeout(resolve, 650));

    const delayedPrompt = promptRef.current;
    if (delayedPrompt) {
      await runNativePrompt(delayedPrompt);
      return;
    }

    setShowFallbackHelp(true);
  }

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        onClick={handleInstall}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl font-bold transition",
          "bg-[#0D2B45] text-white hover:bg-[#153B5C] dark:bg-[#168C88] dark:text-[#04131F] dark:hover:bg-[#1AA39E]",
          compact ? "h-10 px-3 text-sm" : "min-h-11 px-4 py-2.5 text-sm",
        )}
      >
        <Download className="h-4 w-4" aria-hidden />
        {compact ? "Instalar" : "Instalar Descubre"}
      </button>

      {showIosHelp && (
        <InstallHelpCard title="Instalar en iPhone" onClose={() => setShowIosHelp(false)}>
          Tocá <Share2 className="mx-1 inline h-4 w-4 text-[#2CB7B2]" aria-hidden />
          <strong>Compartir</strong> en Safari y después elegí
          <strong> “Agregar a pantalla de inicio”</strong>.
        </InstallHelpCard>
      )}

      {showFallbackHelp && (
        <InstallHelpCard
          title="Instalación no disponible todavía"
          onClose={() => setShowFallbackHelp(false)}
        >
          Si tu navegador admite instalación, recargá Descubre y volvé a tocar este
          botón. En Chrome también podés usar la opción <strong>Instalar Descubre</strong>
          del menú del navegador.
        </InstallHelpCard>
      )}
    </div>
  );
}

function InstallHelpCard({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="absolute right-0 top-full z-[70] mt-2 w-72 rounded-2xl border border-border bg-card p-4 text-left shadow-xl">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-bold text-foreground">{title}</p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          aria-label="Cerrar ayuda de instalación"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <p className="mt-2 text-sm leading-5 text-muted-foreground">{children}</p>
    </div>
  );
}
