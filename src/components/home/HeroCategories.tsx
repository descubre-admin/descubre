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
  },
  {
    label: "Gastronomía",
    href: "/gastronomy",
    icon: Utensils,
  },
  {
    label: "Comercios",
    href: "/businesses",
    icon: ShoppingBag,
  },
  {
    label: "Promociones",
    href: "/promotions",
    icon: Sparkles,
  },
  {
    label: "Experiencias",
    href: "/experiences",
    icon: Compass,
  },
];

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
              <Link
                href={category.href}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Icon
                  className="size-4"
                  aria-hidden="true"
                />

                {category.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}