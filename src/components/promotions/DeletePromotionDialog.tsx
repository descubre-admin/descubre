"use client";

import { useEffect } from "react";
import {
  CircleAlert,
  Loader2,
  Trash2,
  X,
} from "lucide-react";

type DeletePromotionDialogProps = {
  isOpen: boolean;
  promotionTitle: string;
  isPending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeletePromotionDialog({
  isOpen,
  promotionTitle,
  isPending,
  onCancel,
  onConfirm,
}: DeletePromotionDialogProps) {
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(
      event: KeyboardEvent,
    ): void {
      if (
        event.key === "Escape" &&
        !isPending
      ) {
        onCancel();
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown,
    );

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );

      document.body.style.overflow =
        previousOverflow;
    };
  }, [isOpen, isPending, onCancel]);

  if (!isOpen) {
    return null;
  }

  function handleBackdropClick(
    event: React.MouseEvent<HTMLDivElement>,
  ): void {
    if (
      event.target === event.currentTarget &&
      !isPending
    ) {
      onCancel();
    }
  }

  return (
    <div
      role="presentation"
      onMouseDown={handleBackdropClick}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0D2B45]/60 p-4 backdrop-blur-sm"
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-promotion-title"
        aria-describedby="delete-promotion-description"
        className="w-full max-w-md overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-6">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2
                className="size-6"
                aria-hidden
              />
            </span>

            <div>
              <h2
                id="delete-promotion-title"
                className="text-xl font-bold text-[#0D2B45]"
              >
                Eliminar promoción
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Esta acción no se puede deshacer.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            aria-label="Cerrar"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X
              className="size-5"
              aria-hidden
            />
          </button>
        </div>

        <div className="p-6">
          <p
            id="delete-promotion-description"
            className="text-sm leading-6 text-slate-600"
          >
            ¿Seguro que querés eliminar esta
            promoción?
          </p>

          <div className="mt-4 rounded-2xl border border-red-100 bg-red-50/70 p-4">
            <p className="break-words font-bold text-[#0D2B45]">
              {promotionTitle}
            </p>
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            <CircleAlert
              className="mt-0.5 size-5 shrink-0 text-red-500"
              aria-hidden
            />

            <p>
              Se eliminarán permanentemente la
              promoción y su imagen asociada.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 p-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-[#0D2B45] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? (
              <>
                <Loader2
                  className="size-4 animate-spin"
                  aria-hidden
                />

                Eliminando…
              </>
            ) : (
              <>
                <Trash2
                  className="size-4"
                  aria-hidden
                />

                Eliminar promoción
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}