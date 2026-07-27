import Link from "next/link";
import {
  BedDouble,
  Compass,
  ShoppingBag,
  Sparkles,
  Utensils,
} from "lucide-react";

const categories = [
  {
    label: "Alojamientos",
    href: "/accommodations",
    icon: BedDouble,
    available: true,
  },
  {
    label: "Gastronomía",
    href: "/gastronomy",
    icon: Utensils,
    available: false,
  },
  {
    label: "Comercios",
    href: "/businesses",
    icon: ShoppingBag,
    available: false,
  },
  {
    label: "Promociones",
    href: "/promotions",
    icon: Sparkles,
    available: false,
  },
  {
    label: "Experiencias",
    href: "/experiences",
    icon: Compass,
    available: false,
  },
] as const;

export function HeroCategories() {
  return (
    <nav
      aria-label="Categorías principales"
      className="mt-6"
    >
      <ul className="flex max-w-4xl flex-wrap gap-2.5">
        {categories.map((category) => {
          const Icon = category.icon;

          return (
            <li key={category.href}>
              {category.available ? (
                <Link
                  href={category.href}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white hover:bg-white hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Icon
                    className="size-4"
                    aria-hidden="true"
                  />

                  {category.label}
                </Link>
              ) : (
                <span
                  title="Próximamente"
                  aria-label={`${category.label}, próximamente`}
                  className="inline-flex min-h-11 cursor-default items-center gap-2 rounded-full border border-white/15 bg-slate-950/20 px-4 text-sm font-semibold text-white/65 backdrop-blur-md"
                >
                  <Icon
                    className="size-4"
                    aria-hidden="true"
                  />

                  {category.label}

                  <span className="hidden rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide sm:inline">
                    Próximamente
                  </span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}