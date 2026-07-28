"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Heart,
  LoaderCircle,
} from "lucide-react";

import { PublicEstablishmentCard } from "@/components/establishment/PublicEstablishmentCard";
import {
  removeFavorite,
  useFavoriteIds,
} from "@/lib/favorites";

import type { PublicEstablishment } from "@/repositories/publicEstablishmentRepository";

type PublicEstablishmentsResponse = {
  establishments: PublicEstablishment[];
};

type ErrorResponse = {
  message?: string;
};

export function FavoritesPageClient() {
  const favoriteIds = useFavoriteIds();

  const [establishments, setEstablishments] =
    useState<PublicEstablishment[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  useEffect(() => {
    const abortController =
      new AbortController();

    async function loadFavorites() {
      if (favoriteIds.length === 0) {
        setEstablishments([]);
        setErrorMessage(null);
        setIsLoading(false);

        return;
      }

      setIsLoading(true);
      setErrorMessage(null);

      try {
        const searchParams =
          new URLSearchParams({
            ids: favoriteIds.join(","),
          });

        const response = await fetch(
          `/api/public-establishments?${searchParams.toString()}`,
          {
            method: "GET",
            signal: abortController.signal,
          },
        );

        if (!response.ok) {
          const errorResponse =
            (await response
              .json()
              .catch(() => null)) as ErrorResponse | null;

          throw new Error(
            errorResponse?.message ??
              "No se pudieron cargar tus favoritos.",
          );
        }

        const data =
          (await response.json()) as PublicEstablishmentsResponse;

        setEstablishments(data.establishments);

        const availableIds = new Set(
          data.establishments.map(
            (establishment) =>
              establishment.id,
          ),
        );

        for (const favoriteId of favoriteIds) {
          if (!availableIds.has(favoriteId)) {
            removeFavorite(favoriteId);
          }
        }
      } catch (error) {
        if (
          error instanceof DOMException &&
          error.name === "AbortError"
        ) {
          return;
        }

        console.error(
          "Could not load favorites:",
          error,
        );

        setEstablishments([]);

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar tus favoritos.",
        );
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadFavorites();

    return () => {
      abortController.abort();
    };
  }, [favoriteIds]);

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
        <LoaderCircle
          className="mx-auto size-8 animate-spin text-emerald-600"
          aria-hidden="true"
        />

        <p className="mt-4 text-sm font-semibold text-slate-600">
          Cargando tus favoritos...
        </p>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="rounded-3xl border border-red-200 bg-white px-6 py-16 text-center shadow-sm">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertCircle
            className="size-7"
            aria-hidden="true"
          />
        </div>

        <h2 className="mt-5 text-xl font-bold text-slate-950">
          No pudimos cargar tus favoritos
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          {errorMessage}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          Intentar nuevamente
        </button>
      </div>
    );
  }

  if (establishments.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <Heart
            className="size-7"
            aria-hidden="true"
          />
        </div>

        <h2 className="mt-5 text-xl font-bold text-slate-950">
          Todavía no guardaste favoritos
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          Guardá los alojamientos que más te gusten
          para encontrarlos rápidamente desde esta
          sección.
        </p>

        <Link
          href="/accommodations"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          Explorar alojamientos
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-6 text-sm font-semibold text-slate-500">
        {establishments.length}{" "}
        {establishments.length === 1
          ? "favorito guardado"
          : "favoritos guardados"}
      </p>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {establishments.map(
          (establishment) => (
            <PublicEstablishmentCard
              key={establishment.id}
              establishment={establishment}
            />
          ),
        )}
      </div>
    </>
  );
}