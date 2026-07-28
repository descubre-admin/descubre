"use client";

import { CirclePause, LoaderCircle, Send } from "lucide-react";
import { useFormStatus } from "react-dom";

type PublicationStatusButtonProps = {
  mode: "publish" | "unpublish";
  disabled?: boolean;
};

export function PublicationStatusButton({
  mode,
  disabled = false,
}: PublicationStatusButtonProps) {
  const { pending } = useFormStatus();

  const isPublish = mode === "publish";
  const isDisabled = disabled || pending;

  return (
    <button
      type="submit"
      disabled={isDisabled}
      aria-disabled={isDisabled}
      className={
        isPublish
          ? "inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 sm:w-auto"
          : "inline-flex w-full items-center justify-center gap-2 rounded-lg border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      }
    >
      {pending ? (
        <LoaderCircle
          className="size-4 animate-spin"
          aria-hidden="true"
        />
      ) : isPublish ? (
        <Send className="size-4" aria-hidden="true" />
      ) : (
        <CirclePause className="size-4" aria-hidden="true" />
      )}

      {pending
        ? isPublish
          ? "Publicando..."
          : "Despublicando..."
        : isPublish
          ? "Publicar establecimiento"
          : "Despublicar"}
    </button>
  );
}