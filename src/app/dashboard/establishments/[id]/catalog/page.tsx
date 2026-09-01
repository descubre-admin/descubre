import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { notFound, redirect } from "next/navigation";

import { CatalogItemForm } from "@/components/catalog/CatalogItemForm";
import { CatalogSharedSearch } from "@/components/catalog/CatalogSharedSearch";
import { CatalogWhatsappSettings } from "@/components/catalog/CatalogWhatsappSettings";
import { ManagedCatalogList } from "@/components/catalog/ManagedCatalogList";
import { createClient } from "@/lib/supabase/server";
import { findManagedCatalogOffers } from "@/repositories/businessCatalogOfferRepository";
import { searchMasterProducts } from "@/repositories/masterProductRepository";
import { getManagedBusinessCatalog } from "@/services/businessCatalogService";
import { getBusinessWhatsappSettings } from "@/services/businessWhatsappSettingsService";

type CatalogPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    edit?: string;
    message?: string;
    error?: string;
    q?: string;
    productSearch?: string;
    category?: string;
  }>;
};

type EstablishmentRow = {
  id: string;
  name: string;
  categories:
    | { slug: string }
    | { slug: string }[]
    | null;
};

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null;
  return Array.isArray(value)
    ? value[0] ?? null
    : value;
}

export default async function CatalogPage({
  params,
  searchParams,
}: CatalogPageProps) {
  const { id } = await params;
  const {
    edit,
    message,
    error: pageError,
    q = "",
    productSearch = "",
    category = "",
  } = await searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("establishment_members")
    .select("role")
    .eq("establishment_id", id)
    .eq("user_id", user.id)
    .in("role", ["owner", "manager"])
    .maybeSingle();

  if (!membership) notFound();

  const { data: establishment, error } = await supabase
    .from("establishments")
    .select("id, name, categories!inner(slug)")
    .eq("id", id)
    .single()
    .overrideTypes<
      EstablishmentRow,
      { merge: false }
    >();

  if (
    error ||
    !establishment ||
    first(establishment.categories)?.slug !==
      "businesses"
  ) {
    notFound();
  }

  const [
    items,
    whatsappSettings,
    masterResults,
    catalogOffers,
  ] = await Promise.all([
    getManagedBusinessCatalog(id),
    getBusinessWhatsappSettings(id),
    q.trim().length >= 2
      ? searchMasterProducts(q)
      : Promise.resolve([]),
    findManagedCatalogOffers(id),
  ]);

  const offersByItem = new Map(
    catalogOffers.map((offer) => [
      offer.catalogItemId,
      offer,
    ]),
  );

  const editingItem = edit
    ? items.find((item) => item.id === edit) ??
      null
    : null;

  const categories = Array.from(
    new Set(
      items
        .map((item) => item.category?.trim())
        .filter(
          (value): value is string =>
            Boolean(value),
        ),
    ),
  ).sort((a, b) => a.localeCompare(b, "es"));

  const normalizedProductSearch =
    productSearch
      .trim()
      .toLocaleLowerCase("es");

  const filteredItems = items.filter(
    (item) => {
      const matchesCategory =
        !category ||
        item.category === category;

      const haystack = [
        item.name,
        item.masterBrand,
        item.masterPresentation,
        item.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("es");

      const matchesSearch =
        !normalizedProductSearch ||
        haystack.includes(
          normalizedProductSearch,
        );

      return (
        matchesCategory && matchesSearch
      );
    },
  );

  const groupedItems = Array.from(
    filteredItems.reduce((groups, item) => {
      const key =
        item.category?.trim() ||
        "Sin categoría";
      const current = groups.get(key) ?? [];
      current.push(item);
      groups.set(key, current);
      return groups;
    }, new Map<string, typeof items>()),
  );

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/dashboard/catalog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft
            className="size-4"
            aria-hidden
          />
          Volver a Catálogo
        </Link>

        <header className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Catálogo del comercio
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              Lo que encontrás acá
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
              Mostrá productos o servicios
              destacados de{" "}
              {establishment.name}. El precio y
              la foto son opcionales.
            </p>
          </div>

          {editingItem ? (
            <Link
              href={`/dashboard/establishments/${id}/catalog`}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 text-sm font-semibold text-foreground"
            >
              <Plus
                className="size-4"
                aria-hidden
              />
              Agregar otro
            </Link>
          ) : null}
        </header>

        {message ? (
          <div className="mt-6 rounded-xl border border-primary/25 bg-secondary p-4 text-sm font-semibold text-primary">
            {message}
          </div>
        ) : null}

        {pageError ? (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            {pageError}
          </div>
        ) : null}

        <CatalogSharedSearch
          establishmentId={id}
          query={q}
          items={items}
          results={masterResults}
        />

        <CatalogWhatsappSettings
          establishmentId={id}
          settings={whatsappSettings}
        />

        <div className="mt-6 space-y-6">
          <CatalogItemForm
            establishmentId={id}
            editingItem={editingItem}
            itemCount={items.length}
            categories={categories}
          />

          <ManagedCatalogList
            establishmentId={id}
            items={items}
            filteredItems={filteredItems}
            groupedItems={groupedItems}
            categories={categories}
            productSearch={productSearch}
            category={category}
            offersByItem={offersByItem}
            nowMs={new Date().getTime()}
          />
        </div>
      </section>
    </main>
  );
}
