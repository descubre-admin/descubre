"use client";

import { CirclePause, LoaderCircle, RotateCcw, Send } from "lucide-react";
import { useFormStatus } from "react-dom";

type PublicationStatusButtonProps = {
  mode: "publish" | "unpublish" | "restore";
  disabled?: boolean;
};

export function PublicationStatusButton({
  mode,
  disabled = false,
}: PublicationStatusButtonProps) {
  const { pending } = useFormStatus();

  const isPublish = mode === "publish";
  const isRestore = mode === "restore";
  const isDisabled = disabled || pending;

  return (
    <button
      type="submit"
      disabled={isDisabled}
      aria-disabled={isDisabled}
      className={
        isPublish
          ? "inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-border disabled:text-muted-foreground sm:w-auto"
          : "inline-flex w-full items-center justify-center gap-2 rounded-lg border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      }
    >
      {pending ? (
        <LoaderCircle
          className="size-4 animate-spin"
          aria-hidden
        />
      ) : isPublish ? (
        <Send className="size-4" aria-hidden />
      ) : isRestore ? (
        <RotateCcw className="size-4" aria-hidden />
      ) : (
        <CirclePause className="size-4" aria-hidden />
      )}

      {pending
        ? isPublish
          ? "Publicando..."
          : isRestore
            ? "Volviendo a borrador..."
            : "Despublicando..."
        : isPublish
          ? "Publicar establecimiento"
          : isRestore
            ? "Volver a borrador"
            : "Despublicar"}
    </button>
  );
}