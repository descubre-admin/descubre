import Link from "next/link";
import {
  BedDouble,
  ChevronRight,
  Store,
  Tags,
  Utensils,
} from "lucide-react";

import type { SelectOption } from "@/types/selectOption";

type CategoryChoiceCardProps = {
  category: SelectOption;
};

const categoryIcons = {
  accommodations: BedDouble,
  gastronomy: Utensils,
  businesses: Store,
  promotions: Tags,
};

export function CategoryChoiceCard({
  category,
}: CategoryChoiceCardProps) {
  const Icon =
    categoryIcons[
      category.slug as keyof typeof categoryIcons
    ] ?? Store;

  return (
    <Link
      href={`/dashboard/establishments/new?category=${category.id}`}
      className="group flex items-center gap-4 rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md"
    >
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
        <Icon className="size-6" />
      </div>

      <div className="min-w-0 flex-1">
        <h2 className="font-semibold text-foreground">
          {category.name}
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Crear una publicación de esta categoría.
        </p>
      </div>

      <ChevronRight className="size-5 text-muted-foreground/70 transition group-hover:translate-x-1" />
    </Link>
  );
}