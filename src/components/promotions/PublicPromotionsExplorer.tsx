"use client";

import {
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  useMemo,
  useState,
} from "react";

import { PublicPromotionCard } from "@/components/promotions/PublicPromotionCard";
import type { PublicPromotionListing } from "@/types/promotion";
import { PromotionCategoryCarousel } from "@/components/promotions/PromotionCategoryCarousel";

type PublicPromotionsExplorerProps = {
  promotions: PublicPromotionListing[];
};

export function PublicPromotionsExplorer({
  promotions,
}: PublicPromotionsExplorerProps) {
  const [query, setQuery] =
    useState("");

  const [categorySlug, setCategorySlug] =
    useState("all");

  const categories = useMemo(() => {
    const categoryBySlug = new Map<
      string,
      string
    >();

    for (const promotion of promotions) {
      categoryBySlug.set(
        promotion.categorySlug,
        promotion.categoryName,
      );
    }

    return [
      ...categoryBySlug.entries(),
    ]
      .map(([slug, name]) => ({
        slug,
        name,
      }))
      .sort((first, second) =>
        first.name.localeCompare(
          second.name,
          "es",
        ),
      );
  }, [promotions]);

  const filteredPromotions =
    useMemo(() => {
      const normalizedQuery =
        query
          .trim()
          .toLocaleLowerCase("es");

      return promotions.filter(
        (promotion) => {
          if (
            categorySlug !== "all" &&
            promotion.categorySlug !==
              categorySlug
          ) {
            return false;
          }

          if (!normalizedQuery) {
            return true;
          }

          const searchableText = [
            promotion.title,
            promotion.shortDescription ?? "",
            promotion.description ?? "",
            promotion.businessName,
            promotion.businessAddress ?? "",
            promotion.categoryName,
            promotion.cityName,
          ]
            .join(" ")
            .toLocaleLowerCase("es");

          return searchableText.includes(
            normalizedQuery,
          );
        },
      );
    }, [
      categorySlug,
      promotions,
      query,
    ]);

    const promotionsByCategory =
  useMemo(() => {
    return {
      gastronomy:
        filteredPromotions.filter(
          (promotion) =>
            promotion.categorySlug ===
            "gastronomy",
        ),

      accommodations:
        filteredPromotions.filter(
          (promotion) =>
            promotion.categorySlug ===
            "accommodations",
        ),

      businesses:
        filteredPromotions.filter(
          (promotion) =>
            promotion.categorySlug ===
            "businesses",
        ),

      services:
        filteredPromotions.filter(
          (promotion) =>
            promotion.categorySlug ===
            "services",
        ),
    };
  }, [filteredPromotions]);

  const hasActiveFilters =
    query.trim() !== "" ||
    categorySlug !== "all";

  function clearFilters() {
    setQuery("");
    setCategorySlug("all");
  }

  return (
    <div>
      <section className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
            <SlidersHorizontal
              className="size-5"
              aria-hidden
            />
          </span>

          <div>
            <h2 className="font-bold text-foreground">
              Buscar promociones
            </h2>

            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Buscá por promoción,
              establecimiento o categoría.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-[minmax(0,1fr)_260px]">
          <div>
            <label
              htmlFor="promotion-search"
              className="sr-only"
            >
              Buscar promociones
            </label>

            <div className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-background px-4 transition focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/15">
              <Search
                className="size-5 shrink-0 text-muted-foreground"
                aria-hidden
              />

              <input
                id="promotion-search"
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(
                    event.target.value,
                  );
                }}
                placeholder="Ejemplo: 2x1, descuento o nombre del establecimiento"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                  }}
                  aria-label="Limpiar búsqueda"
                  className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <X
                    className="size-4"
                    aria-hidden
                  />
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="promotion-category"
              className="sr-only"
            >
              Categoría
            </label>

            <select
              id="promotion-category"
              value={categorySlug}
              onChange={(event) => {
                setCategorySlug(
                  event.target.value,
                );
              }}
              className="min-h-12 w-full rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15"
            >
              <option value="all">
                Todas las categorías
              </option>

              {categories.map(
                (category) => (
                  <option
                    key={category.slug}
                    value={category.slug}
                  >
                    {category.name}
                  </option>
                ),
              )}
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {filteredPromotions.length ===
            1
              ? "1 promoción encontrada"
              : `${filteredPromotions.length} promociones encontradas`}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-background sm:self-auto"
            >
              <X
                className="size-4"
                aria-hidden
              />

              Limpiar filtros
            </button>
          )}
        </div>
      </section>

      {filteredPromotions.length >
      0 ? (
        <section className="mt-8 space-y-14">

        <PromotionCategoryCarousel
          title="🍽 Gastronomía"
          description="Menús, descuentos y promociones gastronómicas."
          promotions={
            promotionsByCategory.gastronomy
          }
        />

        <PromotionCategoryCarousel
          title="🏨 Alojamientos"
          description="Promociones para disfrutar tu estadía."
          promotions={
            promotionsByCategory.accommodations
          }
        />

        <PromotionCategoryCarousel
          title="🛍 Comercios"
          description="Descuentos y beneficios en comercios."
          promotions={
            promotionsByCategory.businesses
          }
        />

        <PromotionCategoryCarousel
          title="🔧 Servicios"
          description="Beneficios y promociones de servicios locales."
          promotions={
            promotionsByCategory.services
          }
        />

      </section>
      ) : (
        <section className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
            <Search
              className="size-7"
              aria-hidden
            />
          </span>

          <h2 className="mt-5 text-2xl font-black text-foreground">
            No encontramos promociones
          </h2>

          <p className="mt-3 max-w-lg text-sm leading-7 text-muted-foreground">
            Probá con otra búsqueda o
            seleccioná una categoría
            diferente.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary/90"
          >
            Limpiar búsqueda y filtros
          </button>
        </section>
      )}
    </div>
  );
}