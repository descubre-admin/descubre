"use client";

import { Heart } from "lucide-react";

import {
  toggleFavorite,
  useFavoriteIds,
} from "@/lib/favorites";
import { cn } from "@/lib/utils";

type FavoriteButtonProps = {
  establishmentId: string;
  establishmentName: string;
  className?: string;
};

export function FavoriteButton({
  establishmentId,
  establishmentName,
  className,
}: FavoriteButtonProps) {
  const favoriteIds = useFavoriteIds();

  const isFavorite =
    favoriteIds.includes(
      establishmentId,
    );

  function handleToggleFavorite(): void {
    toggleFavorite(establishmentId);
  }

  const accessibleLabel = isFavorite
    ? `Quitar ${establishmentName} de favoritos`
    : `Agregar ${establishmentName} a favoritos`;

  return (
    <button
      type="button"
      onClick={handleToggleFavorite}
      aria-label={accessibleLabel}
      aria-pressed={isFavorite}
      title={
        isFavorite
          ? "Quitar de favoritos"
          : "Guardar en favoritos"
      }
      className={cn(
        "inline-flex size-12 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:scale-105 hover:border-rose-200 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2",
        isFavorite &&
          "border-rose-200 bg-rose-50 text-rose-600",
        className,
      )}
    >
      <Heart
        aria-hidden="true"
        className={cn(
          "size-5",
          isFavorite && "fill-current",
        )}
      />
    </button>
  );
}