"use client";

import Link from "next/link";
import { Heart } from "lucide-react";

import { useFavoriteIds } from "@/lib/favorites";
import { cn } from "@/lib/utils";

type FavoritesNavLinkProps = {
  className?: string;
  showLabel?: boolean;
};

export function FavoritesNavLink({
  className,
  showLabel = true,
}: FavoritesNavLinkProps) {
  const favoriteIds = useFavoriteIds();
  const favoritesCount = favoriteIds.length;

  const accessibleLabel =
    favoritesCount === 0
      ? "Ver favoritos"
      : `Ver ${favoritesCount} ${
          favoritesCount === 1
            ? "alojamiento favorito"
            : "alojamientos favoritos"
        }`;

  return (
    <Link
      href="/favorites"
      aria-label={accessibleLabel}
      title="Favoritos"
      className={cn(
        "relative inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2",
        className,
      )}
    >
      <span className="relative">
        <Heart
          aria-hidden="true"
          className={cn(
            "size-5",
            favoritesCount > 0 &&
              "fill-rose-500 text-rose-500",
          )}
        />

        {favoritesCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-2.5 -top-2.5 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black leading-none text-white ring-2 ring-white"
          >
            {favoritesCount > 99
              ? "99+"
              : favoritesCount}
          </span>
        )}
      </span>

      {showLabel && <span>Favoritos</span>}
    </Link>
  );
}