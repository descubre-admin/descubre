import Link from "next/link";
import {
  BedDouble,
  ChevronRight,
  Clock3,
  Store,
  Wrench,
  Tags,
  Utensils,
} from "lucide-react";

import type { SelectOption } from "@/types/selectOption";

type CategoryChoiceCardProps = {
  category: SelectOption;
  isEnabled: boolean;
};

const categoryIcons = {
  accommodations: BedDouble,
  gastronomy: Utensils,
  businesses: Store,
  services: Wrench,
  promotions: Tags,
};

export function CategoryChoiceCard({
  category,
  isEnabled,
}: CategoryChoiceCardProps) {
  const Icon =
    categoryIcons[
      category.slug as keyof typeof categoryIcons
    ] ?? Store;

  const content = (
    <>
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
        <Icon className="size-6" aria-hidden />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold text-foreground">
            {category.name}
          </h2>

          {!isEnabled && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
              <Clock3 className="size-3.5" aria-hidden />
              Próximamente
            </span>
          )}
        </div>

        <p className="mt-1 text-sm text-muted-foreground">
          {isEnabled
            ? category.slug === "accommodations"
              ? "Publicá una casa, departamento, cabaña u otro alojamiento."
              : category.slug === "businesses"
                ? "Publicá tu comercio, sus datos y medios de contacto."
                : category.slug === "services"
                  ? "Publicá tu servicio, zona de atención y medios de contacto."
                  : `Creá una publicación en ${category.name.toLowerCase()}.`
            : "Esta categoría estará disponible en una próxima etapa de Descubre."}
        </p>
      </div>

      {isEnabled && (
        <ChevronRight className="size-5 text-muted-foreground/70 transition group-hover:translate-x-1" />
      )}
    </>
  );

  if (!isEnabled) {
    return (
      <div
        aria-disabled="true"
        className="flex cursor-not-allowed items-center gap-4 rounded-2xl border bg-muted/35 p-5 opacity-75"
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      href={`/dashboard/establishments/new?category=${category.id}`}
      className="group flex items-center gap-4 rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md"
    >
      {content}
    </Link>
  );
}
