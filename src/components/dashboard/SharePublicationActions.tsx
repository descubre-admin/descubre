"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
} from "lucide-react";

type SharePublicationActionsProps = {
  publicPath: string;
  establishmentName: string;
};

export function SharePublicationActions({
  publicPath,
  establishmentName,
}: SharePublicationActionsProps) {
  const [copied, setCopied] = useState(false);

  function getPublicUrl(): string {
    return new URL(
      publicPath,
      window.location.origin,
    ).toString();
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(
        getPublicUrl(),
      );

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch (error) {
      console.error(
        "Could not copy publication link:",
        error,
      );

      setCopied(false);
    }
  }

  function handleWhatsAppShare() {
    const message = [
      `Mirá ${establishmentName} en Descubre:`,
      getPublicUrl(),
    ].join(" ");

    window.open(
      `https://wa.me/?text=${encodeURIComponent(
        message,
      )}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <div className="mt-6 rounded-2xl border border-primary/20 bg-secondary/40 p-5">
      <div>
        <p className="font-semibold text-foreground">
          Compartí tu publicación
        </p>

        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Abrí la publicación, copiá el enlace o
          compartila directamente por WhatsApp.
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <a
          href={publicPath}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          <ExternalLink
            className="size-4"
            aria-hidden="true"
          />

          Ver publicación
        </a>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted"
        >
          {copied ? (
            <Check
              className="size-4 text-primary"
              aria-hidden="true"
            />
          ) : (
            <Copy
              className="size-4"
              aria-hidden="true"
            />
          )}

          {copied
            ? "Enlace copiado"
            : "Copiar enlace"}
        </button>

        <button
          type="button"
          onClick={handleWhatsAppShare}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
        >
          <MessageCircle
            className="size-4"
            aria-hidden="true"
          />

          Compartir por WhatsApp
        </button>
      </div>
    </div>
  );
}