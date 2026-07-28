"use client";

import {
  useMemo,
  useSyncExternalStore,
} from "react";

const FAVORITES_STORAGE_KEY =
  "descubre-favorite-establishments";

const FAVORITES_UPDATED_EVENT =
  "descubre-favorites-updated";

const EMPTY_FAVORITES_SNAPSHOT = "[]";

function parseFavoriteIds(
  storedValue: string,
): string[] {
  try {
    const parsedValue: unknown =
      JSON.parse(storedValue);

    if (!Array.isArray(parsedValue)) {
      return [];
    }

    return parsedValue.filter(
      (value): value is string =>
        typeof value === "string",
    );
  } catch {
    return [];
  }
}

function getFavoritesSnapshot(): string {
  if (typeof window === "undefined") {
    return EMPTY_FAVORITES_SNAPSHOT;
  }

  return (
    window.localStorage.getItem(
      FAVORITES_STORAGE_KEY,
    ) ?? EMPTY_FAVORITES_SNAPSHOT
  );
}

function getServerFavoritesSnapshot(): string {
  return EMPTY_FAVORITES_SNAPSHOT;
}

function subscribeToFavorites(
  onStoreChange: () => void,
): () => void {
  function handleStorageChange(
    event: StorageEvent,
  ): void {
    if (
      event.key === FAVORITES_STORAGE_KEY
    ) {
      onStoreChange();
    }
  }

  function handleFavoritesUpdate(): void {
    onStoreChange();
  }

  window.addEventListener(
    "storage",
    handleStorageChange,
  );

  window.addEventListener(
    FAVORITES_UPDATED_EVENT,
    handleFavoritesUpdate,
  );

  return () => {
    window.removeEventListener(
      "storage",
      handleStorageChange,
    );

    window.removeEventListener(
      FAVORITES_UPDATED_EVENT,
      handleFavoritesUpdate,
    );
  };
}

function saveFavoriteIds(
  favoriteIds: string[],
): void {
  const uniqueFavoriteIds = [
    ...new Set(favoriteIds),
  ];

  window.localStorage.setItem(
    FAVORITES_STORAGE_KEY,
    JSON.stringify(uniqueFavoriteIds),
  );

  window.dispatchEvent(
    new Event(FAVORITES_UPDATED_EVENT),
  );
}

export function useFavoriteIds(): string[] {
  const favoritesSnapshot =
    useSyncExternalStore(
      subscribeToFavorites,
      getFavoritesSnapshot,
      getServerFavoritesSnapshot,
    );

  return useMemo(
    () =>
      parseFavoriteIds(
        favoritesSnapshot,
      ),
    [favoritesSnapshot],
  );
}

export function toggleFavorite(
  establishmentId: string,
): void {
  const currentFavoriteIds =
    parseFavoriteIds(
      getFavoritesSnapshot(),
    );

  const isCurrentlyFavorite =
    currentFavoriteIds.includes(
      establishmentId,
    );

  const nextFavoriteIds =
    isCurrentlyFavorite
      ? currentFavoriteIds.filter(
          (favoriteId) =>
            favoriteId !== establishmentId,
        )
      : [
          ...currentFavoriteIds,
          establishmentId,
        ];

  saveFavoriteIds(nextFavoriteIds);
}

export function removeFavorite(
  establishmentId: string,
): void {
  const currentFavoriteIds =
    parseFavoriteIds(
      getFavoritesSnapshot(),
    );

  saveFavoriteIds(
    currentFavoriteIds.filter(
      (favoriteId) =>
        favoriteId !== establishmentId,
    ),
  );
}

export function clearFavorites(): void {
  saveFavoriteIds([]);
}